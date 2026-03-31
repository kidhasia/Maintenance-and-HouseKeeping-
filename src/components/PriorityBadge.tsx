const priorityMap = {
  0: { label: 'Low', color: 'bg-slate-100 text-slate-700' },
  1: { label: 'Medium', color: 'bg-blue-100 text-blue-700' },
  2: { label: 'High', color: 'bg-orange-100 text-orange-700' },
  3: { label: 'Critical', color: 'bg-red-100 text-red-700' },
} as const

export function PriorityBadge({ level }: { level: 0 | 1 | 2 | 3 }) {
  const meta = priorityMap[level]
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${meta.color}`}>{meta.label}</span>
}
