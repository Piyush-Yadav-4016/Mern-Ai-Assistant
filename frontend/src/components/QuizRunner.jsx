import { useEffect, useState } from 'react';
import api from '../api/client.js';

export default function QuizRunner({ documentId }) {
  const [questions, setQuestions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // { [questionId]: selectedLabel }
  const [score, setScore] = useState({ correct: 0, wrong: 0 });
  const [numQuestions, setNumQuestions] = useState(10);

  async function generateQuiz() {
    if (!documentId) return setError('Missing documentId');
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/quiz', { documentId, numQuestions });
      setQuestions(data.questions || []);
      setIndex(0);
      setAnswers({});
      setScore({ correct: 0, wrong: 0 });
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to generate quiz.');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="mt-6 text-white/50 text-sm">Generating your quiz...</div>;
  if (error && !questions) return <div className="mt-6 text-red text-sm">{error}</div>;
  if (!questions?.length)
    return (
      <div className="mt-6 bg-surface border border-white/10 rounded-2xl p-6">
        <div className="mb-3 text-sm">Configure quiz generation</div>
        <div className="flex items-center gap-3">
          <label className="text-xs font-mono text-white/40">Number of questions</label>
          <input
            type="number"
            min={1}
            max={30}
            value={numQuestions}
            onChange={(e) => setNumQuestions(Number(e.target.value))}
            className="w-20 bg-transparent border rounded px-3 py-2"
          />
          <button onClick={generateQuiz} className="bg-teal px-4 py-2 rounded ml-auto">
            Generate Quiz
          </button>
        </div>
        {error && <div className="text-red text-sm mt-3">{error}</div>}
      </div>
    );

  const q = questions[index];
  const answered = answers[q.id] !== undefined;

  function selectOption(label) {
    if (answered) return;
    setAnswers((prev) => ({ ...prev, [q.id]: label }));
    const opt = q.options.find((o) => o.label === label);
    setScore((s) => (opt?.isCorrect ? { ...s, correct: s.correct + 1 } : { ...s, wrong: s.wrong + 1 }));
  }

  return (
    <div className="mt-6 bg-surface border border-white/10 rounded-2xl p-6">
      <div className="flex justify-between items-center mb-5 font-mono text-xs">
        <span className="text-white/40">
          Question {index + 1} / {questions.length}
        </span>
        <span>
          <span className="text-red mr-3">✕ {score.wrong}</span>
          <span className="text-green">✓ {score.correct}</span>
        </span>
      </div>

      <div className="font-display font-semibold text-lg mb-5">{q.question}</div>

      <div className="space-y-2">
        {q.options.map((opt) => {
          const selected = answers[q.id] === opt.label;
          let stateClasses = 'border-white/10 hover:border-white/25';
          if (answered && opt.isCorrect) stateClasses = 'border-green bg-green/10';
          else if (answered && selected && !opt.isCorrect) stateClasses = 'border-red bg-red/10';

          return (
            <div
              key={opt.label}
              onClick={() => selectOption(opt.label)}
              className={`border rounded-lg px-4 py-3 text-sm cursor-pointer transition-colors ${stateClasses}`}
            >
              <span className="font-mono text-white/40 mr-2">{opt.label}.</span>
              {opt.text}
              {selected && !opt.isCorrect && <span className="text-xs text-white/40 ml-2">(your answer)</span>}
              {answered && (opt.isCorrect || selected) && (
                <div className="text-xs text-white/60 mt-1.5">{opt.explanation}</div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-between mt-5">
        <button
          disabled={index === 0}
          onClick={() => setIndex((i) => i - 1)}
          className="text-sm text-white/50 disabled:opacity-30"
        >
          Back
        </button>
        <button
          disabled={index === questions.length - 1}
          onClick={() => setIndex((i) => i + 1)}
          className="bg-white/10 hover:bg-white/15 text-sm px-4 py-2 rounded-lg disabled:opacity-30"
        >
          Next
        </button>
      </div>
    </div>
  );
}
