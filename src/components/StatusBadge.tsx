import type { IssueStatus, RoomStatus, TaskStatus } from '../types'

type BadgeStatus = IssueStatus | TaskStatus | RoomStatus

const colorMap: Record<BadgeStatus, string> = {
  new: 'bg-slate-100 text-slate-700',
  assigned: 'bg-blue-100 text-blue-700',
  accepted: 'bg-indigo-100 text-indigo-700',
  in_progress: 'bg-amber-100 text-amber-700',
  done: 'bg-emerald-100 text-emerald-700',
  verification: 'bg-purple-100 text-purple-700',
  closed: 'bg-emerald-100 text-emerald-700',
  available: 'bg-emerald-100 text-emerald-700',
  occupied: 'bg-blue-100 text-blue-700',
  cleaning: 'bg-yellow-100 text-yellow-700',
  maintenance: 'bg-orange-100 text-orange-700',
  out_of_order: 'bg-red-100 text-red-700',
}

export function StatusBadge({ status }: { status: BadgeStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${colorMap[status]}`}>
      {status.replace(/_/g, ' ')}
    </span>
  )
}
