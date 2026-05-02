export function TextArea({ className = '', ...props }) {
  return (
    <textarea
      className={`w-full rounded-lg border border-sky-100 bg-white px-3 py-2.5 text-sm shadow-sm outline-none transition placeholder:text-slate-400 focus:border-sky-700 focus:ring-2 focus:ring-amber-100 ${className}`}
      {...props}
    />
  );
}