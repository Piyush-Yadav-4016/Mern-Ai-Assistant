const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const GROK_API_KEY = process.env.GROK_API_KEY || OPENAI_API_KEY;
const GROK_MODEL = process.env.GROK_MODEL || 'llama-3.1-8b-instant';
const CHUNK_CHAR_LIMIT = 12000; // ~3k tokens per chunk, leaves headroom for prompt + output

if (!GROK_API_KEY) {
  throw new Error('Missing GROK_API_KEY or OPENAI_API_KEY environment variable.');
}

/**
 * Splits text into chunks along paragraph boundaries, staying under
 * CHUNK_CHAR_LIMIT per chunk, with a little overlap so context isn't
 * lost at chunk edges. This is the fix for PDFs that exceed the
 * model's context window — never send the whole document in one call.
 */
export function chunkText(text, limit = CHUNK_CHAR_LIMIT, overlap = 400) {
  if (text.length <= limit) return [text];

  const paragraphs = text.split(/\n{2,}/);
  const chunks = [];
  let current = '';

  for (const para of paragraphs) {
    if ((current + '\n\n' + para).length > limit && current.length > 0) {
      chunks.push(current);
      current = current.slice(-overlap) + '\n\n' + para;
    } else {
      current = current ? current + '\n\n' + para : para;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

async function callGrok(system, userText, maxTokens = 1500) {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${GROK_API_KEY}`,
    },
    body: JSON.stringify({
      model: GROK_MODEL,
      messages: [
        {
          role: "system",
          content: system,
        },
        {
          role: "user",
          content: userText,
        },
      ],
      temperature: 0.2,
      max_tokens: maxTokens,
    }),
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  const data = await response.json();

  return data.choices[0].message.content;
}

function normalizeOpenAIOutput(data) {
  const outputText = data.output_text ?? data.outputText ?? data.output?.text;
  if (typeof outputText === 'string' && outputText.trim()) {
    return outputText.trim();
  }

  const output =
    data.output ??
    data.choices?.[0]?.message ??
    data.choices?.[0]?.output ??
    data.choices?.[0]?.message?.content ??
    data.choices?.[0]?.content;
  if (!output) return '';

  if (typeof output === 'string') return output.trim();
  if (Array.isArray(output)) {
    return output
      .map((item) => {
        if (typeof item === 'string') return item;
        if (typeof item?.text === 'string') return item.text;
        if (typeof item?.content === 'string') return item.content;
        if (Array.isArray(item?.content)) return item.content.map((content) => content?.text ?? '').join('');
        if (Array.isArray(item?.message?.content)) return item.message.content.map((content) => content?.text ?? '').join('');
        return '';
      })
      .join('')
      .trim();
  }

  if (typeof output === 'object') {
    if (typeof output.text === 'string') return output.text.trim();
    if (typeof output.content === 'string') return output.content.trim();
    if (Array.isArray(output.content)) {
      return output.content
        .map((item) => (typeof item?.text === 'string' ? item.text : ''))
        .join('')
        .trim();
    }
    if (Array.isArray(output.message?.content)) {
      return output.message.content
        .map((item) => (typeof item?.text === 'string' ? item.text : ''))
        .join('')
        .trim();
    }
  }

  return '';
}

function parseJson(raw) {
  const cleaned = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(cleaned);
}

// ---------- SUMMARIZE ----------

const SUMMARY_SYSTEM = `You summarize study documents for students. Always respond with ONLY valid JSON, no markdown fences, no commentary, matching exactly this shape:
{"bullets": ["...", "..."], "topicFound": true}

Rules:
- 4 to 8 bullets, each a complete, self-contained point (not sentence fragments).
- If a focus topic is given and the document does not actually cover it, set "topicFound" to false and return an empty bullets array — do not invent content.
- If no focus topic is given, summarize the general content and set topicFound to true.`;

async function summarizeChunk(chunk, topic) {
  const topicInstruction = topic
    ? `Focus ONLY on content relevant to this topic: "${topic}". Ignore unrelated sections.`
    : 'Summarize the general content of this passage.';
  const prompt = `${topicInstruction}\n\nDocument passage:\n"""${chunk}"""`;
  const raw = await callGrok(SUMMARY_SYSTEM, prompt);
  try {
    return parseJson(raw);
  } catch {
    return { bullets: [], topicFound: !topic };
  }
}

export async function summarizeText({ text, topic }) {
  const chunks = chunkText(text);

  if (chunks.length === 1) {
    return summarizeChunk(chunks[0], topic);
  }

  // map: summarize each chunk independently
  const partials = await Promise.all(chunks.map((c) => summarizeChunk(c, topic)));
  const anyFound = partials.some((p) => p.topicFound !== false);
  const combinedBullets = partials.flatMap((p) => p.bullets || []);

  if (topic && !anyFound) {
    return { bullets: [], topicFound: false };
  }
  if (combinedBullets.length === 0) {
    return { bullets: [], topicFound: !topic };
  }

  // reduce: merge partial bullets from every chunk into one clean summary
  const reducePrompt = `These are bullet points pulled from different sections of the same document${
    topic ? ` about the topic "${topic}"` : ''
  }. Merge them into one clean, de-duplicated summary of 4 to 8 bullets.\n\nBullets:\n${combinedBullets
    .map((b) => `- ${b}`)
    .join('\n')}`;
  const raw = await callGrok(SUMMARY_SYSTEM, reducePrompt);
  try {
    const parsed = parseJson(raw);
    return { bullets: parsed.bullets, topicFound: true };
  } catch {
    return { bullets: combinedBullets.slice(0, 8), topicFound: true };
  }
}

// ---------- QUIZ ----------

const QUIZ_SYSTEM = `You generate multiple-choice quiz questions from study documents. Always respond with ONLY valid JSON, no markdown fences, no commentary, matching exactly this shape:
{
  "questions": [
    {
      "question": "string",
      "hint": "string",
      "options": [
        {"label": "A", "text": "string", "isCorrect": true, "explanation": "string"},
        {"label": "B", "text": "string", "isCorrect": false, "explanation": "string"},
        {"label": "C", "text": "string", "isCorrect": false, "explanation": "string"},
        {"label": "D", "text": "string", "isCorrect": false, "explanation": "string"}
      ]
    }
  ]
}

Rules:
- Exactly 4 options per question, exactly one isCorrect: true.
- EVERY option needs its own explanation, including the wrong ones — explain briefly why that option is wrong.
- Questions should test understanding, not just memory of exact wording.
- Only generate questions grounded in the given passage.`;

async function generateQuizForChunk(chunk, count) {
  const prompt = `Generate ${count} multiple-choice question(s) from this passage.\n\nPassage:\n"""${chunk}"""`;
  const raw = await callGrok(QUIZ_SYSTEM, prompt, 2500);
  try {
    const parsed = parseJson(raw);
    return parsed.questions || [];
  } catch {
    return [];
  }
}

export async function generateQuiz({ text, numQuestions = 10 }) {
  const chunks = chunkText(text);

  if (chunks.length === 1) {
    const questions = await generateQuizForChunk(chunks[0], numQuestions);
    return withIds(questions.slice(0, numQuestions));
  }

  // distribute questions across chunks proportionally, minimum 1 per chunk
  const perChunk = Math.max(1, Math.ceil(numQuestions / chunks.length));
  const results = await Promise.all(chunks.map((c) => generateQuizForChunk(c, perChunk)));
  const merged = results.flat().slice(0, numQuestions);
  return withIds(merged);
}

function withIds(questions) {
  return questions.map((q, i) => ({ id: i + 1, ...q }));
}
