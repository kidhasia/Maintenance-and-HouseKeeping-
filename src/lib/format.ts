import type { Priority, RoomOperationalStatus, TaskStatus } from '../types'

export function formatRoomStatus(s: RoomOperationalStatus): string {
  const labels: Record<RoomOperationalStatus, string> = {
    dirty: 'Dirty',
    cleaning: 'Cleaning',
    maintenance_required: 'Cleaning + Maintenance',
    inspection: 'Ready for inspection',
    ready: 'Ready',
  }
  return labels[s]
}

export function formatTaskStatus(s: TaskStatus): string {
  const labels: Record<TaskStatus, string> = {
    new: 'New',
    assigned: 'Assigned',
    in_progress: 'In progress',
    waiting: 'Waiting',
    completed: 'Completed',
    verified: 'Verified',
  }
  return labels[s]
}

export function priorityClass(p: Priority): string {
  if (p === 'high') return 'bg-red-100 text-red-800 border-red-200'
  if (p === 'medium') return 'bg-amber-100 text-amber-900 border-amber-200'
  return 'bg-slate-100 text-slate-700 border-slate-200'
}

export function formatSlaRemaining(iso: string): string {
  const m = Math.round((new Date(iso).getTime() - Date.now()) / 60000)
  if (m < 0) return `${Math.abs(m)}m overdue`
  if (m < 60) return `${m}m left`
  return `${Math.floor(m / 60)}h ${m % 60}m left`
}
