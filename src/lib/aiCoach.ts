import type { Exercise, MuscleGroup, WorkoutExercise, WorkoutSession } from '../types'

interface GenerateArgs {
  goal: string
  experience: string
  daysPerWeek: number
  weightKg: number
  todayMuscleGroups: MuscleGroup[]
  exercisePool: Exercise[]
  recentSessions: WorkoutSession[]
}

export interface AIWorkoutResponse {
  title: string
  coachNote: string
  exercises: WorkoutExercise[]
}

export async function generateAIWorkout(args: GenerateArgs): Promise<AIWorkoutResponse> {
  const res = await fetch('/api/generate-workout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      goal: args.goal,
      experience: args.experience,
      daysPerWeek: args.daysPerWeek,
      weightKg: args.weightKg,
      todayMuscleGroups: args.todayMuscleGroups,
      exercisePool: args.exercisePool.map((e) => ({
        id: e.id,
        name: e.name,
        muscleGroup: e.muscleGroup,
        equipment: e.equipment,
      })),
      recentSessions: args.recentSessions.slice(0, 6).map((s) => ({
        date: s.date,
        title: s.title,
        completed: s.completed,
        exercises: s.exercises.map((e) => ({
          name: e.exerciseName,
          muscleGroup:
            args.exercisePool.find((p) => p.id === e.exerciseId)?.muscleGroup ?? 'full_body',
          sets: e.sets.map((set) => ({
            reps: set.reps,
            weightKg: set.weightKg,
            completed: set.completed,
          })),
        })),
      })),
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown error' }))
    throw new Error(err.error ?? `Request failed: ${res.status}`)
  }
  return (await res.json()) as AIWorkoutResponse
}
