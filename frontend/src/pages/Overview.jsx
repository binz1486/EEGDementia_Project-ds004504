import { useEffect, useState } from 'react'
import { api } from '../api/client'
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
        <h1 className="text-2xl font-bold text-slate-900">Research Overview</h1>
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

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Six-Notebook Pipeline</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {PIPELINE.map((item) => (
            <div key={item.step} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
              <span className="text-xs font-bold text-cn">{item.step}</span>
              <p className="mt-1 text-sm font-semibold text-slate-900">{item.title}</p>
              <p className="mt-0.5 text-xs text-slate-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">
          Master Pooled OOF Scorecard (Unseen Subjects, n = 88)
        </h2>
        <p className="mt-1 text-xs text-slate-500">Fetched live from FastAPI /api/v1/tables/scorecard_pooled88.</p>

        <div className="mt-4">
          {loading && <LoadingState />}
          {!loading && error && <ErrorBanner message={error} />}
          {!loading && !error && scorecard.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-2 pr-4">Model</th>
                    <th className="px-3 py-2 text-right">Acc</th>
                    <th className="px-3 py-2 text-right">BalAcc</th>
                    <th className="px-3 py-2 text-right">Macro-F1</th>
                    <th className="px-3 py-2 text-right text-cn">CN Rec</th>
                    <th className="px-3 py-2 text-right text-ftd">FTD Rec</th>
                    <th className="px-3 py-2 text-right text-ad">AD Rec</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {scorecard.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-4 font-medium text-slate-900">{row.Model}</td>
                      <td className="px-3 py-2.5 text-right">{Number(row.Acc).toFixed(3)}</td>
                      <td className="px-3 py-2.5 text-right">{Number(row.BalAcc).toFixed(3)}</td>
                      <td className="px-3 py-2.5 text-right font-semibold">{Number(row.MacroF1).toFixed(3)}</td>
                      <td className="px-3 py-2.5 text-right">{(Number(row.Recall_CN) * 100).toFixed(1)}%</td>
                      <td className="px-3 py-2.5 text-right">{(Number(row.Recall_FTD) * 100).toFixed(1)}%</td>
                      <td className="px-3 py-2.5 text-right">{(Number(row.Recall_AD) * 100).toFixed(1)}%</td>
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
