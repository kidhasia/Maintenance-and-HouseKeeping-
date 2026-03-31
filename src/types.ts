export type RoomStatus = 'available' | 'occupied' | 'cleaning' | 'maintenance' | 'out_of_order'
export type IssueStatus = 'new' | 'assigned' | 'in_progress' | 'done' | 'verification'
export type TaskStatus = 'assigned' | 'accepted' | 'in_progress' | 'done' | 'closed'

export interface Room {
  id: string
  number: string
  status: RoomStatus
}

export interface Issue {
  id: string
  roomId: string
  equipment: string
  description: string
  priority: 0 | 1 | 2 | 3
  status: IssueStatus
  issueType: string
  image?: string
  createdAt: string
  comments: string[]
  assignedUserId?: string
}

export interface Task {
  id: string
  issueId: string
  roomId: string
  status: TaskStatus
  technicianId?: string
  startedAt?: number
  elapsedMs: number
  notes?: string
  beforeImage?: string
  afterImage?: string
}

export interface User {
  id: string
  name: string
  role: 'technician' | 'supervisor' | 'housekeeping'
}

export interface PreventiveMaintenance {
  id: string
  equipment: string
  frequency: string
  nextRun: string
  status: 'scheduled' | 'overdue' | 'completed'
}

export interface ActivityItem {
  id: string
  message: string
  at: string
}

export interface ToastMessage {
  id: string
  text: string
}
