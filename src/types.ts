export type Role =
  | 'housekeeper'
  | 'maintenance'
  | 'supervisor'
  | 'front_desk'
  | 'admin'

export type TaskType =
  | 'housekeeping'
  | 'maintenance'
  | 'inspection'
  | 'preventive'

export type TaskStatus =
  | 'new'
  | 'assigned'
  | 'in_progress'
  | 'waiting'
  | 'completed'
  | 'verified'

export type Priority = 'high' | 'medium' | 'low'

export type IssueSkill = 'electrical' | 'plumbing' | 'general' | 'hvac'

export type RoomOperationalStatus =
  | 'dirty'
  | 'cleaning'
  | 'maintenance_required'
  | 'inspection'
  | 'ready'

export type CleaningStatus =
  | 'not_started'
  | 'in_progress'
  | 'done_pending_inspection'

export interface StaffUser {
  id: string
  name: string
  role: Role
  skillIds: IssueSkill[]
  /** Simulated current open task count */
  workload: number
  /** Hour 0–23 when on shift */
  shiftStart: number
  shiftEnd: number
}

export interface Room {
  id: string
  number: string
  floor: number
  operationalStatus: RoomOperationalStatus
  cleaningStatus: CleaningStatus
}

export interface InventoryItem {
  id: string
  name: string
  sku: string
  quantity: number
  lowStockThreshold: number
  unit: string
}

export interface PartsUsed {
  inventoryId: string
  qty: number
}

export interface MaintenanceTask {
  id: string
  name: string
  roomId: string
  taskType: TaskType
  issueType?: IssueSkill
  issueCategory?: string
  assignedToId: string | null
  priority: Priority
  status: TaskStatus
  description: string
  imageDataUrl?: string
  slaDeadline: string
  createdAt: string
  createdById: string
  completedById?: string
  workDone?: string
  partsUsed?: PartsUsed[]
  escalationLevel: number
  /** Preventive template id if generated */
  preventiveSource?: string
}

export interface HousekeepingLog {
  id: string
  roomId: string
  housekeeperId: string
  cleaningStatus: CleaningStatus
  issuesReportedIds: string[]
  updatedAt: string
}

export type NotificationChannel = 'in_app' | 'email' | 'push'

export interface AppNotification {
  id: string
  at: string
  channel: NotificationChannel
  title: string
  body: string
  read: boolean
  userId?: string
  roleTarget?: Role
}

export interface PreventiveSchedule {
  id: string
  label: string
  taskType: TaskType
  issueSkill: IssueSkill
  intervalDays: number
  lastRunAt: string | null
}
