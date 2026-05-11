function TryOnResult({ result, productName }) {
  if (!result) {
    return null;
  }

  return (
    <section className="glass-card card-border rounded-[2rem] p-6">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-500">
            Generated Preview
          </p>
          <h3 className="text-2xl font-bold text-slate-900">{productName}</h3>
        </div>
        <span className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
          {result.status}
        </span>
      </div>
      <img
        src={result.generatedPreviewUrl}
        alt={productName}
        className="w-full rounded-[1.75rem] object-cover"
      />
    </section>
  );
}

export default TryOnResult;
