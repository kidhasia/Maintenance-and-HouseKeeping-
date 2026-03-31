import { Timer, CheckCircle2 } from 'lucide-react'
import type { Task } from '../types'
import { StatusBadge } from './StatusBadge'

const toClock = (ms: number) => {
  const sec = Math.floor(ms / 1000)
  const min = Math.floor(sec / 60)
  const remain = sec % 60
  return `${min.toString().padStart(2, '0')}:${remain.toString().padStart(2, '0')}`
}

export function TaskCard({
  task,
  roomNumber,
  issueLabel,
  onChange,
}: {
  task: Task
  roomNumber: string
  issueLabel: string
  onChange: (next: Task['status']) => void
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-semibold text-brand-blue">Task {task.id}</p>
          <p className="text-sm text-slate-600">Room {roomNumber} - {issueLabel}</p>
        </div>
        <StatusBadge status={task.status} />
      </div>
      <p className="mt-2 flex items-center gap-2 text-xs text-slate-600">
        <Timer size={14} />
        Timer: {toClock(task.elapsedMs)}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {task.status === 'assigned' && (
          <button type="button" className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white" onClick={() => onChange('accepted')}>
            Accept
          </button>
        )}
        {task.status === 'accepted' && (
          <button type="button" className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white" onClick={() => onChange('in_progress')}>
            Start
          </button>
        )}
        {task.status === 'in_progress' && (
          <button type="button" className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white" onClick={() => onChange('done')}>
            <span className="inline-flex items-center gap-1"><CheckCircle2 size={14} />Complete</span>
          </button>
        )}
      </div>
    </div>
  )
}
