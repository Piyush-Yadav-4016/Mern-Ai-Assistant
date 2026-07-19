import { PDFParse } from 'pdf-parse';

/**
 * Extracts raw text + page count from a PDF buffer.
 * NOTE: this only handles text-based PDFs. Scanned/handwritten PDFs
 * need an OCR step first (e.g. tesseract.js) before this returns
 * anything useful — that's a planned follow-up, not implemented yet.
 */
export async function extractTextFromPdf(buffer) {
  const parser = new PDFParse({ data: buffer });
  const data = await parser.getText();
  return {
    text: data.text.trim(),
    pageCount: data.total,
  };
}
