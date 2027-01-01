import type { Application, Status } from '@/components/translations'

export const APPLICATION_STATUSES: readonly Status[] = ['Planned', 'Applied', 'Interview', 'Offer', 'Rejected']
export const APPLICATION_CITIES = ['Berlin', 'Hamburg', 'Leipzig', 'Munich', 'Other'] as const

export type ApplicationInput = Omit<Application, 'id'>
export type ApplicationErrorCode = 'unauthorized' | 'invalid' | 'not_found' | 'failed'
export type ApplicationActionResult<T = null> =
  | { ok: true; data: T }
  | { ok: false; error: ApplicationErrorCode }

const statusSet = new Set<string>(APPLICATION_STATUSES)
const citySet = new Set<string>(APPLICATION_CITIES)
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function normalizeText(value: unknown, maxLength: number, required: boolean) {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (required && !trimmed) return null
  if (trimmed.length > maxLength) return null
  return trimmed
}

function isValidDateOnly(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  if (year < 1900 || year > 2100) return false
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

export function parseApplicationInput(raw: unknown): ApplicationInput | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null

  const value = raw as Record<string, unknown>
  const company = normalizeText(value.company, 120, true)
  const role = normalizeText(value.role, 120, false)
  const notes = normalizeText(value.notes, 1000, false)
  const city = typeof value.city === 'string' ? value.city : ''
  const status = typeof value.status === 'string' ? value.status : ''
  const dateApplied = typeof value.dateApplied === 'string' ? value.dateApplied.trim() : null

  if (company === null || role === null || notes === null) return null
  if (!citySet.has(city) || !statusSet.has(status)) return null
  if (dateApplied === null || (dateApplied !== '' && !isValidDateOnly(dateApplied))) return null

  return {
    company,
    city,
    role,
    status: status as Status,
    dateApplied,
    notes,
  }
}

export function parseApplicationStatus(raw: unknown): Status | null {
  return typeof raw === 'string' && statusSet.has(raw) ? (raw as Status) : null
}

export function parseApplicationId(raw: unknown): string | null {
  return typeof raw === 'string' && uuidPattern.test(raw) ? raw : null
}
