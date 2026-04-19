import { type ClassValue, clsx } from 'clsx'

export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs)
}

/**
 * Format an ISO date string to a short human-readable label, e.g. "Apr 18"
 */
export function formatDate(iso: string): string {
  const date = new Date(iso + 'T00:00:00')
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

/**
 * Return today's date as a YYYY-MM-DD string
 */
export function todayISO(): string {
  return new Date().toISOString().split('T')[0]
}

/**
 * Generate a unique UUID v4 string
 */
export function generateId(): string {
  return crypto.randomUUID()
}

/**
 * Return the Monday of the week containing the given date, as a YYYY-MM-DD string
 */
export function getWeekStart(date: Date): string {
  const d = new Date(date)
  const day = d.getDay() // 0 = Sunday, 1 = Monday, ...
  // Shift so Monday = 0
  const diff = (day === 0 ? -6 : 1 - day)
  d.setDate(d.getDate() + diff)
  return d.toISOString().split('T')[0]
}
