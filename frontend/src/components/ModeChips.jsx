const ACCENT_CLASSES = {
  teal: 'border-teal text-teal bg-teal/10',
  violet: 'border-violet text-violet bg-violet/10',
};

export default function ModeChips({ modes, active, onChange }) {
  return (
    <div className="flex flex-wrap gap-2 justify-center">
      {modes.map((m) => (
        <button
          key={m.key}
          onClick={() => onChange(m.key)}
          className={`font-mono text-sm px-4 py-2 rounded-full border transition-colors ${
            active === m.key ? ACCENT_CLASSES[m.accent] : 'border-white/15 text-black hover:border-white/30'
          }`}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
