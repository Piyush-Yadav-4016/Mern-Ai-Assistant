import Document from '../models/Document.js';
import { generateQuiz } from '../services/aiService.js';

export async function createQuiz(req, res) {
  try {
    const { documentId, numQuestions } = req.body;
    if (!documentId) return res.status(400).json({ error: 'documentId is required.' });

    const doc = await Document.findById(documentId);
    if (!doc) return res.status(404).json({ error: 'Document not found.' });

    const count = Math.min(Math.max(Number(numQuestions) || 10, 1), 30);
    const questions = await generateQuiz({ text: doc.textContent, numQuestions: count });

    if (!questions.length) {
      return res.status(500).json({ error: 'Could not generate questions from this document.' });
    }

    res.json({ questions });
  } catch (err) {
    console.error('[createQuiz]', err);
    res.status(500).json({ error: err.message || 'Failed to generate quiz.' });
  }
}
