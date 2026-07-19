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

  if (loading) return <div className="mt-6 text-black/60 text-sm">Generating your quiz...</div>;
  if (error && !questions) return <div className="mt-6 text-red-600 text-sm">{error}</div>;
  if (!questions?.length)
    return (
      <div className="mt-6 brutalist-card p-6">
        <div className="mb-3 text-sm font-bold text-black uppercase">Configure quiz generation</div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="text-xs font-mono text-black/70">Number of questions</label>
          <input
            type="number"
            min={1}
            max={30}
            value={numQuestions}
            onChange={(e) => setNumQuestions(Number(e.target.value))}
            className="w-24 bg-white border-4 border-black rounded-none px-3 py-2 text-black"
          />
          <button onClick={generateQuiz} className="brutalist-button bg-black text-white rounded-none px-4 py-3 ml-auto">
            Generate Quiz
          </button>
        </div>
        {error && <div className="text-red-600 text-sm mt-3">{error}</div>}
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
    <div className="mt-6 brutalist-card p-6">
      <div className="flex flex-col gap-3 sm:flex-row justify-between items-start sm:items-center mb-5 text-xs uppercase tracking-[0.2em] text-black">
        <span>Question {index + 1} / {questions.length}</span>
        <span className="flex gap-4">
          <span className="bg-black text-white px-3 py-1 text-[11px]">✕ {score.wrong}</span>
          <span className="bg-black text-white px-3 py-1 text-[11px]">✓ {score.correct}</span>
        </span>
      </div>

      <div className="font-mono font-black text-2xl mb-5 text-black">{q.question}</div>

      <div className="space-y-3">
        {q.options.map((opt) => {
          const selected = answers[q.id] === opt.label;
          let stateClasses = 'border-4 border-black bg-white hover:bg-[#e7e0d4]';
          if (answered && opt.isCorrect) stateClasses = 'border-4 border-black bg-[#d6f7d6]';
          else if (answered && selected && !opt.isCorrect) stateClasses = 'border-4 border-black bg-[#f7d6d6]';

          return (
            <div
              key={opt.label}
              onClick={() => selectOption(opt.label)}
              className={`rounded-none px-4 py-4 text-sm cursor-pointer transition-colors ${stateClasses}`}
            >
              <div className="flex items-center gap-3">
                <span className="font-bold text-black">{opt.label}.</span>
                <span className="text-black">{opt.text}</span>
              </div>
              {selected && !opt.isCorrect && <div className="text-xs text-black/70 mt-2">(your answer)</div>}
              {answered && (opt.isCorrect || selected) && (
                <div className="text-xs text-black/70 mt-2">{opt.explanation}</div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-between mt-5">
        <button
          disabled={index === 0}
          onClick={() => setIndex((i) => i - 1)}
          className="text-sm text-black border-4 border-black rounded-none px-4 py-3 disabled:opacity-30"
        >
          Back
        </button>
        <button
          disabled={index === questions.length - 1}
          onClick={() => setIndex((i) => i + 1)}
          className="text-sm text-black border-4 border-black rounded-none px-4 py-3 disabled:opacity-30"
        >
          Next
        </button>
      </div>
    </div>
  );
}
