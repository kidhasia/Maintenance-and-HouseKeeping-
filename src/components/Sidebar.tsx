import { LayoutDashboard, Bed, AlertTriangle, ClipboardList, ShieldCheck, CalendarClock } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type AppRoute = 'dashboard' | 'rooms' | 'issues' | 'tasks' | 'verification' | 'preventive'

const items: { id: AppRoute; label: string; icon: LucideIcon }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'rooms', label: 'Rooms', icon: Bed },
  { id: 'issues', label: 'Issues', icon: AlertTriangle },
  { id: 'tasks', label: 'Tasks', icon: ClipboardList },
  { id: 'verification', label: 'Verification', icon: ShieldCheck },
  { id: 'preventive', label: 'Preventive', icon: CalendarClock },
]

export function Sidebar({ route, onRoute }: { route: AppRoute; onRoute: (r: AppRoute) => void }) {
  return (
    <aside className="w-full border-b border-slate-200 bg-white p-3 lg:w-64 lg:border-b-0 lg:border-r">
      <nav className="flex gap-2 overflow-x-auto lg:flex-col">
        {items.map((item) => {
          const Icon = item.icon
          const active = route === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onRoute(item.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium ${
                active ? 'bg-brand-blue text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Icon size={16} />
              {item.label}
            </button>
          )
        })}
      </nav>
    </aside>
  )
}
