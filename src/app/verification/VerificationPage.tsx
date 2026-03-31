import { useStore } from '../../store/useStore'
import { StatusBadge } from '../../components/StatusBadge'

export function VerificationPage() {
  const { tasks, issues, rooms, approveTask, rejectTask } = useStore()
  const waiting = tasks.filter((task) => task.status === 'done')

  return (
    <div className="space-y-3 p-4">
      {waiting.length === 0 && <p className="text-sm text-slate-500">No tasks waiting for verification.</p>}
      {waiting.map((task) => {
        const issue = issues.find((i) => i.id === task.issueId)
        const room = rooms.find((r) => r.id === task.roomId)
        return (
          <div key={task.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
            <div className="mb-2 flex items-center justify-between">
              <p className="font-semibold text-brand-blue">Room {room?.number} - {issue?.issueType}</p>
              <StatusBadge status="verification" />
            </div>
            <p className="text-sm text-slate-600">Technician notes: {task.notes || 'Repaired and tested'}</p>
            <p className="mt-1 text-xs text-slate-500">Before/After images: {task.beforeImage || 'before.jpg'} / {task.afterImage || 'after.jpg'}</p>
            <div className="mt-3 flex gap-2">
              <button type="button" className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white" onClick={() => approveTask(task.id)}>
                Approve
              </button>
              <button type="button" className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white" onClick={() => rejectTask(task.id)}>
                Reject
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}
