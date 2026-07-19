import Document from '../models/Document.js';
import { summarizeText } from '../services/aiService.js';

export async function summarizeDocument(req, res) {
  try {
    const { documentId, topic } = req.body;
    if (!documentId) return res.status(400).json({ error: 'documentId is required.' });

    const doc = await Document.findById(documentId);
    if (!doc) return res.status(404).json({ error: 'Document not found.' });

    const result = await summarizeText({ text: doc.textContent, topic });

    if (topic && result.topicFound === false) {
      return res.status(200).json({
        bullets: [],
        topicFound: false,
        message: `This document doesn't seem to cover "${topic}". Try a different topic, or leave it blank for a general summary.`,
      });
    }

    res.json({ bullets: result.bullets, topicFound: true, focusTopic: topic || null });
  } catch (err) {
    console.error('[summarizeDocument]', err);
    res.status(500).json({ error: err.message || 'Failed to summarize document.' });
  }
}
