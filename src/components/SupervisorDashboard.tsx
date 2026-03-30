import { useMemo, useState } from 'react'
import { useApp } from '../context/AppStore'
import { formatRoomStatus, formatSlaRemaining, priorityClass } from '../lib/format'
import { isSlaBreached } from '../lib/sla'

export function SupervisorDashboard() {
  const { state, dispatch } = useApp()
  const [rejectId, setRejectId] = useState<string | null>(null)
  const [rejectNote, setRejectNote] = useState('')

  const openTasks = useMemo(
    () => state.tasks.filter((t) => t.status !== 'verified' && t.status !== 'completed'),
    [state.tasks]
  )
  const completedPending = useMemo(
    () => state.tasks.filter((t) => t.status === 'completed'),
    [state.tasks]
  )
  const slaBreaches = useMemo(
    () =>
      state.tasks.filter(
        (t) =>
          t.status !== 'verified' &&
          t.status !== 'completed' &&
          isSlaBreached(t.slaDeadline)
      ),
    [state.tasks]
  )
  const roomsReady = useMemo(
    () => state.rooms.filter((r) => r.operationalStatus === 'ready').length,
    [state.rooms]
  )

  return (
    <div className="px-4 pb-12 max-w-5xl mx-auto">
      <h2 className="text-lg font-bold text-brand-blue">Supervisor overview</h2>
      <p className="text-sm text-slate-600">Open work, SLA risk, and inspection queue</p>

      <div className="grid sm:grid-cols-3 gap-3 mt-6">
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <p className="text-xs uppercase text-slate-500 font-medium">Open tasks</p>
          <p className="text-3xl font-bold text-brand-blue mt-1">{openTasks.length}</p>
        </div>
        <div className="rounded-2xl bg-white border border-red-100 p-4 shadow-sm">
          <p className="text-xs uppercase text-red-600 font-medium">SLA breaches</p>
          <p className="text-3xl font-bold text-red-600 mt-1">{slaBreaches.length}</p>
        </div>
        <div className="rounded-2xl bg-white border border-emerald-100 p-4 shadow-sm">
          <p className="text-xs uppercase text-emerald-700 font-medium">Rooms ready</p>
          <p className="text-3xl font-bold text-emerald-700 mt-1">
            {roomsReady}/{state.rooms.length}
          </p>
        </div>
      </div>

      <section className="mt-8">
        <h3 className="font-semibold text-brand-blue">Room readiness</h3>
        <div className="mt-2 rounded-2xl border border-slate-200 overflow-hidden bg-white">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-slate-600">
              <tr>
                <th className="px-3 py-2">Room</th>
                <th className="px-3 py-2">Operational</th>
                <th className="px-3 py-2">Cleaning</th>
              </tr>
            </thead>
            <tbody>
              {state.rooms.map((r) => (
                <tr key={r.id} className="border-t border-slate-100">
                  <td className="px-3 py-2 font-medium">{r.number}</td>
                  <td className="px-3 py-2">{formatRoomStatus(r.operationalStatus)}</td>
                  <td className="px-3 py-2 capitalize">{r.cleaningStatus.replace(/_/g, ' ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-8">
        <h3 className="font-semibold text-brand-blue">Inspection queue</h3>
        <p className="text-sm text-slate-600 mb-2">Approve after maintenance completes — room moves to Ready.</p>
        <ul className="space-y-2">
          {completedPending.length === 0 && (
            <li className="text-slate-500 text-sm py-4 text-center rounded-xl border border-dashed border-slate-200">
              No tasks awaiting verification
            </li>
          )}
          {completedPending.map((t) => {
            const room = state.rooms.find((r) => r.id === t.roomId)
            return (
              <li
                key={t.id}
                className="rounded-xl border border-slate-200 bg-white p-4 flex flex-wrap gap-3 justify-between items-start"
              >
                <div>
                  <p className="font-semibold text-slate-900">{t.name}</p>
                  <p className="text-sm text-slate-600">
                    Room {room?.number} · {t.workDone || '—'}
                  </p>
                  <span className={`inline-block mt-2 text-xs px-2 py-0.5 rounded-full border ${priorityClass(t.priority)}`}>
                    {t.priority}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="rounded-lg bg-emerald-600 text-white text-sm px-3 py-2 font-medium"
                    onClick={() =>
                      room &&
                      dispatch({
                        type: 'SUPERVISOR_APPROVE',
                        roomId: room.id,
                        taskId: t.id,
                      })
                    }
                  >
                    Approve → Room ready
                  </button>
                  <button
                    type="button"
                    className="rounded-lg border border-red-200 text-red-700 text-sm px-3 py-2 font-medium"
                    onClick={() => setRejectId(t.id)}
                  >
                    Reject
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="mt-8">
        <h3 className="font-semibold text-brand-blue">SLA watchlist</h3>
        <ul className="mt-2 space-y-2">
          {state.tasks
            .filter((t) => t.status !== 'verified' && t.status !== 'completed')
            .map((t) => (
              <li
                key={t.id}
                className="flex justify-between text-sm rounded-lg px-3 py-2 bg-white border border-slate-100"
              >
                <span>{t.name}</span>
                <span className={isSlaBreached(t.slaDeadline) ? 'text-red-600 font-medium' : 'text-slate-600'}>
                  {formatSlaRemaining(t.slaDeadline)}
                </span>
              </li>
            ))}
        </ul>
      </section>

      {rejectId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 border border-slate-100 shadow-card">
            <h4 className="font-bold text-brand-blue">Reject inspection</h4>
            <p className="text-sm text-slate-600 mt-1">Task reopens for maintenance; room needs work.</p>
            <textarea
              className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2 min-h-[80px]"
              placeholder="Reason…"
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
            />
            <div className="flex gap-2 mt-3">
              <button type="button" className="flex-1 py-2 rounded-xl border" onClick={() => setRejectId(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="flex-1 py-2 rounded-xl bg-red-600 text-white font-medium"
                onClick={() => {
                  if (rejectNote.trim()) {
                    dispatch({ type: 'SUPERVISOR_REJECT', taskId: rejectId, note: rejectNote.trim() })
                    setRejectId(null)
                    setRejectNote('')
                  }
                }}
              >
                Reopen task
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
