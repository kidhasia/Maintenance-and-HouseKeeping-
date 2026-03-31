import { useMemo, useState } from 'react'
import { useStore } from '../../store/useStore'
import { RoomCard } from '../../components/RoomCard'

export function RoomsPage() {
  const { rooms, issues, addIssue, search } = useStore()
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null)
  const [issueType, setIssueType] = useState('AC broken')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<0 | 1 | 2 | 3>(1)
  const [image, setImage] = useState('')

  const room = useMemo(() => rooms.find((r) => r.id === selectedRoomId), [rooms, selectedRoomId])
  const filteredRooms = rooms.filter((r) => r.number.includes(search))

  return (
    <div className="p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {filteredRooms.map((room) => (
          <RoomCard
            key={room.id}
            room={room}
            issueCount={issues.filter((i) => i.roomId === room.id && i.status !== 'done').length}
            onClick={() => setSelectedRoomId(room.id)}
          />
        ))}
      </div>

      {room && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-slate-900/35 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-brand-blue">Room {room.number}</h3>
                <p className="text-sm text-slate-500">Status: {room.status.replace('_', ' ')}</p>
              </div>
              <button type="button" className="text-sm text-slate-500" onClick={() => setSelectedRoomId(null)}>
                Close
              </button>
            </div>
            <div className="space-y-3">
              <select className="w-full rounded-lg border border-slate-300 p-2 text-sm" value={issueType} onChange={(e) => setIssueType(e.target.value)}>
                <option>AC broken</option>
                <option>Light not working</option>
                <option>Plumbing leak</option>
              </select>
              <textarea
                className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                rows={3}
                placeholder="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              <select
                className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                value={priority}
                onChange={(e) => setPriority(Number(e.target.value) as 0 | 1 | 2 | 3)}
              >
                <option value={0}>Low</option>
                <option value={1}>Medium</option>
                <option value={2}>High</option>
                <option value={3}>Critical</option>
              </select>
              <input
                className="w-full rounded-lg border border-slate-300 p-2 text-sm"
                placeholder="Image name (fake upload)"
                value={image}
                onChange={(e) => setImage(e.target.value)}
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  className="rounded-xl bg-brand-orange px-4 py-2 text-sm font-semibold text-white"
                  onClick={() => {
                    addIssue({
                      roomId: room.id,
                      issueType,
                      equipment: issueType.split(' ')[0],
                      description: description || 'No details',
                      priority,
                      image,
                    })
                    setSelectedRoomId(null)
                    setDescription('')
                  }}
                >
                  Submit Issue
                </button>
                <button type="button" className="rounded-xl border border-slate-300 px-4 py-2 text-sm">
                  View Issues
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
