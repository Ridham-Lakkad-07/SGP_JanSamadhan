export function StatCard({ label, value, tone = 'default' }) {
  const tones = {
    default: 'bg-white border-sky-100',
    success: 'bg-emerald-50 border-emerald-200',
    warning: 'bg-amber-50 border-amber-200',
  };

  return (
    <article className={`rounded-xl border p-5 ${tones[tone]}`}>
      <p className="text-sm text-slate-600">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-900">{value}</p>
    </article>
  );
}