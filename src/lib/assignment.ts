import type { IssueSkill, StaffUser } from '../types'

/**
 * Picks maintenance staff by required skill, lowest workload, and shift availability.
 */
export function assignMaintenanceStaff(
  candidates: StaffUser[],
  requiredSkill: IssueSkill,
  hour: number
): StaffUser | null {
  const maintenance = candidates.filter(
    (u) => u.role === 'maintenance' && u.skillIds.includes(requiredSkill)
  )
  if (maintenance.length === 0) {
    const fallback = candidates.filter((u) => u.role === 'maintenance')
    return pickByWorkloadAndShift(fallback, hour)
  }
  return pickByWorkloadAndShift(maintenance, hour)
}

function pickByWorkloadAndShift(users: StaffUser[], hour: number): StaffUser | null {
  const onShift = users.filter((u) => {
    if (u.shiftStart <= u.shiftEnd) {
      return hour >= u.shiftStart && hour < u.shiftEnd
    }
    return hour >= u.shiftStart || hour < u.shiftEnd
  })
  const pool = onShift.length > 0 ? onShift : users
  if (pool.length === 0) return null
  return [...pool].sort((a, b) => a.workload - b.workload)[0]
}

export function skillForIssue(category: string, issueType: IssueSkill): IssueSkill {
  const c = category.toLowerCase()
  if (c.includes('bulb') || c.includes('electrical')) return 'electrical'
  if (c.includes('pipe') || c.includes('plumb')) return 'plumbing'
  if (c.includes('ac') || c.includes('hvac') || c.includes('cool')) return 'hvac'
  return issueType
}
