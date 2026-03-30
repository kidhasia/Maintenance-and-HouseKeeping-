import type {
  InventoryItem,
  MaintenanceTask,
  PreventiveSchedule,
  Room,
  StaffUser,
} from '../types'

export const SEED_USERS: StaffUser[] = [
  {
    id: 'u-hk1',
    name: 'Maria Santos',
    role: 'housekeeper',
    skillIds: ['general'],
    workload: 2,
    shiftStart: 7,
    shiftEnd: 15,
  },
  {
    id: 'u-hk2',
    name: 'James Okonkwo',
    role: 'housekeeper',
    skillIds: ['general'],
    workload: 1,
    shiftStart: 8,
    shiftEnd: 16,
  },
  {
    id: 'u-m1',
    name: 'Elena Petrova',
    role: 'maintenance',
    skillIds: ['electrical', 'general'],
    workload: 1,
    shiftStart: 6,
    shiftEnd: 14,
  },
  {
    id: 'u-m2',
    name: 'David Chen',
    role: 'maintenance',
    skillIds: ['plumbing', 'hvac', 'general'],
    workload: 0,
    shiftStart: 14,
    shiftEnd: 22,
  },
  {
    id: 'u-sup',
    name: 'Sarah Mitchell',
    role: 'supervisor',
    skillIds: ['general'],
    workload: 0,
    shiftStart: 8,
    shiftEnd: 18,
  },
  {
    id: 'u-fd',
    name: 'Alex Rivera',
    role: 'front_desk',
    skillIds: ['general'],
    workload: 0,
    shiftStart: 0,
    shiftEnd: 24,
  },
  {
    id: 'u-adm',
    name: 'Ops Admin',
    role: 'admin',
    skillIds: ['electrical', 'plumbing', 'hvac', 'general'],
    workload: 0,
    shiftStart: 0,
    shiftEnd: 24,
  },
]

export const SEED_ROOMS: Room[] = [
  {
    id: 'r-101',
    number: '101',
    floor: 1,
    operationalStatus: 'dirty',
    cleaningStatus: 'not_started',
  },
  {
    id: 'r-102',
    number: '102',
    floor: 1,
    operationalStatus: 'cleaning',
    cleaningStatus: 'in_progress',
  },
  {
    id: 'r-201',
    number: '201',
    floor: 2,
    operationalStatus: 'maintenance_required',
    cleaningStatus: 'in_progress',
  },
  {
    id: 'r-202',
    number: '202',
    floor: 2,
    operationalStatus: 'inspection',
    cleaningStatus: 'done_pending_inspection',
  },
  {
    id: 'r-301',
    number: '301',
    floor: 3,
    operationalStatus: 'ready',
    cleaningStatus: 'done_pending_inspection',
  },
]

export const SEED_INVENTORY: InventoryItem[] = [
  {
    id: 'inv-bulb',
    name: 'LED Bulb 9W',
    sku: 'EL-BULB-9W',
    quantity: 24,
    lowStockThreshold: 5,
    unit: 'pcs',
  },
  {
    id: 'inv-pipe',
    name: 'PVC Pipe Coupling',
    sku: 'PL-PVC-CP',
    quantity: 12,
    lowStockThreshold: 4,
    unit: 'pcs',
  },
  {
    id: 'inv-filter',
    name: 'AC Filter Standard',
    sku: 'HV-FLT-STD',
    quantity: 8,
    lowStockThreshold: 3,
    unit: 'pcs',
  },
]

export const SEED_PREVENTIVE: PreventiveSchedule[] = [
  {
    id: 'pm-ac',
    label: 'Monthly AC servicing',
    taskType: 'preventive',
    issueSkill: 'hvac',
    intervalDays: 30,
    lastRunAt: null,
  },
  {
    id: 'pm-plumb',
    label: 'Weekly plumbing checks',
    taskType: 'preventive',
    issueSkill: 'plumbing',
    intervalDays: 7,
    lastRunAt: null,
  },
]

export function seedTasks(): MaintenanceTask[] {
  const now = new Date()
  const past = new Date(now.getTime() - 45 * 60 * 1000).toISOString()
  return [
    {
      id: 't-seed-1',
      name: 'Replace corridor bulb — 2F',
      roomId: 'r-201',
      taskType: 'maintenance',
      issueType: 'electrical',
      issueCategory: 'Bulb',
      assignedToId: 'u-m1',
      priority: 'medium',
      status: 'in_progress',
      description: 'Reported during cleaning.',
      slaDeadline: new Date(now.getTime() + 60 * 60 * 1000).toISOString(),
      createdAt: past,
      createdById: 'u-hk1',
      escalationLevel: 0,
    },
    {
      id: 't-seed-2',
      name: 'Guest AC not cooling — urgent',
      roomId: 'r-102',
      taskType: 'maintenance',
      issueType: 'hvac',
      issueCategory: 'AC',
      assignedToId: 'u-m2',
      priority: 'high',
      status: 'assigned',
      description: 'Front desk: guest complaint.',
      slaDeadline: new Date(now.getTime() + 20 * 60 * 1000).toISOString(),
      createdAt: new Date(now.getTime() - 20 * 60 * 1000).toISOString(),
      createdById: 'u-fd',
      escalationLevel: 0,
    },
  ]
}
