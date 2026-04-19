import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react'
import { getItem, setItem, KEYS } from '../lib/localStorage'
import type { BodyWeightEntry, WeeklyConsistency, WorkoutSession } from '../types'

// ─── Helpers ────────────────────────────────────────────────────────────────

function todayISO(): string {
  return new Date().toISOString().split('T')[0]
}

/** Returns the ISO-8601 Monday of the week containing `date`. */
function getWeekStart(date: Date): string {
  const d = new Date(date)
  const day = d.getUTCDay() // 0=Sun … 6=Sat
  const diff = day === 0 ? -6 : 1 - day // shift so Monday = 0
  d.setUTCDate(d.getUTCDate() + diff)
  return d.toISOString().split('T')[0]
}

// ─── Context types ───────────────────────────────────────────────────────────

interface ProgressContextValue {
  weightLog: BodyWeightEntry[]
  logWeight: (weightKg: number, notes?: string) => void
  deleteWeightEntry: (date: string) => void
  getWeeklyConsistency: (
    sessions: WorkoutSession[],
    daysPerWeek: number,
  ) => WeeklyConsistency[]
  getStreak: (sessions: WorkoutSession[]) => number
  getLongestStreak: (sessions: WorkoutSession[]) => number
}

const ProgressContext = createContext<ProgressContextValue | null>(null)

// ─── Provider ────────────────────────────────────────────────────────────────

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [weightLog, setWeightLog] = useState<BodyWeightEntry[]>(() =>
    getItem<BodyWeightEntry[]>(KEYS.WEIGHT_LOG, []),
  )

  // Persist to localStorage whenever weightLog changes
  useEffect(() => {
    setItem(KEYS.WEIGHT_LOG, weightLog)
  }, [weightLog])

  const logWeight = useCallback((weightKg: number, notes?: string) => {
    const entry: BodyWeightEntry = { date: todayISO(), weightKg, notes }
    setWeightLog((prev) => {
      // Replace existing entry for today if present
      const filtered = prev.filter((e) => e.date !== entry.date)
      return [...filtered, entry].sort((a, b) => a.date.localeCompare(b.date))
    })
  }, [])

  const deleteWeightEntry = useCallback((date: string) => {
    setWeightLog((prev) => prev.filter((e) => e.date !== date))
  }, [])

  const getWeeklyConsistency = useCallback(
    (sessions: WorkoutSession[], daysPerWeek: number): WeeklyConsistency[] => {
      const completed = sessions.filter((s) => s.completed)

      // Build a map: weekStart → set of unique dates with a completed session
      const weekMap = new Map<string, Set<string>>()
      for (const s of completed) {
        const ws = getWeekStart(new Date(s.date))
        if (!weekMap.has(ws)) weekMap.set(ws, new Set())
        weekMap.get(ws)!.add(s.date)
      }

      // Generate last 12 Mondays (most recent first, then reverse)
      const weeks: WeeklyConsistency[] = []
      const today = new Date()
      const thisMonday = getWeekStart(today)

      for (let i = 11; i >= 0; i--) {
        const d = new Date(thisMonday + 'T00:00:00Z')
        d.setUTCDate(d.getUTCDate() - i * 7)
        const ws = d.toISOString().split('T')[0]
        const sessionsCompleted = weekMap.get(ws)?.size ?? 0
        const consistencyPct =
          daysPerWeek > 0 ? Math.min(100, Math.round((sessionsCompleted / daysPerWeek) * 100)) : 0
        weeks.push({
          weekStart: ws,
          sessionsCompleted,
          sessionsTarget: daysPerWeek,
          consistencyPct,
        })
      }

      return weeks
    },
    [],
  )

  const getStreak = useCallback((sessions: WorkoutSession[]): number => {
    const completedDates = new Set(
      sessions.filter((s) => s.completed).map((s) => s.date.split('T')[0]),
    )

    let streak = 0
    const cursor = new Date()
    cursor.setHours(0, 0, 0, 0)

    // If today has no session, start checking from yesterday
    const todayStr = cursor.toISOString().split('T')[0]
    if (!completedDates.has(todayStr)) {
      cursor.setDate(cursor.getDate() - 1)
    }

    while (true) {
      const dateStr = cursor.toISOString().split('T')[0]
      if (!completedDates.has(dateStr)) break
      streak++
      cursor.setDate(cursor.getDate() - 1)
    }

    return streak
  }, [])

  const getLongestStreak = useCallback((sessions: WorkoutSession[]): number => {
    const completedDates = Array.from(
      new Set(sessions.filter((s) => s.completed).map((s) => s.date.split('T')[0])),
    ).sort()

    if (completedDates.length === 0) return 0

    let longest = 1
    let current = 1

    for (let i = 1; i < completedDates.length; i++) {
      const prev = new Date(completedDates[i - 1])
      const curr = new Date(completedDates[i])
      const diffDays = (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24)

      if (diffDays === 1) {
        current++
        longest = Math.max(longest, current)
      } else {
        current = 1
      }
    }

    return longest
  }, [])

  return (
    <ProgressContext.Provider
      value={{
        weightLog,
        logWeight,
        deleteWeightEntry,
        getWeeklyConsistency,
        getStreak,
        getLongestStreak,
      }}
    >
      {children}
    </ProgressContext.Provider>
  )
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider')
  return ctx
}

export { ProgressContext }
