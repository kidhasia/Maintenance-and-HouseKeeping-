import { useMemo, useState } from 'react'
import { IssueCard } from '../../components/IssueCard'
import { StatusBadge } from '../../components/StatusBadge'
import { useStore } from '../../store/useStore'
import type { IssueStatus } from '../../types'

const columns: IssueStatus[] = ['new', 'assigned', 'in_progress', 'done', 'verification']

export function IssuesPage() {
  const { issues, rooms, users, assignIssue, updateIssueStatus, addIssueComment } = useStore()
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null)
  const [comment, setComment] = useState('')
  const issue = useMemo(() => issues.find((i) => i.id === selectedIssueId), [issues, selectedIssueId])

  return (
    <div className="grid gap-4 p-4 lg:grid-cols-5">
      {columns.map((column) => (
        <div key={column} className="rounded-2xl bg-slate-100 p-3">
          <div className="mb-2 flex items-center justify-between">
            <StatusBadge status={column} />
            <span className="text-xs text-slate-500">{issues.filter((i) => i.status === column).length}</span>
          </div>
          <div className="space-y-2">
            {issues
              .filter((i) => i.status === column)
              .map((issue) => (
                <IssueCard
                  key={issue.id}
                  issue={issue}
                  roomNumber={rooms.find((r) => r.id === issue.roomId)?.number ?? '-'}
                  onClick={() => setSelectedIssueId(issue.id)}
                />
              ))}
          </div>
        </div>
      ))}

      {issue && (
        <aside className="fixed right-0 top-0 z-40 h-full w-full max-w-md overflow-y-auto border-l border-slate-200 bg-white p-4 shadow-xl">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-bold text-brand-blue">Issue {issue.id}</h3>
            <button type="button" className="text-sm text-slate-500" onClick={() => setSelectedIssueId(null)}>
              Close
            </button>
          </div>
          <p className="text-sm text-slate-600">{issue.description}</p>
          <div className="mt-4 space-y-2">
            <select
              className="w-full rounded-lg border border-slate-300 p-2 text-sm"
              value={issue.assignedUserId ?? ''}
              onChange={(e) => assignIssue(issue.id, e.target.value)}
            >
              <option value="" disabled>Assign Technician</option>
              {users.filter((u) => u.role === 'technician').map((user) => (
                <option key={user.id} value={user.id}>{user.name}</option>
              ))}
            </select>
            <select
              className="w-full rounded-lg border border-slate-300 p-2 text-sm"
              value={issue.status}
              onChange={(e) => updateIssueStatus(issue.id, e.target.value as IssueStatus)}
            >
              {columns.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
            <textarea
              className="w-full rounded-lg border border-slate-300 p-2 text-sm"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add comment"
            />
            <button
              type="button"
              className="rounded-lg bg-brand-blue px-3 py-2 text-sm font-semibold text-white"
              onClick={() => {
                if (!comment.trim()) return
                addIssueComment(issue.id, comment.trim())
                setComment('')
              }}
            >
              Add Comment
            </button>
          </div>
        </aside>
      )}
    </div>
  )
}
