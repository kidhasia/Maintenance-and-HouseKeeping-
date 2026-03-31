import { Wrench, BedDouble } from 'lucide-react'
import { motion } from 'framer-motion'
import type { Room } from '../types'
import { StatusBadge } from './StatusBadge'

export function RoomCard({
  room,
  issueCount,
  onClick,
}: {
  room: Room
  issueCount: number
  onClick: () => void
}) {
  return (
    <motion.button
      whileHover={{ y: -2 }}
      type="button"
      onClick={onClick}
      className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-card"
    >
      <div className="mb-3 flex items-center justify-between">
        <p className="font-bold text-brand-blue">Room {room.number}</p>
        <StatusBadge status={room.status} />
      </div>
      <div className="flex items-center gap-2 text-sm text-slate-600">
        <BedDouble size={16} />
        <span>Issues: {issueCount}</span>
      </div>
      <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
        <Wrench size={14} />
        <span>Tap to report or view details</span>
      </div>
    </motion.button>
  )
}
