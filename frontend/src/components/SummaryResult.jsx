import { useState } from 'react';
import api from '../api/client.js';

export default function SummaryResult({ documentId, documentName }) {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  async function generate() {
    console.log('Summarize clicked for file:', documentName);
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const { data } = await api.post('/summarize', {
        documentId,
        topic: topic.trim() || undefined,
      });
      console.log(data)
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to summarize.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-6 brutalist-card p-6">
      <label className="text-xs text-black/70 block mb-2">Focus on a topic (optional)</label>
      <div className="flex flex-col gap-3 mb-4 sm:flex-row">
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g. Only decision trees"
          className="flex-1 bg-white border-4 border-black focus:border-black outline-none rounded-none px-3 py-3 text-sm text-black"
        />
        <button
          onClick={generate}
          disabled={loading}
          className="brutalist-button bg-black text-white font-semibold text-sm px-5 py-3 rounded-none disabled:opacity-50"
        >
          {loading ? 'Generating...' : 'Generate'}
        </button>
      </div>
      {error && <div className="text-red-600 text-sm">{error}</div>}

      {result && result.bullets?.length === 0 && result.topicFound !== false && (
        <div className="text-sm text-black/70">
          Unable to generate a summary from this document. Try again or adjust the focus topic.
        </div>
      )}

      {result && result.bullets?.length > 0 && (
        <div className="space-y-3 mt-2">
          {result.focusTopic && (
            <div className="inline-block font-mono text-xs text-black bg-white border-4 border-black rounded-none px-2 py-1 mb-2">
              Focused on: {result.focusTopic}
            </div>
          )}
          {result.bullets.map((b, i) => (
            <div
              key={i}
              className="flex gap-3 bg-white border-4 border-black rounded-none px-4 py-3 text-sm text-black"
            >
              <span className="font-bold text-black">{i + 1}.</span>
              <span>{b}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
