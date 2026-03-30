import { useMemo, useState } from 'react'
import { useApp } from '../context/AppStore'
import { formatRoomStatus } from '../lib/format'
import type { IssueSkill, Priority } from '../types'

export function HousekeeperView() {
  const { state, dispatch, currentUser } = useApp()
  const [roomId, setRoomId] = useState(state.rooms[0]?.id ?? '')
  const [showIssue, setShowIssue] = useState(false)
  const [issueType, setIssueType] = useState<IssueSkill>('electrical')
  const [category, setCategory] = useState('Bulb')
  const [priority, setPriority] = useState<Priority>('medium')
  const [description, setDescription] = useState('')
  const [imagePreview, setImagePreview] = useState<string | undefined>()

  const room = useMemo(() => state.rooms.find((r) => r.id === roomId), [state.rooms, roomId])

  const onImage = (f: File | null) => {
    if (!f) {
      setImagePreview(undefined)
      return
    }
    const r = new FileReader()
    r.onload = () => setImagePreview(typeof r.result === 'string' ? r.result : undefined)
    r.readAsDataURL(f)
  }

  const submitIssue = () => {
    if (!roomId || !description.trim()) return
    dispatch({
      type: 'REPORT_ISSUE',
      roomId,
      issueType,
      category,
      priority,
      description: description.trim(),
      imageDataUrl: imagePreview,
    })
    setDescription('')
    setImagePreview(undefined)
    setShowIssue(false)
  }

  return (
    <div className="max-w-lg mx-auto px-3 pb-24">
      <div className="rounded-2xl bg-white/90 border border-slate-200/80 shadow-card p-5 mt-2">
        <p className="text-xs uppercase tracking-wider text-brand-orange font-semibold">Housekeeper</p>
        <h1 className="text-xl font-bold text-brand-blue mt-1">Room operations</h1>
        <p className="text-slate-600 text-sm mt-1">Logged in as {currentUser?.name}</p>

        <label className="block mt-6 text-sm font-medium text-slate-700">Room</label>
        <select
          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-base bg-white"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
        >
          {state.rooms.map((r) => (
            <option key={r.id} value={r.id}>
              Room {r.number} — {formatRoomStatus(r.operationalStatus)}
            </option>
          ))}
        </select>

        {room && (
          <div className="mt-4 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700">
            Status: <span className="font-semibold text-brand-blue">{formatRoomStatus(room.operationalStatus)}</span>
            {' · '}
            Cleaning: <span className="font-medium">{room.cleaningStatus.replace(/_/g, ' ')}</span>
          </div>
        )}

        <div className="grid gap-3 mt-8">
          <button
            type="button"
            className="w-full rounded-2xl bg-brand-blue text-white font-semibold py-4 shadow-lg shadow-brand-blue/25 active:scale-[0.99] transition"
            onClick={() => dispatch({ type: 'START_CLEANING', roomId })}
          >
            Start cleaning
          </button>
          <button
            type="button"
            className="w-full rounded-2xl border-2 border-brand-orange text-brand-orange font-semibold py-4 bg-white active:scale-[0.99] transition"
            onClick={() => setShowIssue(true)}
          >
            Report issue
          </button>
          <button
            type="button"
            className="w-full rounded-2xl bg-slate-100 text-slate-800 font-semibold py-4 active:scale-[0.99] transition"
            onClick={() => dispatch({ type: 'MARK_CLEANING_DONE', roomId })}
          >
            Mark cleaning done
          </button>
        </div>
      </div>

      {showIssue && (
        <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center p-3 bg-brand-blue/40 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white shadow-card border border-slate-100 p-5 max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-brand-blue">Report issue</h2>
            <p className="text-sm text-slate-600 mt-1">Creates a maintenance task and updates room status.</p>

            <label className="block mt-4 text-sm font-medium text-slate-700">Issue type</label>
            <select
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
              value={issueType}
              onChange={(e) => setIssueType(e.target.value as IssueSkill)}
            >
              <option value="electrical">Electrical</option>
              <option value="plumbing">Plumbing</option>
              <option value="hvac">HVAC / AC</option>
              <option value="general">General</option>
            </select>

            <label className="block mt-3 text-sm font-medium text-slate-700">Category</label>
            <input
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. Bulb"
            />

            <label className="block mt-3 text-sm font-medium text-slate-700">Priority</label>
            <select
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
            >
              <option value="high">High (30 min SLA)</option>
              <option value="medium">Medium (2 h SLA)</option>
              <option value="low">Low (24 h SLA)</option>
            </select>

            <label className="block mt-3 text-sm font-medium text-slate-700">Description</label>
            <textarea
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 min-h-[88px]"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Bulb not working near desk…"
            />

            <label className="block mt-3 text-sm font-medium text-slate-700">Photo (optional)</label>
            <input
              type="file"
              accept="image/*"
              className="mt-1 w-full text-sm"
              onChange={(e) => onImage(e.target.files?.[0] ?? null)}
            />
            {imagePreview && (
              <img src={imagePreview} alt="" className="mt-2 rounded-lg max-h-36 object-cover w-full" />
            )}

            <div className="flex gap-2 mt-6">
              <button
                type="button"
                className="flex-1 rounded-xl py-3 border border-slate-200 font-medium"
                onClick={() => setShowIssue(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="flex-1 rounded-xl py-3 bg-brand-orange text-white font-semibold"
                onClick={submitIssue}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
