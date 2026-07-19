import { useRef, useState } from 'react';
import api from '../api/client.js';
import {Cross} from 'lucide-react';
export default function UploadBox({ onUploaded, document }) {
  const inputRef = useRef(null);
  const [status, setStatus] = useState('idle'); // idle | uploading | error
  const [error, setError] = useState('');

  async function handleFile(file) {
    if (!file) return;
    setStatus('uploading');
    setError('');
    const formData = new FormData();
    formData.append('file', file);
    try {
      const { data } = await api.post('/documents/upload', formData);
      console.log('Upload response:', data);
      onUploaded(data);
      setStatus('idle');
    } catch (err) {
      console.error('Upload error', err);
      setStatus('error');
      setError(err.response?.data?.error || err.message || 'Upload failed.');
    }
  }

  if (document) {
    return (
      <div className="flex items-center justify-between bg-teal-400 border border-teal/40 rounded-xl px-5 py-4">
        <div className="flex items-center gap-3">
          <i className="fa-solid fa-file-lines text-teal" />
          <div>
            <div className="text-sm font-medium">{document.originalName}</div>
            <div className="text-xs font-mono text-white/40">{document.pageCount} pages</div>
          </div>
        </div>
        <button className="bg-black hover:text-white" onClick={() => {
          onUploaded(null)
        }}>
          <Cross className="text-white" />
        </button>
      </div>
    );
  }

  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className="border-2 border-dashed border-white/20 hover:border-teal rounded-xl px-6 py-10 text-center cursor-pointer transition-colors"
      >
        <i className="fa-solid fa-cloud-arrow-up text-2xl text-teal mb-3 block" />
        <div className="font-display font-semibold mb-1">
          {status === 'uploading' ? 'Uploading...' : 'Drag & drop your PDF, or click to browse'}
        </div>
        <div className="text-xs font-mono text-white/40">PDF only, up to 25MB</div>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
      {error && <div className="text-red text-sm mt-2">{error}</div>}
    </div>
  );
}
