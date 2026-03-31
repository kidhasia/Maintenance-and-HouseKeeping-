import { Clock3 } from 'lucide-react'
import type { Issue } from '../types'
import { PriorityBadge } from './PriorityBadge'
import { StatusBadge } from './StatusBadge'

export function IssueCard({ issue, roomNumber, onClick }: { issue: Issue; roomNumber: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-xl border border-slate-200 bg-white p-3 text-left hover:border-brand-blue/40"
    >
      <div className="mb-2 flex items-center justify-between">
        <p className="font-semibold text-slate-800">Room {roomNumber}</p>
        <PriorityBadge level={issue.priority} />
      </div>
      <p className="text-sm text-slate-600">{issue.issueType}</p>
      <p className="mt-1 line-clamp-2 text-xs text-slate-500">{issue.description}</p>
      <div className="mt-2 flex items-center justify-between">
        <StatusBadge status={issue.status} />
        <span className="flex items-center gap-1 text-xs text-slate-500">
          <Clock3 size={12} />
          {new Date(issue.createdAt).toLocaleTimeString()}
        </span>
      </div>
    </button>
  )
}
