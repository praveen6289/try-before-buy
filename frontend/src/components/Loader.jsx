function Loader({ label = 'Loading...' }) {
  return (
    <div className="flex items-center gap-3 rounded-3xl border border-white/60 bg-white/80 px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
      <span className="h-3 w-3 animate-pulse rounded-full bg-orange-500" />
      <span>{label}</span>
    </div>
  );
}

export default Loader;
