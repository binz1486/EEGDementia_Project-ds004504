export default function MetricCard({ label, value, subtitle, accent = 'slate' }) {
  const accents = {
    slate: 'border-l-slate-700',
    cn: 'border-l-cn',
    ftd: 'border-l-ftd',
    ad: 'border-l-ad',
  }

  return (
    <div className={`rounded-xl border border-slate-200 border-l-4 bg-white p-5 shadow-sm ${accents[accent] || accents.slate}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
      {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
    </div>
  )
}
