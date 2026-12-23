import { useEffect, useState } from 'react'
import { api } from '../api/client'
import Brain3DViewer from '../components/Brain3DViewer'
import MetricCard from '../components/MetricCard'
import { ErrorBanner, LoadingState } from '../components/StateViews'

const PIPELINE = [
  { step: 'NB01', title: 'Audit & Clean', desc: '13,160 clean 5s epochs @ 128 Hz' },
  { step: 'NB02', title: 'EDA & Topomaps', desc: 'PSD, t-SNE & Kruskal-Wallis' },
  { step: 'NB03', title: 'Rules & Clustering', desc: 'K-Means, Ward & Apriori' },
  { step: 'NB04', title: 'Classical ML Audit', desc: 'Leaky vs strict subject CV' },
  { step: 'NB05', title: '1D CNN Zero-Peek', desc: 'Fixed epoch 12 raw EEG' },
  { step: 'NB06', title: 'Explain & PubMed', desc: 'Saliency, perm. & 199 abstracts' },
]

export default function Overview() {
  const [scorecard, setScorecard] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([api.summary().catch(() => null), api.table('scorecard_pooled88')])
      .then(([, tableData]) => {
        if (!active) return
        setScorecard(Array.isArray(tableData) ? tableData : tableData.rows || [])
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
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Research Overview</h1>
        <p className="mt-1 text-sm text-slate-600">
          Resting-state EEG classification of Alzheimer&apos;s Disease (AD), Frontotemporal Dementia (FTD),
          and Cognitively Normal (CN) controls with strict zero-leakage validation.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Subjects (ds004504)" value="88" subtitle="AD: 36 · CN: 29 · FTD: 23" accent="slate" />
        <MetricCard label="Clean Epochs" value="13,160" subtitle="5-second windows · 19 channels @ 128 Hz" accent="cn" />
        <MetricCard label="Zero-Peek Macro-F1" value="0.598" subtitle="PyTorch 1D CNN (Fixed Ep 12)" accent="ftd" />
        <MetricCard label="Leakage Gap Caught" value="+22.1 pp" subtitle="Random epoch CV inflation (up to)" accent="ad" />
      </div>

      <Brain3DViewer />

      <section className="rounded-xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_4px_12px_-6px_rgba(15,23,42,0.07)]">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Six-Notebook Pipeline</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {PIPELINE.map((item) => (
            <div
              key={item.step}
              className="rounded-lg border border-line/80 bg-surface-muted p-3 transition hover:border-slate-400/70"
            >
              <span className="font-mono text-[11px] font-bold text-cn">{item.step}</span>
              <p className="mt-1 text-sm font-semibold text-slate-900">{item.title}</p>
              <p className="mt-0.5 text-xs leading-snug text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_4px_12px_-6px_rgba(15,23,42,0.07)]">
        <h2 className="text-base font-semibold tracking-tight text-slate-900">
          Master Pooled OOF Scorecard (Unseen Subjects, n = 88)
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Fetched live from FastAPI <code className="rounded bg-surface-muted px-1 py-0.5">/api/v1/tables/scorecard_pooled88</code>.
        </p>

        <div className="mt-4">
          {loading && <LoadingState />}
          {!loading && error && <ErrorBanner message={error} />}
          {!loading && !error && scorecard.length > 0 && (
            <div className="overflow-x-auto rounded-lg border border-line/80">
              <table className="w-full text-left text-sm tabular-nums">
                <thead className="border-b border-line bg-surface-muted text-[11px] uppercase tracking-wide text-slate-600">
                  <tr>
                    <th className="py-2.5 pl-4 pr-4 font-semibold">Model</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Acc</th>
                    <th className="px-3 py-2.5 text-right font-semibold">BalAcc</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Macro-F1</th>
                    <th className="px-3 py-2.5 text-right font-semibold text-cn">CN Rec</th>
                    <th className="px-3 py-2.5 text-right font-semibold text-ftd">FTD Rec</th>
                    <th className="px-4 py-2.5 text-right font-semibold text-ad">AD Rec</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/60">
                  {scorecard.map((row, idx) => {
                    const isBest = String(row.Model || '').includes('1D CNN')
                    return (
                      <tr
                        key={idx}
                        className={isBest ? 'bg-teal-500/[0.06]' : 'hover:bg-surface-muted/60'}
                      >
                        <td className="py-2.5 pl-4 pr-4 font-medium text-slate-900">
                          {row.Model}
                          {isBest && (
                            <span className="ml-2 rounded border border-teal-600/20 bg-teal-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-teal-800">
                              Best F1
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-700">{Number(row.Acc).toFixed(3)}</td>
                        <td className="px-3 py-2.5 text-right text-slate-700">{Number(row.BalAcc).toFixed(3)}</td>
                        <td className="px-3 py-2.5 text-right font-semibold text-slate-900">{Number(row.MacroF1).toFixed(3)}</td>
                        <td className="px-3 py-2.5 text-right text-slate-700">{(Number(row.Recall_CN) * 100).toFixed(1)}%</td>
                        <td className="px-3 py-2.5 text-right text-slate-700">{(Number(row.Recall_FTD) * 100).toFixed(1)}%</td>
                        <td className="px-4 py-2.5 text-right text-slate-700">{(Number(row.Recall_AD) * 100).toFixed(1)}%</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}