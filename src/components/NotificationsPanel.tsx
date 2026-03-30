import { useApp } from '../context/AppStore'
import type { Role } from '../types'

function roleSeesNote(role: Role | undefined, n: { userId?: string; roleTarget?: Role }, userId: string): boolean {
  if (n.userId && n.userId === userId) return true
  if (n.roleTarget && role === n.roleTarget) return true
  if (!n.userId && !n.roleTarget) return true
  if (role === 'admin') return true
  return false
}

export function NotificationsPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, dispatch, currentUser } = useApp()
  if (!open) return null

  const visible = state.notifications.filter((n) =>
    roleSeesNote(currentUser?.role, n, state.currentUserId)
  )

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end p-4 pt-20">
      <button type="button" className="absolute inset-0 bg-brand-blue/20 backdrop-blur-sm" aria-label="Close" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md max-h-[min(80vh,520px)] overflow-hidden rounded-2xl border border-white/80 bg-white shadow-card">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 bg-gradient-to-r from-brand-blue to-[#0063b8] text-white">
          <h2 className="text-sm font-semibold tracking-wide">In-app notifications</h2>
          <button type="button" className="text-white/90 hover:text-white text-sm" onClick={onClose}>
            Close
          </button>
        </div>
        <ul className="overflow-y-auto max-h-[calc(min(80vh,520px)-52px)] divide-y divide-slate-100">
          {visible.length === 0 && (
            <li className="px-4 py-8 text-center text-slate-500 text-sm">No notifications</li>
          )}
          {visible.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition ${n.read ? 'opacity-70' : 'bg-orange-50/50'}`}
                onClick={() => {
                  if (!n.read) dispatch({ type: 'READ_NOTIFICATION', id: n.id })
                }}
              >
                <p className="font-medium text-brand-blue text-sm">{n.title}</p>
                <p className="text-slate-600 text-sm mt-0.5">{n.body}</p>
                <p className="text-xs text-slate-400 mt-1">{new Date(n.at).toLocaleString()}</p>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
