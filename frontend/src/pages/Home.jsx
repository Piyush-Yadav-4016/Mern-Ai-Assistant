import { useState } from 'react';
import UploadBox from '../components/UploadBox.jsx';
import ModeChips from '../components/ModeChips.jsx';
import SummaryResult from '../components/SummaryResult.jsx';
import QuizRunner from '../components/QuizRunner.jsx';

const MODES = [
  { key: 'summarize', label: 'Summarize', accent: 'teal' },
  { key: 'quiz', label: 'Quiz', accent: 'violet' },
];

export default function Home() {
  const [document, setDocument] = useState(null); // { documentId, originalName, pageCount }
  const [mode, setMode] = useState('summarize');

  return (
    <div className="min-h-screen bg-[#f1eedf] text-[#111111]">
      <nav className="max-w-5xl mx-auto flex items-center justify-between px-8 py-6 bg-white border-4 border-black shadow-[10px_10px_0_rgba(0,0,0,1)]">
        <div className="font-mono font-bold text-xl uppercase tracking-[0.35em] flex items-center gap-3">
          <span className="w-3 h-3 bg-black" />
          DocuMind.ai
        </div>
      </nav>

      <header className="max-w-3xl mx-auto text-center px-8 pt-10 pb-6">
        <div className="inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.55em] text-black mb-4">
          <span className="border-2 border-black px-3 py-1">AI DOCUMENT ASSISTANT</span>
        </div>
        <h1 className="font-mono font-black text-5xl leading-tight mb-4 uppercase">
          Feed it a PDF. Walk away with what you <span className="text-black">actually need.</span>
        </h1>
        <p className="text-sm text-[#111111] opacity-80">
          Upload your notes, a textbook chapter, or a question bank. Pick a tool and get your result in seconds.
        </p>
      </header>

      <main className="max-w-2xl mx-auto px-8 pb-24">
        <div className="brutalist-card p-8">
           <UploadBox onUploaded={setDocument} document={document} />

          {document && (
            <>
              <div className="border-t-4 border-black my-6" ></div>
              {document && mode === 'summarize' && (
                <SummaryResult documentId={document.documentId} documentName={document.originalName} />
                )}
              {document && mode === 'quiz' && <QuizRunner documentId={document.documentId} />}
           </>)}
        </div>
      </main>
    </div>
  );
}
