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
    <div className="mt-6 bg-gray-900 border border-white/10 rounded-2xl p-6">
      <label className="text-xs text-white/50 block mb-2">Focus on a topic (optional)</label>
      <div className="flex gap-2 mb-4">
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g. Only decision trees"
          className="flex-1 bg-gray-800 border border-white/10 focus:border-teal-400 outline-none rounded-lg px-3 py-2 text-sm text-white"
        />
        <button
          onClick={generate}
          disabled={loading}
          className="bg-teal-500 text-white font-semibold text-sm px-5 rounded-lg disabled:opacity-50"
        >
          {loading ? 'Generating...' : 'Generate'}
        </button>
      </div>
      {error && <div className="text-red-400 text-sm">{error}</div>}

      {result && result.bullets?.length === 0 && result.topicFound !== false && (
        <div className="text-sm text-white/70">
          Unable to generate a summary from this document. Try again or adjust the focus topic.
        </div>
      )}

      {result && result.bullets?.length > 0 && (
        <div className="space-y-2 mt-2">
          {result.focusTopic && (
            <div className="inline-block font-mono text-xs text-teal-400 bg-teal-100 rounded px-2 py-1 mb-2">
              Focused on: {result.focusTopic}
            </div>
          )}
          {result.bullets.map((b, i) => (
            <div
              key={i}
              className="flex gap-2 bg-gray-800 border border-white/10 rounded-lg px-3 py-2 text-sm text-white/80"
            >
              <i className="fa-solid fa-caret-right text-teal-400 mt-1 text-xs" />
              <span>{b}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
