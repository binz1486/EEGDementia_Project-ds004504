import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { ErrorBanner, LoadingState } from '../components/StateViews'

function DynamicTable({ title, tableKey }) {
  const [data, setData] = useState({ columns: [], rows: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api
      .table(tableKey)
      .then((res) => {
        if (!active) return
        const rows = Array.isArray(res) ? res : res.rows || []
        const columns = res.columns || (rows[0] ? Object.keys(rows[0]) : [])
        setData({ columns, rows })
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
  }, [tableKey])

  return (
    <section className="rounded-xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_4px_12px_-6px_rgba(15,23,42,0.07)]">
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      <div className="mt-4">
        {loading && <LoadingState />}
        {!loading && error && <ErrorBanner message={error} />}
        {!loading && !error && data.rows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-line bg-surface-muted uppercase text-slate-600">
                <tr>
                  {data.columns.map((col) => (
                    <th key={col} className="px-3 py-2 font-semibold whitespace-nowrap">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.rows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    {data.columns.map((col) => (
                      <td key={col} className="px-3 py-2 text-slate-700">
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
  )
}

export default function SymbolicRules() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Symbolic Rules &amp; Clustering</h1>
        <p className="mt-1 text-sm text-slate-600">
          Unsupervised clustering comparison and top Apriori association rules extracted in Notebook 03.
        </p>
      </div>

      <section className="grid gap-4 md:grid-cols-2">
        <figure className="overflow-hidden rounded-xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.05),0_4px_12px_-6px_rgba(15,23,42,0.07)]">
          <img
            src={api.figureUrl('kmeans_elbow')}
            alt="K-Means Elbow and Silhouette"
            className="h-auto w-full object-contain p-2"
            loading="lazy"
          />
          <figcaption className="border-t border-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-700">
            K-Means Elbow &amp; Silhouette Analysis
          </figcaption>
        </figure>
        <figure className="overflow-hidden rounded-xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.05),0_4px_12px_-6px_rgba(15,23,42,0.07)]">
          <img
            src={api.figureUrl('ward_dendrogram')}
            alt="Hierarchical Dendrogram (Ward)"
            className="h-auto w-full object-contain p-2"
            loading="lazy"
          />
          <figcaption className="border-t border-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-700">
            Hierarchical Clustering Dendrogram (Ward Linkage)
          </figcaption>
        </figure>
      </section>

      <DynamicTable title="Clustering Comparison" tableKey="clustering_comparison" />
      <DynamicTable title="Top Apriori Association Rules" tableKey="apriori_top_rules" />
    </div>
  )
}