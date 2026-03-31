import type { ActivityItem, Issue, PreventiveMaintenance, Room, Task, User } from '../types'

const roomStatuses: Room['status'][] = ['available', 'occupied', 'cleaning']

export const mockUsers: User[] = [
  { id: 'u-1', name: 'John Silva', role: 'technician' },
  { id: 'u-2', name: 'Nimal Perera', role: 'technician' },
  { id: 'u-3', name: 'Kavindu Raj', role: 'technician' },
  { id: 'u-4', name: 'Maya Fernando', role: 'supervisor' },
  { id: 'u-5', name: 'Lina Joseph', role: 'housekeeping' },
]

export const mockRooms: Room[] = Array.from({ length: 30 }, (_, i) => ({
  id: `room-${i + 101}`,
  number: `${i + 101}`,
  status: roomStatuses[i % roomStatuses.length],
}))

const now = Date.now()

export const mockIssues: Issue[] = [
  {
    id: 'iss-1',
    roomId: 'room-203',
    equipment: 'AC',
    description: 'AC not cooling after 10 minutes',
    priority: 3,
    status: 'in_progress',
    issueType: 'AC broken',
    createdAt: new Date(now - 3_600_000).toISOString(),
    comments: ['Guest complained twice'],
    assignedUserId: 'u-1',
  },
  {
    id: 'iss-2',
    roomId: 'room-109',
    equipment: 'Light',
    description: 'Bathroom light flickering',
    priority: 1,
    status: 'assigned',
    issueType: 'Light not working',
    createdAt: new Date(now - 2_100_000).toISOString(),
    comments: [],
    assignedUserId: 'u-2',
  },
  {
    id: 'iss-3',
    roomId: 'room-117',
    equipment: 'Plumbing',
    description: 'Leak under sink',
    priority: 2,
    status: 'new',
    issueType: 'Plumbing leak',
    createdAt: new Date(now - 1_400_000).toISOString(),
    comments: [],
  },
]

export const mockTasks: Task[] = [
  {
    id: 'task-101',
    issueId: 'iss-1',
    roomId: 'room-203',
    status: 'in_progress',
    technicianId: 'u-1',
    startedAt: now - 900_000,
    elapsedMs: 900_000,
    notes: 'Checking compressor',
    beforeImage: 'before-ac.jpg',
    afterImage: 'after-ac.jpg',
  },
  {
    id: 'task-102',
    issueId: 'iss-2',
    roomId: 'room-109',
    status: 'assigned',
    technicianId: 'u-2',
    elapsedMs: 0,
    notes: 'Waiting for access',
  },
]

export const mockPreventive: PreventiveMaintenance[] = [
  { id: 'pm-1', equipment: 'Central AC Unit', frequency: 'Monthly', nextRun: '2026-04-07', status: 'scheduled' },
  { id: 'pm-2', equipment: 'Water Pump', frequency: 'Weekly', nextRun: '2026-04-01', status: 'overdue' },
  { id: 'pm-3', equipment: 'Emergency Lights', frequency: 'Quarterly', nextRun: '2026-05-15', status: 'scheduled' },
]

export const mockActivity: ActivityItem[] = [
  { id: 'act-1', message: 'Room 203 - AC reported', at: new Date(now - 55 * 60_000).toISOString() },
  { id: 'act-2', message: 'Task #102 assigned to Nimal', at: new Date(now - 35 * 60_000).toISOString() },
  { id: 'act-3', message: 'Task #098 completed', at: new Date(now - 12 * 60_000).toISOString() },
]
