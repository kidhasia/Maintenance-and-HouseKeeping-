import { useMemo, useState, type ReactNode } from 'react'
import { useApp } from './context/AppStore'
import { HousekeeperView } from './components/HousekeeperView'
import { MaintenanceKanban } from './components/MaintenanceKanban'
import { SupervisorDashboard } from './components/SupervisorDashboard'
import { FrontDeskView } from './components/FrontDeskView'
import { ReportsView } from './components/ReportsView'
import { AdminPanel } from './components/AdminPanel'
import { NotificationsPanel } from './components/NotificationsPanel'
type Tab = 'dashboard' | 'board' | 'reports' | 'admin'

export default function App() {
  const { state, dispatch, currentUser } = useApp()
  const [tab, setTab] = useState<Tab>('dashboard')
  const [notifOpen, setNotifOpen] = useState(false)

  const unread = useMemo(() => {
    return state.notifications.filter((n) => {
      if (n.read) return false
      if (n.userId && n.userId === state.currentUserId) return true
      if (n.roleTarget && currentUser?.role === n.roleTarget) return true
      if (!n.userId && !n.roleTarget) return true
      if (currentUser?.role === 'admin') return true
      return false
    }).length
  }, [state.notifications, state.currentUserId, currentUser?.role])

  const role = currentUser?.role

  if (role === 'housekeeper') {
    return (
      <div className="min-h-dvh pb-safe">
        <header className="sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-brand-blue text-white shadow-md">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-white/80">Hotel Ops</p>
            <p className="font-bold">Housekeeping</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="relative rounded-full bg-white/15 px-3 py-1.5 text-sm"
              onClick={() => setNotifOpen(true)}
            >
              Alerts
              {unread > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-[16px] rounded-full bg-brand-orange text-[10px] font-bold flex items-center justify-center px-1">
                  {unread}
                </span>
              )}
            </button>
            <select
              className="rounded-lg bg-white/15 text-white text-xs max-w-[120px] border border-white/20 px-2 py-1"
              value={state.currentUserId}
              onChange={(e) => dispatch({ type: 'SET_USER', userId: e.target.value })}
            >
              {state.users.map((u) => (
                <option key={u.id} value={u.id} className="text-slate-900">
                  {u.name}
                </option>
              ))}
            </select>
          </div>
        </header>
        <HousekeeperView />
        <NotificationsPanel open={notifOpen} onClose={() => setNotifOpen(false)} />
      </div>
    )
  }

  const showBoard = role && ['maintenance', 'supervisor', 'front_desk', 'admin'].includes(role)
  const showReports = role && ['supervisor', 'admin'].includes(role)
  const showAdmin = role === 'admin'

  const dashboardContent = () => {
    if (role === 'maintenance') {
      return (
        <div className="max-w-3xl mx-auto px-4 py-6">
          <h2 className="text-xl font-bold text-brand-blue">Maintenance dashboard</h2>
          <p className="text-slate-600 text-sm mt-1">
            Open the task board to accept work, track SLA, and complete jobs with parts usage.
          </p>
          <button
            type="button"
            className="mt-6 rounded-2xl bg-brand-orange text-white font-semibold px-6 py-4 shadow-lg shadow-brand-orange/25"
            onClick={() => setTab('board')}
          >
            Go to Kanban board
          </button>
        </div>
      )
    }
    if (role === 'supervisor') return <SupervisorDashboard />
    if (role === 'front_desk') return <FrontDeskView />
    if (role === 'admin') {
      return <SupervisorDashboard />
    }
    return null
  }

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="sticky top-0 z-30 border-b border-white/60 bg-white/90 backdrop-blur-md shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center gap-3 justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-brand-orange to-[#ff8c4d] flex items-center justify-center text-white font-bold shadow-md">
              H
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-brand-orange font-semibold">Hotel module</p>
              <p className="font-bold text-brand-blue leading-tight">Housekeeping & Maintenance</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs text-slate-500 sr-only">User</label>
            <select
              className="rounded-xl border border-slate-200 bg-white text-sm px-3 py-2 max-w-[200px]"
              value={state.currentUserId}
              onChange={(e) => dispatch({ type: 'SET_USER', userId: e.target.value })}
            >
              {state.users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role.replace('_', ' ')})
                </option>
              ))}
            </select>
            <button
              type="button"
              className="relative rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-brand-blue hover:bg-slate-50"
              onClick={() => setNotifOpen(true)}
            >
              Notifications
              {unread > 0 && (
                <span className="absolute -top-1 -right-1 h-5 min-w-[20px] rounded-full bg-brand-orange text-white text-[10px] font-bold flex items-center justify-center px-1">
                  {unread}
                </span>
              )}
            </button>
          </div>
        </div>
        <nav className="max-w-6xl mx-auto px-4 flex gap-1 pb-2 overflow-x-auto">
          <NavButton active={tab === 'dashboard'} onClick={() => setTab('dashboard')}>
            Dashboard
          </NavButton>
          {showBoard && (
            <NavButton active={tab === 'board'} onClick={() => setTab('board')}>
              Task board
            </NavButton>
          )}
          {showReports && (
            <NavButton active={tab === 'reports'} onClick={() => setTab('reports')}>
              Reports
            </NavButton>
          )}
          {showAdmin && (
            <NavButton active={tab === 'admin'} onClick={() => setTab('admin')}>
              Admin
            </NavButton>
          )}
        </nav>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto py-4">
        {tab === 'dashboard' && dashboardContent()}
        {tab === 'board' && showBoard && <MaintenanceKanban />}
        {tab === 'reports' && showReports && <ReportsView />}
        {tab === 'admin' && showAdmin && <AdminPanel />}
      </main>

      <footer className="border-t border-slate-200/80 py-4 text-center text-xs text-slate-500 bg-white/50">
        SLA: High 30m · Medium 2h · Low 24h — Theme #ff5d00 / #004791
      </footer>

      <NotificationsPanel open={notifOpen} onClose={() => setNotifOpen(false)} />
    </div>
  )
}

function NavButton({
  children,
  active,
  onClick,
}: {
  children: ReactNode
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition ${
        active
          ? 'bg-brand-blue text-white shadow-md'
          : 'text-slate-600 hover:bg-slate-100'
      }`}
    >
      {children}
    </button>
  )
}
