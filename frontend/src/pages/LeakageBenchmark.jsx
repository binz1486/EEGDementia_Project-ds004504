import { useEffect, useMemo, useState } from 'react'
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

function fmtNum(value, digits = 3) {
  const num = Number(value)
  return value !== null && value !== undefined && Number.isFinite(num)
    ? num.toFixed(digits)
    : '—'
}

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

  const chartData = useMemo(
    () =>
      rows.map((r) => ({
        ...r,
        Leaky_Epoch_MacroF1: Number(r.Leaky_Epoch_MacroF1 ?? 0),
        Strict_Epoch_MacroF1: Number(r.Strict_Epoch_MacroF1 ?? 0),
        Strict_Subj_MacroF1: Number(r.Strict_Subj_MacroF1 ?? 0),
        Leakage_Gap_F1_pp: Number(r.Leakage_Gap_F1_pp ?? 0),
      })),
    [rows],
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leakage &amp; Zero-Peek Benchmark</h1>
          <p className="mt-1 text-sm text-slate-600">
            Compare epoch-level random splitting (leaky) against strict unseen-subject cross-validation (NB04).
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-line bg-surface-muted p-1 shadow-sm">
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

      {!loading && !error && chartData.length > 0 && (
        <>
          <section className="rounded-xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_4px_12px_-6px_rgba(15,23,42,0.07)]">
            <h2 className="text-sm font-semibold text-slate-900">3-Class Macro-F1 Comparison (NB04)</h2>
            <p className="mt-1 text-xs text-slate-500">
              Fetched live from FastAPI <code>/api/v1/tables/leakage_audit_3class</code>.
            </p>
            <div className="mt-4 h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="Model" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 1]} tick={{ fontSize: 11 }} tickFormatter={(v) => v.toFixed(1)} />
                  <Tooltip formatter={(val) => fmtNum(val, 3)} />
                  <Legend />
                  {(mode === 'leaky' || mode === 'compare') && (
                    <Bar
                      dataKey="Leaky_Epoch_MacroF1"
                      name="Leaky Epoch F1"
                      fill="#dc2626"
                      radius={[4, 4, 0, 0]}
                      isAnimationActive={false}
                    />
                  )}
                  {(mode === 'strict' || mode === 'compare') && (
                    <>
                      <Bar
                        dataKey="Strict_Epoch_MacroF1"
                        name="Strict Epoch F1"
                        fill="#d97706"
                        radius={[4, 4, 0, 0]}
                        isAnimationActive={false}
                      />
                      <Bar
                        dataKey="Strict_Subj_MacroF1"
                        name="Strict Subject F1"
                        fill="#0d9488"
                        radius={[4, 4, 0, 0]}
                        isAnimationActive={false}
                      />
                    </>
                  )}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_4px_12px_-6px_rgba(15,23,42,0.07)]">
            <h2 className="text-base font-semibold text-slate-900">Detailed Leakage Audit Metrics</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-line bg-surface-muted uppercase text-slate-600">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Model</th>
                    <th className="px-3 py-2 text-right font-semibold text-ad">Leaky Ep F1</th>
                    <th className="px-3 py-2 text-right font-semibold text-ftd">Strict Ep F1</th>
                    <th className="px-3 py-2 text-right font-semibold">Gap (+pp)</th>
                    <th className="px-3 py-2 text-right font-semibold">Subj Acc</th>
                    <th className="px-3 py-2 text-right font-semibold">Subj BalAcc</th>
                    <th className="px-3 py-2 text-right font-semibold text-cn">Subj F1 ± Std</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((row, idx) => (
                    <tr key={row.Model || idx} className="hover:bg-slate-50">
                      <td className="px-3 py-2.5 font-medium text-slate-900 whitespace-nowrap">{row.Model}</td>
                      <td className="px-3 py-2.5 text-right text-ad font-medium">{fmtNum(row.Leaky_Epoch_MacroF1)}</td>
                      <td className="px-3 py-2.5 text-right text-ftd font-medium">{fmtNum(row.Strict_Epoch_MacroF1)}</td>
                      <td className="px-3 py-2.5 text-right font-semibold">
                        {row.Leakage_Gap_F1_pp !== null && row.Leakage_Gap_F1_pp !== undefined
                          ? `+${fmtNum(row.Leakage_Gap_F1_pp, 1)}`
                          : '—'}
                      </td>
                      <td className="px-3 py-2.5 text-right">{fmtNum(row.Strict_Subj_Acc)}</td>
                      <td className="px-3 py-2.5 text-right">{fmtNum(row.Strict_Subj_BalAcc)}</td>
                      <td className="px-3 py-2.5 text-right text-cn font-semibold">
                        {fmtNum(row.Strict_Subj_MacroF1)} ± {fmtNum(row.Strict_Subj_MacroF1_std)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  )
}