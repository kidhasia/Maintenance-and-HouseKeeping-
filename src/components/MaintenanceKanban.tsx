import { useMemo, useState } from 'react'
import { useApp } from '../context/AppStore'
import { formatSlaRemaining, formatTaskStatus, priorityClass } from '../lib/format'
import type { MaintenanceTask, Priority, TaskStatus } from '../types'

const COLUMNS: TaskStatus[] = ['new', 'assigned', 'in_progress', 'waiting', 'completed', 'verified']

export function MaintenanceKanban() {
  const { state, dispatch, currentUser } = useApp()
  const [filterPriority, setFilterPriority] = useState<Priority | 'all'>('all')
  const [filterRoom, setFilterRoom] = useState<string>('all')
  const [completeId, setCompleteId] = useState<string | null>(null)
  const [workDone, setWorkDone] = useState('')
  const [partQty, setPartQty] = useState<Record<string, number>>({})

  const tasks = useMemo(() => {
    let t = state.tasks
    if (filterPriority !== 'all') t = t.filter((x) => x.priority === filterPriority)
    if (filterRoom !== 'all') t = t.filter((x) => x.roomId === filterRoom)
    return t
  }, [state.tasks, filterPriority, filterRoom])

  const myTasks = useMemo(() => {
    if (currentUser?.role !== 'maintenance') return tasks
    return tasks.filter((t) => t.assignedToId === currentUser.id || t.status === 'new')
  }, [tasks, currentUser])

  const displayTasks = currentUser?.role === 'maintenance' ? myTasks : tasks

  const roomLabel = (id: string) => state.rooms.find((r) => r.id === id)?.number ?? id

  const move = (task: MaintenanceTask, status: TaskStatus) => {
    if (status === 'completed') {
      setCompleteId(task.id)
      setWorkDone('')
      setPartQty({})
      return
    }
    dispatch({
      type: 'UPDATE_TASK',
      taskId: task.id,
      status,
      userId: currentUser?.id,
    })
  }

  const accept = (task: MaintenanceTask) => {
    dispatch({
      type: 'UPDATE_TASK',
      taskId: task.id,
      status: 'in_progress',
      userId: currentUser?.id,
    })
  }

  const submitComplete = () => {
    if (!completeId || !workDone.trim() || !currentUser) return
    const partsUsed = Object.entries(partQty)
      .filter(([, q]) => q > 0)
      .map(([inventoryId, qty]) => ({ inventoryId, qty }))
    dispatch({
      type: 'COMPLETE_TASK',
      taskId: completeId,
      workDone: workDone.trim(),
      partsUsed,
      completedById: currentUser.id,
    })
    setCompleteId(null)
  }

  return (
    <div className="px-4 pb-10">
      <div className="flex flex-wrap gap-3 items-end justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold text-brand-blue">Task board</h2>
          <p className="text-sm text-slate-600">Kanban-style workflow · Odoo-like columns</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            className="rounded-lg border border-slate-200 px-2 py-1.5 text-sm bg-white"
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value as Priority | 'all')}
          >
            <option value="all">All priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select
            className="rounded-lg border border-slate-200 px-2 py-1.5 text-sm bg-white"
            value={filterRoom}
            onChange={(e) => setFilterRoom(e.target.value)}
          >
            <option value="all">All rooms</option>
            {state.rooms.map((r) => (
              <option key={r.id} value={r.id}>
                Room {r.number}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-2 snap-x">
        {COLUMNS.map((col) => (
          <div
            key={col}
            className="snap-start shrink-0 w-[min(100%,280px)] rounded-2xl bg-white/80 border border-slate-200/80 shadow-sm flex flex-col max-h-[70vh]"
          >
            <div className="px-3 py-2 border-b border-slate-100 rounded-t-2xl bg-slate-50/90">
              <span className="text-xs font-semibold uppercase tracking-wide text-brand-blue">
                {formatTaskStatus(col)}
              </span>
              <span className="text-slate-400 text-xs ml-2">
                {displayTasks.filter((t) => t.status === col).length}
              </span>
            </div>
            <div className="p-2 overflow-y-auto flex-1 space-y-2">
              {displayTasks
                .filter((t) => t.status === col)
                .map((task) => (
                  <article
                    key={task.id}
                    className="rounded-xl border border-slate-100 bg-white p-3 shadow-sm hover:border-brand-orange/30 transition"
                  >
                    <p className="font-semibold text-slate-900 text-sm leading-snug">{task.name}</p>
                    <p className="text-xs text-slate-500 mt-1">Room {roomLabel(task.roomId)}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${priorityClass(task.priority)}`}>
                        {task.priority}
                      </span>
                      {task.issueType && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-brand-blue/10 text-brand-blue">
                          {task.issueType}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-2 line-clamp-2">{task.description}</p>
                    <p className="text-xs mt-1 text-brand-orange font-medium">{formatSlaRemaining(task.slaDeadline)}</p>
                    {task.escalationLevel > 0 && (
                      <p className="text-xs text-red-600 mt-1">Escalation L{task.escalationLevel}</p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-1">
                      {col === 'new' && currentUser?.role === 'maintenance' && (
                        <button
                          type="button"
                          className="text-xs px-2 py-1 rounded-lg bg-brand-blue text-white"
                          onClick={() =>
                            dispatch({
                              type: 'UPDATE_TASK',
                              taskId: task.id,
                              status: 'assigned',
                              userId: currentUser.id,
                            })
                          }
                        >
                          Accept
                        </button>
                      )}
                      {col === 'assigned' && currentUser?.role === 'maintenance' && (
                        <button
                          type="button"
                          className="text-xs px-2 py-1 rounded-lg bg-brand-orange text-white"
                          onClick={() => accept(task)}
                        >
                          Start
                        </button>
                      )}
                      {col === 'in_progress' && currentUser?.role === 'maintenance' && (
                        <button
                          type="button"
                          className="text-xs px-2 py-1 rounded-lg bg-emerald-600 text-white"
                          onClick={() => move(task, 'completed')}
                        >
                          Complete
                        </button>
                      )}
                      {(col === 'new' || col === 'assigned') && currentUser?.role === 'admin' && (
                        <select
                          className="text-xs rounded border border-slate-200 max-w-full"
                          value=""
                          onChange={(e) => {
                            const uid = e.target.value
                            if (uid) dispatch({ type: 'ADMIN_ASSIGN', taskId: task.id, assigneeId: uid })
                          }}
                        >
                          <option value="">Assign…</option>
                          {state.users
                            .filter((u) => u.role === 'maintenance')
                            .map((u) => (
                              <option key={u.id} value={u.id}>
                                {u.name}
                              </option>
                            ))}
                        </select>
                      )}
                    </div>
                  </article>
                ))}
            </div>
          </div>
        ))}
      </div>

      {completeId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-card border border-slate-100">
            <h3 className="font-bold text-brand-blue">Complete task</h3>
            <label className="block mt-3 text-sm font-medium">Work done</label>
            <textarea
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 min-h-[80px]"
              value={workDone}
              onChange={(e) => setWorkDone(e.target.value)}
            />
            <p className="text-sm font-medium mt-4 text-slate-700">Parts used (inventory)</p>
            <ul className="mt-2 space-y-2">
              {state.inventory.map((inv) => (
                <li key={inv.id} className="flex items-center justify-between gap-2 text-sm">
                  <span>
                    {inv.name} <span className="text-slate-400">({inv.quantity} {inv.unit})</span>
                  </span>
                  <input
                    type="number"
                    min={0}
                    className="w-16 rounded border border-slate-200 px-2 py-1"
                    value={partQty[inv.id] ?? ''}
                    onChange={(e) => {
                      const v = e.target.value
                      setPartQty((prev) => {
                        if (v === '') {
                          const { [inv.id]: _, ...rest } = prev
                          return rest
                        }
                        return { ...prev, [inv.id]: Math.max(0, parseInt(v, 10) || 0) }
                      })
                    }}
                  />
                </li>
              ))}
            </ul>
            <div className="flex gap-2 mt-4">
              <button type="button" className="flex-1 py-2 rounded-xl border" onClick={() => setCompleteId(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="flex-1 py-2 rounded-xl bg-brand-orange text-white font-semibold"
                onClick={submitComplete}
              >
                Close task
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
