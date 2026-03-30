import { useMemo } from 'react'
import { useApp } from '../context/AppStore'
import { isSlaBreached } from '../lib/sla'
import type { TaskType } from '../types'

export function ReportsView() {
  const { state } = useApp()

  const byType = useMemo(() => {
    const m: Record<TaskType, number> = {
      housekeeping: 0,
      maintenance: 0,
      inspection: 0,
      preventive: 0,
    }
    for (const t of state.tasks) {
      m[t.taskType] = (m[t.taskType] ?? 0) + 1
    }
    return m
  }, [state.tasks])

  const slaStats = useMemo(() => {
    const done = state.tasks.filter((t) => t.status === 'verified' || t.status === 'completed')
    const activeBreached = state.tasks.filter(
      (t) => t.status !== 'verified' && t.status !== 'completed' && isSlaBreached(t.slaDeadline)
    )
    return { done: done.length, activeBreached: activeBreached.length }
  }, [state.tasks])

  const staffPerf = useMemo(() => {
    return state.users
      .filter((u) => u.role === 'maintenance')
      .map((u) => ({
        name: u.name,
        completed: state.tasks.filter((t) => t.completedById === u.id).length,
        workload: u.workload,
      }))
  }, [state.users, state.tasks])

  const downtime = useMemo(() => {
    return state.rooms.map((r) => ({
      room: r.number,
      blocked: r.operationalStatus === 'maintenance_required' || r.operationalStatus === 'inspection',
    }))
  }, [state.rooms])

  return (
    <div className="px-4 pb-12 max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-lg font-bold text-brand-blue">Analytics & reports</h2>
        <p className="text-sm text-slate-600">Tasks by type, SLA signals, staff load, room downtime</p>
      </div>

      <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
        <h3 className="font-semibold text-brand-blue">Tasks by type</h3>
        <ul className="mt-3 grid sm:grid-cols-2 gap-2 text-sm">
          {(Object.entries(byType) as [TaskType, number][]).map(([k, v]) => (
            <li key={k} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
              <span className="capitalize">{k.replace(/_/g, ' ')}</span>
              <span className="font-bold text-brand-blue">{v}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
        <h3 className="font-semibold text-brand-blue">SLA compliance</h3>
        <ul className="mt-3 text-sm space-y-2 text-slate-700">
          <li>Closed tasks (completed + verified): {slaStats.done}</li>
          <li>Active SLA breaches (open): {slaStats.activeBreached}</li>
          <li className="text-xs text-slate-500">
            Full compliance % needs server-side history; this demo shows live breach flags.
          </li>
        </ul>
      </section>

      <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
        <h3 className="font-semibold text-brand-blue">Staff performance</h3>
        <table className="w-full text-sm mt-3">
          <thead className="text-left text-slate-500 border-b border-slate-100">
            <tr>
              <th className="py-2">Maintenance</th>
              <th className="py-2">Tasks completed</th>
              <th className="py-2">Open workload</th>
            </tr>
          </thead>
          <tbody>
            {staffPerf.map((s) => (
              <tr key={s.name} className="border-b border-slate-50">
                <td className="py-2 font-medium">{s.name}</td>
                <td className="py-2">{s.completed}</td>
                <td className="py-2">{s.workload}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
        <h3 className="font-semibold text-brand-blue">Room downtime (blocked)</h3>
        <ul className="mt-3 flex flex-wrap gap-2">
          {downtime.map((d) => (
            <li
              key={d.room}
              className={`text-sm px-3 py-1 rounded-full border ${
                d.blocked ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              {d.room}: {d.blocked ? 'blocked' : 'available'}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
