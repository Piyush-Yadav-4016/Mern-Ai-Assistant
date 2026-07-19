export default function ModeChips({ modes, active, onChange }) {
  return (
    <div className="flex flex-wrap gap-3 justify-center">
      {modes.map((m) => (
        <button
          key={m.key}
          onClick={() => onChange(m.key)}
          className={`font-mono text-sm uppercase tracking-[0.25em] px-5 py-3 border-4 ${
            active === m.key
              ? 'border-black bg-black text-white'
              : 'border-black bg-white text-black hover:bg-[#f3f1e4]'
          }`}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
