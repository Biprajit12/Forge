export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'core'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'full_body'

export interface Exercise {
  id: string
  name: string
  muscleGroup: MuscleGroup
  equipment: 'barbell' | 'dumbbell' | 'cable' | 'machine' | 'bodyweight' | 'kettlebell'
  instructions: string
  isCustom: boolean
}

export interface WorkoutSet {
  setNumber: number
  reps: number
  weightKg: number
  completed: boolean
}

export interface WorkoutExercise {
  exerciseId: string
  exerciseName: string
  sets: WorkoutSet[]
  notes?: string
}

export interface WorkoutSession {
  id: string
  date: string
  title: string
  exercises: WorkoutExercise[]
  durationMinutes?: number
  completed: boolean
  generatedFromSplit: boolean
  /** Set when session is built by the adaptive AI coach (shown in UI, persisted). */
  coachNote?: string
}

export interface WeeklySplit {
  [dayIndex: number]: MuscleGroup[]
}
