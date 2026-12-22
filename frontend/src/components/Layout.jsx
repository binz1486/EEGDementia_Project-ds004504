import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  Activity,
  Brain,
  Database,
  FlaskConical,
  GitBranch,
  LayoutDashboard,
  Menu,
  ShieldAlert,
  X,
} from 'lucide-react'

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/data-explorer', label: 'Data Explorer', icon: Database },
  { to: '/symbolic-rules', label: 'Symbolic Rules', icon: GitBranch },
  { to: '/leakage-benchmark', label: 'Leakage Benchmark', icon: ShieldAlert },
  { to: '/explainability', label: 'Explainability', icon: Brain },
  { to: '/sandbox', label: 'Live Sandbox', icon: FlaskConical },
]

export default function Layout({ children }) {
  const [open, setOpen] = useState(false)

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
      isActive
        ? 'bg-slate-900 text-white'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`

  return (
    <div className="flex min-h-screen bg-slate-50">
      {open && (
        <div
          className="fixed inset-0 z-20 bg-slate-900/40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Activity className="h-6 w-6 text-cn" />
            <div>
              <p className="text-sm font-bold text-slate-900">EEG Dementia Lab</p>
              <p className="text-[11px] text-slate-500">OpenNeuro ds004504</p>
            </div>
          </div>
          <button className="lg:hidden" onClick={() => setOpen(false)}>
            <X className="h-5 w-5 text-slate-500" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={linkClass} onClick={() => setOpen(false)}>
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-200 p-4 text-xs text-slate-500">
          <p className="font-semibold text-slate-700">Color Key</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-cn" />CN</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-ftd" />FTD</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-ad" />AD</span>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:px-8">
          <div className="flex items-center gap-3">
            <button className="rounded-lg p-1.5 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(true)}>
              <Menu className="h-5 w-5 text-slate-700" />
            </button>
            <span className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-full px-3 py-1">
              Research &amp; Educational Prototype — Not for Clinical Diagnosis
            </span>
          </div>
          <span className="hidden text-xs text-slate-400 sm:inline">Zero-Peek Subject CV · n = 88</span>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  )
}
