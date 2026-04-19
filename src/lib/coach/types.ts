import type { BodyWeightEntry, MuscleGroup, NutritionTargets, WorkoutSession } from '../../types'

export type CoachActionId =
  | 'finish_todays_workout'
  | 'generate_todays_workout'
  | 'boost_protein'
  | 'log_weight'
  | 'improve_consistency'
  | 'browse_library'

export interface CoachAction {
  id: CoachActionId
  title: string
  reason: string
  path: string
  priority: number
}

/** Plain snapshot of app state — no React. Built in the dashboard from contexts + storage. */
export interface CoachSnapshot {
  hour: number
  today: string
  todaySession: WorkoutSession | null
  scheduledMuscleGroups: MuscleGroup[]
  targets: NutritionTargets | null
  todayDietTotals: { calories: number; protein: number; carbs: number; fat: number }
  weightLog: BodyWeightEntry[]
  sessions: WorkoutSession[]
  /** Training days per week implied by weekly split (non-rest days). */
  daysPerWeek: number
  /** Consistency % for the most recent full week, or null if unknown. */
  lastWeekConsistencyPct: number | null
}
