export interface BodyWeightEntry {
  date: string
  weightKg: number
  notes?: string
}

export interface WeeklyConsistency {
  weekStart: string
  sessionsCompleted: number
  sessionsTarget: number
  consistencyPct: number
}
