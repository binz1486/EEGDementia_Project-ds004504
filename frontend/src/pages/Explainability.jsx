import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { ErrorBanner, LoadingState } from '../components/StateViews'

const FIGURES = [
  { key: 'cnn_learning_curves', title: 'PyTorch 1D CNN 5-Fold Learning Curves (NB05)' },
  { key: 'cnn_saliency', title: '1D CNN Input-Gradient Saliency by Channel & Region (NB06)' },
  { key: 'svm_perm_importance', title: 'SVM (RBF) Permutation Feature Importance (NB06)' },
  { key: 'pubmed_tfidf', title: 'PubMed Literature TF-IDF Biomarkers (NB06)' },
  { key: 'zero_peek_confusion', title: 'Zero-Peek Confusion Matrices (n = 88)' },
  { key: 'leakage_gap', title: 'Classical ML Leakage Gap Chart (NB04)' },
]

function TableBlock({ title, tableKey, limit = 15 }) {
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
        setData({ columns, rows: rows.slice(0, limit) })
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
  }, [tableKey, limit])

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
                      <td key={col} className="px-3 py-2 whitespace-nowrap text-slate-700">
                        {typeof row[col] === 'number' ? row[col].toFixed(4) : String(row[col] ?? '—')}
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

export default function Explainability() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Explainability &amp; PubMed Evidence</h1>
        <p className="mt-1 text-sm text-slate-600">
          Cross-paradigm alignment comparing classical SVM permutation importance, 1D CNN gradient saliency, and PubMed literature.
        </p>
      </div>

      <section className="grid gap-4 md:grid-cols-2">
        {FIGURES.map((fig) => (
          <figure key={fig.key} className="overflow-hidden rounded-xl border border-line bg-white shadow-[0_1px_2px_rgba(15,23,42,0.05),0_4px_12px_-6px_rgba(15,23,42,0.07)]">
            <img
              src={api.figureUrl(fig.key)}
              alt={fig.title}
              className="h-auto w-full object-contain p-2"
              loading="lazy"
            />
            <figcaption className="border-t border-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-700">
              {fig.title}
            </figcaption>
          </figure>
        ))}
      </section>

      <TableBlock title="1D CNN Region Saliency" tableKey="cnn_region_saliency" />
      <TableBlock title="Top 15 XGBoost Permutation Importances" tableKey="svm_permutation_importance" limit={15} />
      <TableBlock title="PubMed TF-IDF Top 20 Terms" tableKey="pubmed_tfidf_top20" limit={20} />
    </div>
  )
}