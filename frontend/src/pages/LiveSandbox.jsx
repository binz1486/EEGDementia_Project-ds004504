import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { ErrorBanner, LoadingState } from '../components/StateViews'

const FEATURE_KEYS = [
  'frontal_delta', 'frontal_theta', 'frontal_alpha', 'frontal_beta', 'frontal_gamma',
  'frontal_theta_alpha', 'frontal_delta_alpha', 'frontal_spec_ent', 'frontal_hjorth_mob',
  'central_delta', 'central_theta', 'central_alpha', 'central_beta', 'central_gamma',
  'central_theta_alpha', 'central_delta_alpha', 'central_spec_ent', 'central_hjorth_mob',
  'temporal_delta', 'temporal_theta', 'temporal_alpha', 'temporal_beta', 'temporal_gamma',
  'temporal_theta_alpha', 'temporal_delta_alpha', 'temporal_spec_ent', 'temporal_hjorth_mob',
  'parietal_delta', 'parietal_theta', 'parietal_alpha', 'parietal_beta', 'parietal_gamma',
  'parietal_theta_alpha', 'parietal_delta_alpha', 'parietal_spec_ent', 'parietal_hjorth_mob',
  'occipital_delta', 'occipital_theta', 'occipital_alpha', 'occipital_beta', 'occipital_gamma',
  'occipital_theta_alpha', 'occipital_delta_alpha', 'occipital_spec_ent', 'occipital_hjorth_mob',
  'fp_alpha_diff', 'fp_theta_diff',
]

const TWEAK_KEYS = [
  'frontal_theta_alpha',
  'occipital_alpha',
  'parietal_theta_alpha',
  'temporal_theta',
  'fp_alpha_diff',
  'fp_theta_diff',
]

const BADGE_STYLE = {
  CN: 'bg-cn/15 text-cn border-cn/30',
  FTD: 'bg-ftd/15 text-ftd border-ftd/30',
  AD: 'bg-ad/15 text-ad border-ad/30',
}

export default function LiveSandbox() {
  const [subjects, setSubjects] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [features, setFeatures] = useState({})
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [predicting, setPredicting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api
      .subjects()
      .then((res) => {
        if (!active) return
        const rows = Array.isArray(res) ? res : res.rows || []
        setSubjects(rows)
        if (rows.length > 0) {
          const first = rows[0]
          setSelectedId(first.participant_id)
          const initial = {}
          FEATURE_KEYS.forEach((k) => {
            initial[k] = Number(first[k] ?? 0)
          })
          setFeatures(initial)
        }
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

  function handleSelect(id) {
    setSelectedId(id)
    setResult(null)
    setError('')
    const found = subjects.find((s) => s.participant_id === id)
    if (!found) return
    const next = {}
    FEATURE_KEYS.forEach((k) => {
      next[k] = Number(found[k] ?? 0)
    })
    setFeatures(next)
  }

  async function handlePredict() {
    setPredicting(true)
    setError('')
    try {
      const res = await api.predict(features)
      setResult(res)
    } catch (err) {
      setError(err.message)
    } finally {
      setPredicting(false)
    }
  }

  const currentSubject = subjects.find((s) => s.participant_id === selectedId)

  if (loading) return <LoadingState label="Loading 88 subjects..." />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Live Patient Sandbox</h1>
        <p className="mt-1 text-sm text-slate-600">
          Load a real cohort subject, adjust key spectral biomarkers, and run the verified SVM (RBF) pipeline live via{' '}
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">POST /api/v1/predict</code>.
        </p>
      </div>

      {error && <ErrorBanner title="Sandbox Error" message={error} />}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_4px_12px_-6px_rgba(15,23,42,0.07)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-sm font-semibold text-slate-800">Select Subject</label>
            <select
              value={selectedId}
              onChange={(e) => handleSelect(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-slate-900"
            >
              {subjects.map((s) => (
                <option key={s.participant_id} value={s.participant_id}>
                  {s.participant_id} ({s.Group_Name || s.Group || 'Unknown'})
                </option>
              ))}
            </select>
          </div>

          {currentSubject && (
            <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
              True Label: <strong className="text-slate-900">{currentSubject.Group_Name || currentSubject.Group}</strong>
              {currentSubject.fold !== undefined && (
                <> · CV Fold: <strong className="text-slate-900">{currentSubject.fold}</strong></>
              )}
            </div>
          )}

          <div className="space-y-3 pt-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Adjust Key Biomarkers
            </p>
            {TWEAK_KEYS.map((key) => (
              <div key={key} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-mono text-slate-700">{key}</span>
                  <span className="font-semibold text-slate-900">
                    {Number(features[key] ?? 0).toFixed(4)}
                  </span>
                </div>
                <input
                  type="number"
                  step="0.01"
                  value={features[key] ?? 0}
                  onChange={(e) =>
                    setFeatures((prev) => ({
                      ...prev,
                      [key]: Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs outline-none focus:border-slate-900"
                />
              </div>
            ))}
          </div>

          <button
            onClick={handlePredict}
            disabled={predicting}
            className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {predicting ? 'Running Inference...' : 'Run SVM Prediction'}
          </button>
        </section>

        <section className="rounded-xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_4px_12px_-6px_rgba(15,23,42,0.07)]">
          <h2 className="text-base font-semibold text-slate-900">Prediction Output</h2>
          {!result ? (
            <p className="mt-4 text-sm text-slate-500">
              Click <strong>Run SVM Prediction</strong> to query FastAPI with the 47 EEG features.
            </p>
          ) : (
            <div className="mt-4 space-y-5">
              <div className="flex items-center gap-3">
                <span className="text-sm text-slate-600">Predicted Class:</span>
                <span
                  className={`rounded-full border px-3 py-1 text-sm font-bold ${
                    BADGE_STYLE[result.predicted_label] || 'bg-slate-100 text-slate-800 border-slate-300'
                  }`}
                >
                  {result.predicted_label}
                </span>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Class Probabilities</p>
                {Object.entries(result.probabilities || {}).map(([cls, prob]) => (
                  <div key={cls}>
                    <div className="mb-1 flex justify-between text-xs font-medium">
                      <span>{cls}</span>
                      <span>{(Number(prob) * 100).toFixed(1)}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${
                          cls === 'CN' ? 'bg-cn' : cls === 'FTD' ? 'bg-ftd' : 'bg-ad'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(0, Number(prob) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                {result.disclaimer}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}