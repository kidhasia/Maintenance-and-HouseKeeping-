import { useEffect, useState } from 'react'
import { Navbar } from './components/Navbar'
import { Sidebar, type AppRoute } from './components/Sidebar'
import { useStore } from './store/useStore'
import { DashboardPage } from './app/dashboard/DashboardPage'
import { RoomsPage } from './app/rooms/RoomsPage'
import { IssuesPage } from './app/issues/IssuesPage'
import { TasksPage } from './app/tasks/TasksPage'
import { VerificationPage } from './app/verification/VerificationPage'
import { PreventivePage } from './app/preventive/PreventivePage'

export default function App() {
  const [route, setRoute] = useState<AppRoute>('dashboard')
  const { darkMode, toggleDarkMode, search, setSearch, toasts, dismissToast } = useStore()

  useEffect(() => {
    const ids = toasts.map((toast) => window.setTimeout(() => dismissToast(toast.id), 2600))
    return () => ids.forEach((id) => window.clearTimeout(id))
  }, [toasts, dismissToast])

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-dvh bg-gradient-to-br from-slate-50 to-orange-50 text-slate-900 transition-colors dark:from-slate-900 dark:to-slate-800 dark:text-slate-100">
        <Navbar search={search} onSearch={setSearch} darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
        <div className="flex flex-col lg:flex-row">
          <Sidebar route={route} onRoute={setRoute} />
          <main className="flex-1">
            {route === 'dashboard' && <DashboardPage />}
            {route === 'rooms' && <RoomsPage />}
            {route === 'issues' && <IssuesPage />}
            {route === 'tasks' && <TasksPage />}
            {route === 'verification' && <VerificationPage />}
            {route === 'preventive' && <PreventivePage />}
          </main>
        </div>
        <div className="fixed bottom-4 right-4 z-50 space-y-2">
          {toasts.slice(0, 3).map((toast) => (
            <div key={toast.id} className="rounded-xl bg-brand-blue px-4 py-2 text-sm text-white shadow-lg">
              {toast.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
