# DocuMind — AI Study Assistant (MVP)

Functional core of the study-assistant project: upload a PDF, then either
get a topic-focused summary or generate an interactive quiz with instant
per-answer feedback.

## What's included
- **Upload** — PDF → text extraction (pdf-parse) → stored in MongoDB
- **Summarize** — general or topic-focused, with map-reduce chunking for
  PDFs too large for one model call
- **Quiz** — structured JSON generation (4 options per question, an
  explanation for every option, not just the correct one), rendered as a
  one-question-at-a-time assessment with a running score

## Not included yet (same pattern, next to build)
Q&A extraction, flashcards, the doubt-solving chatbot, outline/glossary/
mind-map/compare/dashboard, OCR for scanned PDFs, spaced repetition,
export. The decorative background effects (aurora blobs, scanlines,
particles, tilt) from the design mockup aren't ported into React yet —
this pass is about the functional core working end to end.

## Setup

### 1. Backend
```bash
cd server
cp .env.example .env
# edit .env: set MONGO_URI and ANTHROPIC_API_KEY
npm install
npm run dev
```
Requires a running MongoDB (local `mongod`, or a connection string from
MongoDB Atlas). Requires an Anthropic API key from the Claude Console.

### 2. Frontend
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
Opens on http://localhost:5173, talking to the API on
http://localhost:5000/api by default.

## API endpoints
- `POST /api/documents/upload` — multipart form, field name `file` (PDF)
- `POST /api/summarize` — `{ documentId, topic? }`
- `POST /api/quiz` — `{ documentId, numQuestions? }` (default 10, max 30)

## Notes on the AI layer
- Model used: `claude-sonnet-5`. Swap in `src/services/aiService.js` if
  you want a cheaper/faster model for quiz generation vs. summarization.
- Large PDFs are chunked (~12k characters per chunk, paragraph-aware,
  with overlap) and processed map-reduce style rather than sent in one
  call — see `chunkText` in `aiService.js`.
- If a focus topic isn't actually covered by the document, the
  summarizer is instructed to say so rather than invent content.
