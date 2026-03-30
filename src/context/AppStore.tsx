import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react'
import { assignMaintenanceStaff, skillForIssue } from '../lib/assignment'
import { computeSlaDeadline, isSlaBreached } from '../lib/sla'
import {
  SEED_INVENTORY,
  SEED_PREVENTIVE,
  SEED_ROOMS,
  SEED_USERS,
  seedTasks,
} from '../data/seed'
import type {
  AppNotification,
  HousekeepingLog,
  InventoryItem,
  IssueSkill,
  MaintenanceTask,
  PartsUsed,
  PreventiveSchedule,
  Priority,
  Room,
  StaffUser,
  TaskStatus,
  TaskType,
} from '../types'

const STORAGE_KEY = 'hotel-ops-hk-v1'

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`
}

interface AppState {
  currentUserId: string
  users: StaffUser[]
  rooms: Room[]
  tasks: MaintenanceTask[]
  inventory: InventoryItem[]
  housekeepingLogs: HousekeepingLog[]
  preventive: PreventiveSchedule[]
  notifications: AppNotification[]
}

type Action =
  | { type: 'HYDRATE'; payload: Partial<AppState> }
  | { type: 'SET_USER'; userId: string }
  | { type: 'START_CLEANING'; roomId: string }
  | {
      type: 'REPORT_ISSUE'
      roomId: string
      issueType: IssueSkill
      category: string
      priority: Priority
      description: string
      imageDataUrl?: string
    }
  | { type: 'MARK_CLEANING_DONE'; roomId: string }
  | { type: 'UPDATE_TASK'; taskId: string; status: TaskStatus; userId?: string }
  | {
      type: 'COMPLETE_TASK'
      taskId: string
      workDone: string
      partsUsed: PartsUsed[]
      completedById: string
    }
  | { type: 'SUPERVISOR_APPROVE'; roomId: string; taskId: string }
  | { type: 'SUPERVISOR_REJECT'; taskId: string; note: string }
  | {
      type: 'FRONT_DESK_TASK'
      roomId: string
      description: string
      issueSkill: IssueSkill
      priority: Priority
    }
  | { type: 'TRIGGER_PREVENTIVE'; scheduleId: string }
  | { type: 'READ_NOTIFICATION'; id: string }
  | { type: 'TICK_SLA' }
  | { type: 'ADMIN_ASSIGN'; taskId: string; assigneeId: string }

function loadState(): AppState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as AppState
  } catch {
    return null
  }
}

function initialState(): AppState {
  const saved = loadState()
  if (saved?.tasks?.length) {
    return {
      ...saved,
      users: saved.users?.length ? saved.users : SEED_USERS,
    }
  }
  return {
    currentUserId: 'u-hk1',
    users: SEED_USERS,
    rooms: SEED_ROOMS,
    tasks: seedTasks(),
    inventory: SEED_INVENTORY,
    housekeepingLogs: [],
    preventive: SEED_PREVENTIVE,
    notifications: [
      {
        id: 'n-welcome',
        at: new Date().toISOString(),
        channel: 'in_app',
        title: 'Welcome to Hotel Ops',
        body: 'Switch role from the header to explore housekeeper, maintenance, supervisor, and front desk.',
        read: false,
      },
    ],
  }
}

function prependNotes(
  notifications: AppNotification[],
  items: Omit<AppNotification, 'id' | 'read'>[]
): AppNotification[] {
  let next = notifications
  for (let i = items.length - 1; i >= 0; i--) {
    const note: AppNotification = {
      ...items[i],
      id: uid('n'),
      read: false,
    }
    next = [note, ...next]
  }
  return next
}

function reducer(state: AppState, action: Action): AppState {
  const hour = new Date().getHours()

  switch (action.type) {
    case 'HYDRATE':
      return { ...state, ...action.payload }

    case 'SET_USER':
      return { ...state, currentUserId: action.userId }

    case 'START_CLEANING': {
      const rooms = state.rooms.map((r) =>
        r.id === action.roomId
          ? {
              ...r,
              operationalStatus: 'cleaning' as const,
              cleaningStatus: 'in_progress' as const,
            }
          : r
      )
      const hkLog: HousekeepingLog = {
        id: uid('hkl'),
        roomId: action.roomId,
        housekeeperId: state.currentUserId,
        cleaningStatus: 'in_progress',
        issuesReportedIds: [],
        updatedAt: new Date().toISOString(),
      }
      return {
        ...state,
        rooms,
        housekeepingLogs: [...state.housekeepingLogs.filter((l) => l.roomId !== action.roomId), hkLog],
      }
    }

    case 'REPORT_ISSUE': {
      const skill = skillForIssue(action.category, action.issueType)
      const assignee = assignMaintenanceStaff(state.users, skill, hour)
      const task: MaintenanceTask = {
        id: uid('task'),
        name: `${action.category} — Room issue`,
        roomId: action.roomId,
        taskType: 'maintenance',
        issueType: skill,
        issueCategory: action.category,
        assignedToId: assignee?.id ?? null,
        priority: action.priority,
        status: assignee ? 'assigned' : 'new',
        description: action.description,
        imageDataUrl: action.imageDataUrl,
        slaDeadline: computeSlaDeadline(action.priority),
        createdAt: new Date().toISOString(),
        createdById: state.currentUserId,
        escalationLevel: 0,
      }
      const rooms = state.rooms.map((r) =>
        r.id === action.roomId
          ? {
              ...r,
              operationalStatus: 'maintenance_required' as const,
              cleaningStatus: r.cleaningStatus,
            }
          : r
      )
      const users = assignee
        ? state.users.map((u) =>
            u.id === assignee.id ? { ...u, workload: u.workload + 1 } : u
          )
        : state.users
      const notes: Omit<AppNotification, 'id' | 'read'>[] = []
      if (assignee) {
        notes.push({
          at: new Date().toISOString(),
          channel: 'in_app',
          title: 'New maintenance task assigned',
          body: task.name,
          userId: assignee.id,
        })
      }
      notes.push({
        at: new Date().toISOString(),
        channel: 'in_app',
        title: 'Maintenance task created',
        body: `${task.name} — SLA ${action.priority}`,
        roleTarget: 'supervisor',
      })
      return {
        ...state,
        users,
        tasks: [...state.tasks, task],
        rooms,
        notifications: prependNotes(state.notifications, notes),
      }
    }

    case 'MARK_CLEANING_DONE': {
      const rooms = state.rooms.map((r) =>
        r.id === action.roomId
          ? {
              ...r,
              cleaningStatus: 'done_pending_inspection' as const,
              operationalStatus:
                r.operationalStatus === 'maintenance_required'
                  ? r.operationalStatus
                  : ('inspection' as const),
            }
          : r
      )
      const housekeepingLogs = state.housekeepingLogs.map((l) =>
        l.roomId === action.roomId
          ? { ...l, cleaningStatus: 'done_pending_inspection' as const, updatedAt: new Date().toISOString() }
          : l
      )
      return { ...state, rooms, housekeepingLogs }
    }

    case 'UPDATE_TASK': {
      const tasks = state.tasks.map((t) => {
        if (t.id !== action.taskId) return t
        let assignedToId = t.assignedToId
        if (action.userId && (action.status === 'assigned' || action.status === 'in_progress')) {
          assignedToId = action.userId
        }
        return { ...t, status: action.status, assignedToId }
      })
      return { ...state, tasks }
    }

    case 'COMPLETE_TASK': {
      const task = state.tasks.find((t) => t.id === action.taskId)
      if (!task) return state
      let inventory = [...state.inventory]
      for (const p of action.partsUsed) {
        inventory = inventory.map((i) =>
          i.id === p.inventoryId ? { ...i, quantity: Math.max(0, i.quantity - p.qty) } : i
        )
      }
      const tasks = state.tasks.map((t) =>
        t.id === action.taskId
          ? {
              ...t,
              status: 'completed' as const,
              workDone: action.workDone,
              partsUsed: action.partsUsed,
              completedById: action.completedById,
            }
          : t
      )
      const rooms = state.rooms.map((r) =>
        r.id === task.roomId
          ? {
              ...r,
              operationalStatus: 'inspection' as const,
            }
          : r
      )
      const users = state.users.map((u) =>
        u.id === action.completedById ? { ...u, workload: Math.max(0, u.workload - 1) } : u
      )
      const notes: Omit<AppNotification, 'id' | 'read'>[] = [
        {
          at: new Date().toISOString(),
          channel: 'in_app',
          title: 'Task completed — inspection needed',
          body: task.name,
          roleTarget: 'supervisor',
        },
      ]
      for (const inv of inventory) {
        const prev = state.inventory.find((i) => i.id === inv.id)
        if (prev && inv.quantity <= inv.lowStockThreshold && prev.quantity > inv.lowStockThreshold) {
          notes.push({
            at: new Date().toISOString(),
            channel: 'in_app',
            title: 'Low stock alert',
            body: `${inv.name} is at or below threshold.`,
            roleTarget: 'admin',
          })
        }
      }
      return {
        ...state,
        tasks,
        rooms,
        inventory,
        users,
        notifications: prependNotes(state.notifications, notes),
      }
    }

    case 'SUPERVISOR_APPROVE': {
      const rooms = state.rooms.map((r) =>
        r.id === action.roomId
          ? {
              ...r,
              operationalStatus: 'ready' as const,
            }
          : r
      )
      const tasks = state.tasks.map((t) =>
        t.id === action.taskId ? { ...t, status: 'verified' as const } : t
      )
      return { ...state, rooms, tasks }
    }

    case 'SUPERVISOR_REJECT': {
      const tasks = state.tasks.map((t) =>
        t.id === action.taskId
          ? {
              ...t,
              status: 'in_progress' as const,
              description: `${t.description}\n\n[Rejected] ${action.note}`,
            }
          : t
      )
      const task = state.tasks.find((t) => t.id === action.taskId)
      const rooms = task
        ? state.rooms.map((r) =>
            r.id === task.roomId
              ? { ...r, operationalStatus: 'maintenance_required' as const }
              : r
          )
        : state.rooms
      return { ...state, tasks, rooms }
    }

    case 'FRONT_DESK_TASK': {
      const assignee = assignMaintenanceStaff(state.users, action.issueSkill, hour)
      const task: MaintenanceTask = {
        id: uid('task'),
        name: `Guest complaint — ${action.issueSkill}`,
        roomId: action.roomId,
        taskType: 'maintenance',
        issueType: action.issueSkill,
        assignedToId: assignee?.id ?? null,
        priority: action.priority,
        status: assignee ? 'assigned' : 'new',
        description: action.description,
        slaDeadline: computeSlaDeadline(action.priority),
        createdAt: new Date().toISOString(),
        createdById: state.currentUserId,
        escalationLevel: 0,
      }
      const rooms = state.rooms.map((r) =>
        r.id === action.roomId ? { ...r, operationalStatus: 'maintenance_required' as const } : r
      )
      const users = assignee
        ? state.users.map((u) =>
            u.id === assignee.id ? { ...u, workload: u.workload + 1 } : u
          )
        : state.users
      const notes: Omit<AppNotification, 'id' | 'read'>[] = []
      if (assignee) {
        notes.push({
          at: new Date().toISOString(),
          channel: 'in_app',
          title: action.priority === 'high' ? 'HIGH priority guest issue' : 'Guest-reported maintenance',
          body: task.description,
          userId: assignee.id,
        })
      }
      return {
        ...state,
        users,
        tasks: [...state.tasks, task],
        rooms,
        notifications: notes.length ? prependNotes(state.notifications, notes) : state.notifications,
      }
    }

    case 'TRIGGER_PREVENTIVE': {
      const sched = state.preventive.find((p) => p.id === action.scheduleId)
      if (!sched) return state
      const assignee = assignMaintenanceStaff(state.users, sched.issueSkill, hour)
      const room = state.rooms[0]
      const task: MaintenanceTask = {
        id: uid('task'),
        name: sched.label,
        roomId: room.id,
        taskType: 'preventive' as TaskType,
        issueType: sched.issueSkill,
        assignedToId: assignee?.id ?? null,
        priority: 'low',
        status: assignee ? 'assigned' : 'new',
        description: `Scheduled preventive: ${sched.label}`,
        slaDeadline: computeSlaDeadline('low'),
        createdAt: new Date().toISOString(),
        createdById: 'u-adm',
        preventiveSource: sched.id,
        escalationLevel: 0,
      }
      const preventive = state.preventive.map((p) =>
        p.id === action.scheduleId ? { ...p, lastRunAt: new Date().toISOString() } : p
      )
      const users = assignee
        ? state.users.map((u) =>
            u.id === assignee.id ? { ...u, workload: u.workload + 1 } : u
          )
        : state.users
      const notes: Omit<AppNotification, 'id' | 'read'>[] = assignee
        ? [
            {
              at: new Date().toISOString(),
              channel: 'in_app',
              title: 'Preventive task assigned',
              body: task.name,
              userId: assignee.id,
            },
          ]
        : []
      return {
        ...state,
        users,
        tasks: [...state.tasks, task],
        preventive,
        notifications: notes.length ? prependNotes(state.notifications, notes) : state.notifications,
      }
    }

    case 'READ_NOTIFICATION': {
      const notifications = state.notifications.map((n) =>
        n.id === action.id ? { ...n, read: true } : n
      )
      return { ...state, notifications }
    }

    case 'TICK_SLA': {
      const slaNotes: Omit<AppNotification, 'id' | 'read'>[] = []
      let anyUpdate = false
      const tasks = state.tasks.map((t) => {
        if (t.status === 'completed' || t.status === 'verified') return t
        if (!isSlaBreached(t.slaDeadline)) return t
        let escalationLevel = t.escalationLevel
        if (escalationLevel === 0) {
          escalationLevel = 1
          anyUpdate = true
          slaNotes.push({
            at: new Date().toISOString(),
            channel: 'in_app',
            title: 'SLA breach — escalated to supervisor',
            body: t.name,
            roleTarget: 'supervisor',
          })
        } else if (escalationLevel === 1) {
          escalationLevel = 2
          anyUpdate = true
          slaNotes.push({
            at: new Date().toISOString(),
            channel: 'in_app',
            title: 'SLA breach — escalated to manager',
            body: t.name,
            roleTarget: 'admin',
          })
        }
        if (escalationLevel === t.escalationLevel) return t
        return { ...t, escalationLevel }
      })
      if (!anyUpdate) return state
      return {
        ...state,
        tasks,
        notifications: slaNotes.length ? prependNotes(state.notifications, slaNotes) : state.notifications,
      }
    }

    case 'ADMIN_ASSIGN': {
      const tasks = state.tasks.map((t) =>
        t.id === action.taskId
          ? { ...t, assignedToId: action.assigneeId, status: 'assigned' as const }
          : t
      )
      return { ...state, tasks }
    }

    default:
      return state
  }
}

interface AppContextValue {
  state: AppState
  dispatch: React.Dispatch<Action>
  currentUser: StaffUser | undefined
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)

  useEffect(() => {
    const subset = {
      currentUserId: state.currentUserId,
      users: state.users,
      rooms: state.rooms,
      tasks: state.tasks,
      inventory: state.inventory,
      housekeepingLogs: state.housekeepingLogs,
      preventive: state.preventive,
      notifications: state.notifications,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(subset))
  }, [state])

  useEffect(() => {
    const id = window.setInterval(() => dispatch({ type: 'TICK_SLA' }), 60_000)
    dispatch({ type: 'TICK_SLA' })
    return () => window.clearInterval(id)
  }, [])

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId),
    [state.users, state.currentUserId]
  )

  const value = useMemo(() => ({ state, dispatch, currentUser }), [state, currentUser])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp outside AppProvider')
  return ctx
}

export type AppDispatch = React.Dispatch<Action>

/** API-shaped helpers for integration documentation */
export const apiShapes = {
  createTask: 'POST /api/maintenance/tasks',
  updateStatus: 'PATCH /api/maintenance/tasks/:id/status',
  assign: 'PATCH /api/maintenance/tasks/:id/assign',
  fetchByUser: 'GET /api/maintenance/tasks?assigned_to=:userId',
}
