import { useRef, useState } from 'react';
import api from '../api/client.js';
import {X} from 'lucide-react';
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
      <div className="flex items-center justify-between bg-white border-4 border-black shadow-[8px_8px_0_rgba(0,0,0,1)] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-black text-white grid place-items-center">PDF</div>
          <div>
            <div className="text-sm font-bold text-black">{document.originalName}</div>
            <div className="text-xs font-mono text-black/60">{document.pageCount} pages</div>
          </div>
        </div>
        <button
          onClick={() => {
            onUploaded(null);
          }}
          className="text-black border-4 border-black bg-[#f1eedf] px-3 py-2"
        >
          <X size={18} />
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
        className="border-4 border-black bg-[#f3f1e4] hover:border-black rounded-none px-6 py-10 text-center cursor-pointer transition-colors"
      >
        <div className="text-4xl font-bold text-black mb-3">↟</div>
        <div className="font-mono font-bold mb-1 text-black">
          {status === 'uploading' ? 'Uploading...' : 'Drag & drop your PDF, or click to browse'}
        </div>
        <div className="text-xs font-mono text-black/70">PDF only, up to 25MB</div>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
      {error && <div className="text-red-600 text-sm mt-2">{error}</div>}
    </div>
  );
}
