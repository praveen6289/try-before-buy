function SizeSuggestionCard({ suggestion }) {
  if (!suggestion) {
    return null;
  }

  var fitColor =
    suggestion.fitStatus === 'Too Tight'
      ? 'bg-rose-50 text-rose-700'
      : suggestion.fitStatus === 'Loose'
        ? 'bg-amber-50 text-amber-700'
        : 'bg-emerald-50 text-emerald-700';

  return (
    <section className="glass-card card-border rounded-[2rem] p-6">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
        Size Guidance
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
          Suggested Size: {suggestion.suggestedSize}
        </span>
        <span className={'rounded-full px-4 py-2 text-sm font-semibold ' + fitColor}>
          {suggestion.fitStatus}
        </span>
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-600">{suggestion.message}</p>
    </section>
  );
}

export default SizeSuggestionCard;
