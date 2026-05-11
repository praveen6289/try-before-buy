function UploadBox({ label, helperText, onChange, preview, accept = 'image/*' }) {
  return (
    <label className="flex cursor-pointer flex-col gap-4 rounded-[2rem] border border-dashed border-orange-300 bg-orange-50/50 p-6 text-sm text-slate-600 transition hover:border-orange-500 hover:bg-orange-50">
      <span className="text-base font-bold text-slate-900">{label}</span>
      <span>{helperText}</span>
      <input type="file" accept={accept} className="hidden" onChange={onChange} />
      <span className="inline-flex w-fit rounded-full bg-white px-4 py-2 font-semibold text-orange-600 shadow-sm">
        Choose Image
      </span>
      {preview && (
        <img
          src={preview}
          alt="Preview"
          className="h-60 w-full rounded-[1.5rem] object-cover"
        />
      )}
    </label>
  );
}

export default UploadBox;
