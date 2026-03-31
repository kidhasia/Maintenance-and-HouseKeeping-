import { create } from 'zustand'
import { mockActivity, mockIssues, mockPreventive, mockRooms, mockTasks, mockUsers } from '../data/mockData'
import type { ActivityItem, Issue, IssueStatus, PreventiveMaintenance, Room, Task, TaskStatus, ToastMessage, User } from '../types'

interface AppStore {
  rooms: Room[]
  issues: Issue[]
  tasks: Task[]
  users: User[]
  preventive: PreventiveMaintenance[]
  activity: ActivityItem[]
  toasts: ToastMessage[]
  darkMode: boolean
  search: string
  setSearch: (value: string) => void
  toggleDarkMode: () => void
  addIssue: (payload: Omit<Issue, 'id' | 'createdAt' | 'status' | 'comments'>) => void
  assignIssue: (issueId: string, userId: string) => void
  updateIssueStatus: (issueId: string, status: IssueStatus) => void
  addIssueComment: (issueId: string, comment: string) => void
  updateTaskStatus: (taskId: string, status: TaskStatus) => void
  approveTask: (taskId: string) => void
  rejectTask: (taskId: string) => void
  runMaintenanceNow: (id: string) => void
  dismissToast: (id: string) => void
}

const uid = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`

const pushActivity = (activity: ActivityItem[], message: string): ActivityItem[] => [
  { id: uid('act'), message, at: new Date().toISOString() },
  ...activity,
]

const pushToast = (toasts: ToastMessage[], text: string): ToastMessage[] => [{ id: uid('toast'), text }, ...toasts]

export const useStore = create<AppStore>((set) => ({
  rooms: mockRooms,
  issues: mockIssues,
  tasks: mockTasks,
  users: mockUsers,
  preventive: mockPreventive,
  activity: mockActivity,
  toasts: [],
  darkMode: false,
  search: '',
  setSearch: (value) => set({ search: value }),
  toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),

  addIssue: (payload) =>
    set((state) => {
      const issueId = uid('iss')
      const taskId = uid('task')
      const issue: Issue = {
        ...payload,
        id: issueId,
        status: 'new',
        createdAt: new Date().toISOString(),
        comments: [],
      }

      const task: Task = {
        id: taskId,
        issueId,
        roomId: payload.roomId,
        status: 'assigned',
        elapsedMs: 0,
      }

      const rooms: Room[] = state.rooms.map((room) =>
        room.id === payload.roomId
          ? { ...room, status: payload.priority === 3 ? 'out_of_order' : 'maintenance' }
          : room
      )

      const message = `Room ${payload.roomId.replace('room-', '')} issue reported`
      return {
        issues: [issue, ...state.issues],
        tasks: [task, ...state.tasks],
        rooms,
        activity: pushActivity(state.activity, message),
        toasts: pushToast(
          state.toasts,
          payload.priority === 3
            ? `Room ${payload.roomId.replace('room-', '')} marked out of order`
            : 'Issue submitted and task created'
        ),
      }
    }),

  assignIssue: (issueId, userId) =>
    set((state) => {
      const name = state.users.find((u) => u.id === userId)?.name ?? 'Technician'
      return {
        issues: state.issues.map((issue) =>
          issue.id === issueId ? { ...issue, assignedUserId: userId, status: 'assigned' } : issue
        ),
        tasks: state.tasks.map((task) =>
          task.issueId === issueId ? { ...task, technicianId: userId, status: 'assigned' } : task
        ),
        toasts: pushToast(state.toasts, `Task assigned to ${name}`),
      }
    }),

  updateIssueStatus: (issueId, status) =>
    set((state) => ({
      issues: state.issues.map((issue) => (issue.id === issueId ? { ...issue, status } : issue)),
    })),

  addIssueComment: (issueId, comment) =>
    set((state) => ({
      issues: state.issues.map((issue) =>
        issue.id === issueId ? { ...issue, comments: [...issue.comments, comment] } : issue
      ),
    })),

  updateTaskStatus: (taskId, status) =>
    set((state) => {
      const task = state.tasks.find((item) => item.id === taskId)
      if (!task) return state
      const startedAt = status === 'in_progress' && !task.startedAt ? Date.now() : task.startedAt

      const issueStatus: Record<TaskStatus, IssueStatus> = {
        assigned: 'assigned',
        accepted: 'assigned',
        in_progress: 'in_progress',
        done: 'verification',
        closed: 'done',
      }

      return {
        tasks: state.tasks.map((item) =>
          item.id === taskId
            ? {
                ...item,
                status,
                startedAt,
              }
            : item
        ),
        issues: state.issues.map((issue) =>
          issue.id === task.issueId ? { ...issue, status: issueStatus[status] } : issue
        ),
        activity: pushActivity(state.activity, `Task #${taskId.replace('task-', '')} moved to ${status}`),
      }
    }),

  approveTask: (taskId) =>
    set((state) => {
      const task = state.tasks.find((item) => item.id === taskId)
      if (!task) return state
      return {
        tasks: state.tasks.map((item) => (item.id === taskId ? { ...item, status: 'closed' } : item)),
        issues: state.issues.map((issue) => (issue.id === task.issueId ? { ...issue, status: 'done' } : issue)),
        rooms: state.rooms.map((room) =>
          room.id === task.roomId ? { ...room, status: 'available' } : room
        ),
        toasts: pushToast(state.toasts, `Task ${taskId} approved and room available`),
      }
    }),

  rejectTask: (taskId) =>
    set((state) => {
      const task = state.tasks.find((item) => item.id === taskId)
      if (!task) return state
      return {
        tasks: state.tasks.map((item) => (item.id === taskId ? { ...item, status: 'in_progress' } : item)),
        issues: state.issues.map((issue) =>
          issue.id === task.issueId ? { ...issue, status: 'in_progress' } : issue
        ),
        toasts: pushToast(state.toasts, `Task ${taskId} rejected and sent back`),
      }
    }),

  runMaintenanceNow: (id) =>
    set((state) => {
      const pm = state.preventive.find((item) => item.id === id)
      if (!pm) return state
      const room = state.rooms[Math.floor(Math.random() * state.rooms.length)]
      const issueId = uid('iss')
      const taskId = uid('task')

      const issue: Issue = {
        id: issueId,
        roomId: room.id,
        equipment: pm.equipment,
        description: `Generated from preventive maintenance: ${pm.equipment}`,
        priority: 1,
        status: 'new',
        issueType: 'Preventive',
        createdAt: new Date().toISOString(),
        comments: ['Auto-generated by preventive schedule'],
      }

      const task: Task = {
        id: taskId,
        issueId,
        roomId: room.id,
        status: 'assigned',
        elapsedMs: 0,
      }

      return {
        preventive: state.preventive.map((item) =>
          item.id === id ? { ...item, nextRun: new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 10) } : item
        ),
        issues: [issue, ...state.issues],
        tasks: [task, ...state.tasks],
        rooms: state.rooms.map((item) => (item.id === room.id ? { ...item, status: 'maintenance' } : item)),
        activity: pushActivity(state.activity, `${pm.equipment} preventive run generated task`),
        toasts: pushToast(state.toasts, `${pm.equipment} maintenance task created`),
      }
    }),

  dismissToast: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}))

setInterval(() => {
  const { tasks, updateTaskStatus } = useStore.getState()
  const inProgress = tasks.filter((task) => task.status === 'in_progress')
  if (!inProgress.length) return
  inProgress.forEach((task) => {
    useStore.setState((state) => ({
      tasks: state.tasks.map((item) =>
        item.id === task.id ? { ...item, elapsedMs: item.elapsedMs + 1_000 } : item
      ),
    }))
  })
  if (Math.random() > 0.9 && inProgress[0]) updateTaskStatus(inProgress[0].id, 'done')
}, 1_000)
