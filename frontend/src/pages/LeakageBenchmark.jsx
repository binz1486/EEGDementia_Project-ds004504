import { useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { api } from '../api/client'
import { ErrorBanner, LoadingState } from '../components/StateViews'

const MODES = [
  { id: 'leaky', label: 'Leaky Random Split' },
  { id: 'strict', label: 'Strict Subject CV' },
  { id: 'compare', label: 'Compare Gap' },
]

export default function LeakageBenchmark() {
  const [rows, setRows] = useState([])
  const [mode, setMode] = useState('compare')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api
      .table('leakage_audit_3class')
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leakage &amp; Zero-Peek Benchmark</h1>
          <p className="mt-1 text-sm text-slate-600">
            Compare epoch-level random splitting (leaky) against strict unseen-subject cross-validation.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                mode === m.id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {loading && <LoadingState />}
      {!loading && error && <ErrorBanner message={error} />}

      {!loading && !error && rows.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">3-Class Macro-F1 Comparison (NB04)</h2>
          <div className="mt-4 h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey={Object.keys(rows[0])[0]} tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 1]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                {(mode === 'leaky' || mode === 'compare') && (
                  <Bar dataKey="leaky_epoch_f1" name="Leaky Epoch F1" fill="#dc2626" radius={[4, 4, 0, 0]} />
                )}
                {(mode === 'strict' || mode === 'compare') && (
                  <Bar dataKey="strict_epoch_f1" name="Strict Epoch F1" fill="#0d9488" radius={[4, 4, 0, 0]} />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  )
}
