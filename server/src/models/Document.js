import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    textContent: { type: String, required: true },
    charCount: { type: Number, required: true },
    pageCount: { type: Number, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Document', documentSchema);
