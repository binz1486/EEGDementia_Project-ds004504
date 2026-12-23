import { AlertTriangle, Loader2 } from 'lucide-react'

export function LoadingState({ label = 'Loading research data...' }) {
  return (
    <div className="flex items-center justify-center gap-3 rounded-xl border border-line bg-surface p-10 text-slate-600">
      <Loader2 className="h-5 w-5 animate-spin text-teal-600" />
      <span className="text-sm font-medium">{label}</span>
      <div className="text-center">
  <span className="block text-sm font-medium">{label}</span>
  <span className="mt-1 block text-xs text-slate-500">
    Free-tier API: the first request after idle may take 30–60 seconds to wake up.
  </span>
</div>
    </div>
  )
}

export function ErrorBanner({ title = 'Could not load data from FastAPI backend', message }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
      <div className="text-sm">
        <p className="font-semibold">{title}</p>
        {message && <p className="mt-1 text-amber-800">{message}</p>}
        <p className="mt-2 text-xs text-amber-700">
          Make sure your FastAPI server is running on{' '}
          <code className="rounded bg-amber-100 px-1 py-0.5">http://127.0.0.1:8000</code>.
        </p>
      </div>
    </div>
  )
}
