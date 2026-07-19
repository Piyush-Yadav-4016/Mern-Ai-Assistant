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
    <div className="min-h-screen">
      <nav className="max-w-5xl mx-auto flex items-center justify-between px-8 py-6">
        <div className="font-display font-bold text-lg flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-teal shadow-[0_0_10px_2px_rgba(46,246,221,0.6)]" />
          DocuMind<span className="text-white/50 font-medium">.ai</span>
        </div>
      </nav>

      <header className="max-w-3xl mx-auto text-center px-8 pt-10 pb-6">
        <div className="inline-flex items-center gap-2 font-mono text-xs text-teal tracking-wide mb-4">
          <i className="fa-solid fa-bolt" /> AI DOCUMENT ASSISTANT
        </div>
        <h1 className="font-display font-bold text-4xl leading-tight mb-4">
          Feed it a PDF. Walk away with what you <span className="text-teal">actually need.</span>
        </h1>
        <p className="text-white/60">
          Upload your notes, a textbook chapter, or a question bank. Pick a tool and get your result in seconds.
        </p>
      </header>

      <main className="max-w-2xl mx-auto px-8 pb-24">
        <div className="bg-surface border border-white/10 rounded-2xl p-8 shadow-2xl">
          <UploadBox onUploaded={setDocument} document={document} />

          {document && (
            <>
              <div className="border-t border-white/10 my-6" />
              <ModeChips modes={MODES} active={mode} onChange={setMode} />
            </>
          )}
        </div>

        {document && mode === 'summarize' && (
          <SummaryResult documentId={document.documentId} documentName={document.originalName} />
        )}
        {document && mode === 'quiz' && <QuizRunner documentId={document.documentId} />}
      </main>
    </div>
  );
}
