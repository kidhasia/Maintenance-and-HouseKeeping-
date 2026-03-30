import type { Priority } from '../types'

const SLA_MS: Record<Priority, number> = {
  high: 30 * 60 * 1000,
  medium: 2 * 60 * 60 * 1000,
  low: 24 * 60 * 60 * 1000,
}

export function computeSlaDeadline(priority: Priority, from: Date = new Date()): string {
  return new Date(from.getTime() + SLA_MS[priority]).toISOString()
}

export function isSlaBreached(deadlineIso: string, now: Date = new Date()): boolean {
  return now.getTime() > new Date(deadlineIso).getTime()
}

export function slaMinutesRemaining(deadlineIso: string, now: Date = new Date()): number {
  return Math.round((new Date(deadlineIso).getTime() - now.getTime()) / 60000)
}
