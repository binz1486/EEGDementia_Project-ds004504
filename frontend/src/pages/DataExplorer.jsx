import { useEffect, useMemo, useState } from 'react'
import { api } from '../api/client'
import { ErrorBanner, LoadingState } from '../components/StateViews'

const FIGURES = [
  { key: 'scalp_topomaps', title: 'Scalp Topomaps (Theta vs Alpha, n=88)' },
  { key: 'group_psd', title: 'Group-Average PSD Across All Subjects' },
  { key: 'top6_boxplots', title: 'Top 6 Discriminative Feature Boxplots' },
  { key: 'pca_tsne_leakage', title: 'PCA & t-SNE Leakage Visualization' },
]

export default function DataExplorer() {
  const [rows, setRows] = useState([])
  const [search, setSearch] = useState('')
  const [groupFilter, setGroupFilter] = useState('ALL')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api
      .subjects()
      .then((data) => {
        if (!active) return
        setRows(Array.isArray(data) ? data : data.rows || [])
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      const grp = String(r.Group_Name || r.Group || '').toUpperCase()
      const id = String(r.participant_id || '').toLowerCase()
      const matchGroup = groupFilter === 'ALL' || grp.includes(groupFilter)
      const matchSearch = !search.trim() || id.includes(search.toLowerCase())
      return matchGroup && matchSearch
    })
  }, [rows, search, groupFilter])

  const previewCols = useMemo(() => {
    if (!rows.length) return []
    const preferred = [
      'participant_id',
      'Group_Name',
      'Group',
      'fold',
      'frontal_theta_alpha',
      'occipital_alpha',
      'pred_svm',
      'pred_cnn',
    ]
    const all = Object.keys(rows[0])
    const found = preferred.filter((c) => all.includes(c))
    return found.length >= 3 ? found : all.slice(0, 7)
  }, [rows])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Data Explorer</h1>
        <p className="mt-1 text-sm text-slate-600">
          Subject-level cohort features (OpenNeuro ds004504, n = 88) and spectral EDA figures from Notebooks 01–02.
        </p>
      </div>

      <section className="grid gap-4 md:grid-cols-2">
        {FIGURES.map((fig) => (
          <figure key={fig.key} className="overflow-hidden rounded-xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.05),0_4px_12px_-6px_rgba(15,23,42,0.07)]">
            <img
              src={api.figureUrl(fig.key)}
              alt={fig.title}
              className="h-auto w-full object-contain bg-white p-2"
              loading="lazy"
            />
            <figcaption className="border-t border-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-700">
              {fig.title}
            </figcaption>
          </figure>
        ))}
      </section>

      <section className="rounded-xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_4px_12px_-6px_rgba(15,23,42,0.07)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            Cohort Table ({filtered.length} subjects)
          </h2>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search sub-001..."
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-slate-900"
            />
            <select
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-slate-900"
            >
              <option value="ALL">All Groups</option>
              <option value="CN">CN</option>
              <option value="FTD">FTD</option>
              <option value="AD">AD</option>
            </select>
          </div>
        </div>

        <div className="mt-4">
          {loading && <LoadingState />}
          {!loading && error && <ErrorBanner message={error} />}
          {!loading && !error && filtered.length > 0 && (
            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 border-b border-line bg-surface-muted uppercase text-slate-600">
                  <tr>
                    {previewCols.map((col) => (
                      <th key={col} className="px-3 py-2 font-semibold whitespace-nowrap">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((row, idx) => (
                    <tr key={row.participant_id || idx} className="hover:bg-slate-50">
                      {previewCols.map((col) => (
                        <td key={col} className="px-3 py-2 whitespace-nowrap text-slate-700">
                          {typeof row[col] === 'number' ? row[col].toFixed(3) : String(row[col] ?? '—')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}