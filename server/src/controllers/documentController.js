import Document from '../models/Document.js';
import { extractTextFromPdf } from '../services/pdfService.js';

export async function uploadDocument(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded. Field name must be "file".' });
    }

    const { text, pageCount } = await extractTextFromPdf(req.file.buffer);

    if (!text || text.length < 20) {
      return res.status(422).json({
        error:
          'Could not extract text from this PDF. If it is a scanned/handwritten document, OCR support is not wired up yet.',
      });
    }

    const doc = await Document.create({
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      textContent: text,
      charCount: text.length,
      pageCount,
    });

    res.status(201).json({
      documentId: doc._id,
      originalName: doc.originalName,
      pageCount: doc.pageCount,
      charCount: doc.charCount,
    });
  } catch (err) {
    console.error('[uploadDocument]', err);
    res.status(500).json({ error: err.message || 'Failed to process the uploaded PDF.' });
  }
}
