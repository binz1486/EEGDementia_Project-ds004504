export default function MetricCard({ label, value, subtitle, accent = 'slate' }) {
  const styles = {
    slate: { bar: 'border-t-slate-600', dot: 'bg-slate-600' },
    cn: { bar: 'border-t-cn', dot: 'bg-cn' },
    ftd: { bar: 'border-t-ftd', dot: 'bg-ftd' },
    ad: { bar: 'border-t-ad', dot: 'bg-ad' },
  }
  const s = styles[accent] || styles.slate

  return (
    <div
      className={`rounded-xl border border-line border-t-[3px] bg-surface p-5 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_4px_12px_-6px_rgba(15,23,42,0.07)] ${s.bar}`}
    >
      <div className="flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${s.dot}`} />
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      </div>
      <p className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">{value}</p>
      {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
    </div>
  )
}