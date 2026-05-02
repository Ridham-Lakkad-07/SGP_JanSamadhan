export function FormField({ label, error, children, required = false }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-sky-900">
        {label}
        {required ? <span className="ml-1 text-red-500">*</span> : null}
      </label>
      {children}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  );
}