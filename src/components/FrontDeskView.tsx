import { useState } from 'react'
import { useApp } from '../context/AppStore'
import type { IssueSkill } from '../types'

export function FrontDeskView() {
  const { state, dispatch } = useApp()
  const [roomId, setRoomId] = useState(state.rooms[0]?.id ?? '')
  const [description, setDescription] = useState('')
  const [skill, setSkill] = useState<IssueSkill>('hvac')

  const submit = () => {
    if (!description.trim()) return
    dispatch({
      type: 'FRONT_DESK_TASK',
      roomId,
      description: description.trim(),
      issueSkill: skill,
      priority: 'high',
    })
    setDescription('')
  }

  return (
    <div className="max-w-xl mx-auto px-4 pb-12">
      <h2 className="text-lg font-bold text-brand-blue">Front desk — guest issues</h2>
      <p className="text-sm text-slate-600">
        Creates a maintenance task with HIGH priority (30 min SLA) and auto-escalation on breach.
      </p>

      <div className="mt-6 rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
        <div>
          <label className="text-sm font-medium text-slate-700">Room</label>
          <select
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
          >
            {state.rooms.map((r) => (
              <option key={r.id} value={r.id}>
                Room {r.number}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Issue category</label>
          <select
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
            value={skill}
            onChange={(e) => setSkill(e.target.value as IssueSkill)}
          >
            <option value="hvac">AC / HVAC</option>
            <option value="plumbing">Plumbing</option>
            <option value="electrical">Electrical</option>
            <option value="general">General</option>
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Description</label>
          <textarea
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 min-h-[100px]"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Guest reports AC not cooling…"
          />
        </div>
        <button
          type="button"
          className="w-full rounded-xl bg-brand-orange text-white font-semibold py-3 shadow-md shadow-brand-orange/20"
          onClick={submit}
        >
          Create maintenance task (HIGH)
        </button>
      </div>
    </div>
  )
}
