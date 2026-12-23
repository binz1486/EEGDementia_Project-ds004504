import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  Activity,
  Brain,
  ChevronLeft,
  ChevronRight,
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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg border-l-2 px-3 py-2.5 text-sm font-medium transition ${
      isActive
        ? 'border-teal-400 bg-slate-800/90 text-white'
        : 'border-transparent text-slate-300 hover:bg-slate-800/50 hover:text-white'
    } ${sidebarCollapsed ? 'lg:justify-center lg:px-2' : ''}`

  return (
    <div className="relative flex min-h-screen">
      {open && (
        <div
          className="fixed inset-0 z-20 bg-slate-950/50 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 shrink-0 flex-col overflow-hidden border-r border-slate-800 bg-slate-900 text-slate-100 transition-[width,transform] duration-300 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        } ${sidebarCollapsed ? 'lg:w-[4.5rem]' : 'lg:w-64'}`}
      >
        <div
          className={`flex items-center justify-between border-b border-slate-800 px-5 py-4 ${
            sidebarCollapsed ? 'lg:justify-center lg:px-2' : ''
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/15 ring-1 ring-teal-400/30">
              <Activity className="h-4 w-4 text-teal-400" />
            </div>
            <div className={sidebarCollapsed ? 'lg:hidden' : ''}>
              <p className="text-sm font-semibold tracking-tight text-white">EEG Dementia Lab</p>
              <p className="text-[11px] text-slate-400">OpenNeuro ds004504</p>
            </div>
          </div>
          <button className="lg:hidden" onClick={() => setOpen(false)}>
            <X className="h-5 w-5 text-slate-400" />
          </button>
        </div>

        <nav className={`flex-1 space-y-1 p-3 ${sidebarCollapsed ? 'lg:px-2' : ''}`}>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={linkClass}
              onClick={() => setOpen(false)}
              title={sidebarCollapsed ? label : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className={sidebarCollapsed ? 'lg:sr-only' : ''}>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div
          className={`m-3 rounded-lg border border-slate-800 bg-slate-950/40 p-3 text-xs text-slate-400 ${
            sidebarCollapsed ? 'lg:hidden' : ''
          }`}
        >
          <p className="font-semibold text-slate-300">Cohort Palette</p>
          <div className="mt-2 flex flex-wrap gap-3">
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full bg-cn" />CN
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full bg-ftd" />FTD
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full bg-ad" />AD
            </span>
          </div>
        </div>
      </aside>

      <button
        type="button"
        className={`absolute top-20 z-40 hidden h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-md transition-[left,transform,color] hover:text-teal-700 lg:flex ${
          sidebarCollapsed
            ? 'left-[4.5rem] -translate-x-1/2'
            : 'left-64 -translate-x-1/2'
        }`}
        onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
        aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!sidebarCollapsed}
        title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {sidebarCollapsed ? (
          <ChevronRight className="h-4 w-4" />
        ) : (
          <ChevronLeft className="h-4 w-4" />
        )}
      </button>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line/80 bg-canvas/85 px-4 py-3 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-3">
            <button
              className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-200/70 lg:hidden"
              onClick={() => setOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="rounded-full border border-amber-300/80 bg-amber-100/70 px-3 py-1 text-xs font-medium text-amber-900">
              Research &amp; Educational Prototype — Not for Clinical Diagnosis
            </span>
          </div>
          <span className="hidden rounded-full border border-line bg-surface-muted px-2.5 py-0.5 text-[11px] font-medium text-slate-600 sm:inline">
            Zero-Peek Subject CV · n = 88
          </span>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  )
}