import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { EXERCISES } from '../data/exercises'
import { getItem, setItem, KEYS } from '../lib/localStorage'
import { generateAIWorkout } from '../lib/aiCoach'
import { buildFullWeekSplit } from '../lib/split'
import type {
  Exercise,
  MuscleGroup,
  OnboardingData,
  WeeklySplit,
  WorkoutExercise,
  WorkoutSession,
} from '../types'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

function uuid(): string {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36)
}

/**
 * Every day is a training day. If the saved split has any empty days (stale
 * pre-rest-day-removal data), rebuild it from the full-week rotation.
 */
function initialSplit(): WeeklySplit {
  const fullWeek = buildFullWeekSplit()
  const stored = getItem<WeeklySplit | null>(KEYS.SPLIT, null)
  if (!stored) return fullWeek
  const hasEmptyDay = Array.from({ length: 7 }, (_, i) => stored[i]).some(
    (groups) => !groups || groups.length === 0,
  )
  return hasEmptyDay ? fullWeek : stored
}

// ---------------------------------------------------------------------------
// Context shape
// ---------------------------------------------------------------------------

interface WorkoutContextValue {
  sessions: WorkoutSession[]
  weeklySplit: WeeklySplit
  customExercises: Exercise[]

  addSession: (session: WorkoutSession) => void
  updateSession: (id: string, updates: Partial<WorkoutSession>) => void
  deleteSession: (id: string) => void
  toggleSetComplete: (
    sessionId: string,
    exerciseIndex: number,
    setIndex: number
  ) => void
  addCustomExercise: (exercise: Exercise) => void
  updateWeeklySplit: (split: WeeklySplit) => void
  generateTodaySession: () => WorkoutSession | null
  generateAITodaySession: () => Promise<{ session: WorkoutSession; coachNote: string } | null>
  aiGenerating: boolean
  aiError: string | null
  getTodaySession: () => WorkoutSession | null
  getSessionByDate: (date: string) => WorkoutSession | null
}

// ---------------------------------------------------------------------------
// Context + hook
// ---------------------------------------------------------------------------

export const WorkoutContext = createContext<WorkoutContextValue | null>(null)

export function useWorkout(): WorkoutContextValue {
  const ctx = useContext(WorkoutContext)
  if (!ctx) throw new Error('useWorkout must be used inside WorkoutProvider')
  return ctx
}

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function WorkoutProvider({ children }: { children: React.ReactNode }) {
  const [sessions, setSessions] = useState<WorkoutSession[]>(() =>
    getItem<WorkoutSession[]>(KEYS.SESSIONS, [])
  )
  const [weeklySplit, setWeeklySplit] = useState<WeeklySplit>(initialSplit)
  const [customExercises, setCustomExercises] = useState<Exercise[]>(() =>
    getItem<Exercise[]>(KEYS.CUSTOM_EXERCISES, [])
  )
  const [aiGenerating, setAiGenerating] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)

  // Persist state changes
  useEffect(() => {
    setItem(KEYS.SESSIONS, sessions)
  }, [sessions])

  useEffect(() => {
    setItem(KEYS.SPLIT, weeklySplit)
  }, [weeklySplit])

  useEffect(() => {
    setItem(KEYS.CUSTOM_EXERCISES, customExercises)
  }, [customExercises])

  // -------------------------------------------------------------------------
  // Actions
  // -------------------------------------------------------------------------

  const addSession = useCallback((session: WorkoutSession) => {
    setSessions((prev) => [session, ...prev])
  }, [])

  const updateSession = useCallback(
    (id: string, updates: Partial<WorkoutSession>) => {
      setSessions((prev) =>
        prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
      )
    },
    []
  )

  const deleteSession = useCallback((id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id))
  }, [])

  const toggleSetComplete = useCallback(
    (sessionId: string, exerciseIndex: number, setIndex: number) => {
      setSessions((prev) =>
        prev.map((session) => {
          if (session.id !== sessionId) return session

          const exercises = session.exercises.map((ex, eIdx) => {
            if (eIdx !== exerciseIndex) return ex
            const sets = ex.sets.map((set, sIdx) =>
              sIdx === setIndex ? { ...set, completed: !set.completed } : set
            )
            return { ...ex, sets }
          })

          // Auto-mark session completed when every set is done
          const allDone = exercises.every((ex) =>
            ex.sets.every((s) => s.completed)
          )

          return { ...session, exercises, completed: allDone }
        })
      )
    },
    []
  )

  const addCustomExercise = useCallback((exercise: Exercise) => {
    setCustomExercises((prev) => [...prev, exercise])
  }, [])

  const updateWeeklySplit = useCallback((split: WeeklySplit) => {
    setWeeklySplit(split)
  }, [])

  // -------------------------------------------------------------------------
  // Generate today's session
  // -------------------------------------------------------------------------

  const generateTodaySession = useCallback((): WorkoutSession | null => {
    const today = todayISO()
    const dayIndex = new Date().getDay() // 0 = Sunday

    const muscleGroups: MuscleGroup[] = weeklySplit[dayIndex] ?? []
    if (muscleGroups.length === 0) return null

    // Build a pool of all exercises (builtin + custom)
    const allExercises = [...EXERCISES, ...customExercises]

    // Pick 3–4 exercises per muscle group
    const selected: WorkoutExercise[] = []

    for (const group of muscleGroups) {
      const pool = allExercises.filter((e) => e.muscleGroup === group)
      const count = Math.min(pool.length, pool.length >= 4 ? 4 : 3)
      const picked = pool.slice(0, count)

      for (const exercise of picked) {
        selected.push({
          exerciseId: exercise.id,
          exerciseName: exercise.name,
          sets: [1, 2, 3].map((setNumber) => ({
            setNumber,
            reps: 8,
            weightKg: 0,
            completed: false,
          })),
        })
      }
    }

    const label = muscleGroups
      .map((g) => g.charAt(0).toUpperCase() + g.slice(1).replace('_', ' '))
      .join(' & ')

    const session: WorkoutSession = {
      id: uuid(),
      date: today,
      title: label + ' Day',
      exercises: selected,
      completed: false,
      generatedFromSplit: true,
    }

    setSessions((prev) => {
      // Replace any existing session for today
      const filtered = prev.filter((s) => s.date !== today)
      return [session, ...filtered]
    })

    return session
  }, [weeklySplit, customExercises])

  // -------------------------------------------------------------------------
  // AI-generated session (agentic: reads history + profile, returns full plan)
  // -------------------------------------------------------------------------

  const generateAITodaySession = useCallback(async () => {
    const today = todayISO()
    const dayIndex = new Date().getDay()
    const muscleGroups: MuscleGroup[] = weeklySplit[dayIndex] ?? []
    if (muscleGroups.length === 0) return null

    const onboarding = getItem<OnboardingData | null>(KEYS.ONBOARDING, null)
    const goal = onboarding?.goal ?? 'build_muscle'
    const experience = onboarding?.experience ?? 'intermediate'
    const daysPerWeek = onboarding?.daysPerWeek ?? 4
    const weightKg = onboarding?.stats?.weightKg ?? 75

    const allExercises = [...EXERCISES, ...customExercises]
    const pool = allExercises.filter((e) => muscleGroups.includes(e.muscleGroup))

    const recentSessions = [...sessions]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 6)

    setAiGenerating(true)
    setAiError(null)
    try {
      const ai = await generateAIWorkout({
        goal,
        experience,
        daysPerWeek,
        weightKg,
        todayMuscleGroups: muscleGroups,
        exercisePool: pool.length ? pool : allExercises,
        recentSessions,
      })

      const note = ai.coachNote?.trim() ?? ''
      const session: WorkoutSession = {
        id: uuid(),
        date: today,
        title: ai.title || muscleGroups.join(' & ') + ' Day',
        exercises: ai.exercises,
        completed: false,
        generatedFromSplit: true,
        ...(note ? { coachNote: note } : {}),
      }

      setSessions((prev) => {
        const filtered = prev.filter((s) => s.date !== today)
        return [session, ...filtered]
      })
      return { session, coachNote: note }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'AI generation failed'
      setAiError(msg)
      return null
    } finally {
      setAiGenerating(false)
    }
  }, [weeklySplit, customExercises, sessions])

  // -------------------------------------------------------------------------
  // Queries
  // -------------------------------------------------------------------------

  const getTodaySession = useCallback((): WorkoutSession | null => {
    const today = todayISO()
    return sessions.find((s) => s.date === today) ?? null
  }, [sessions])

  const getSessionByDate = useCallback(
    (date: string): WorkoutSession | null => {
      return sessions.find((s) => s.date === date) ?? null
    },
    [sessions]
  )

  // -------------------------------------------------------------------------
  // Context value
  // -------------------------------------------------------------------------

  const value = useMemo<WorkoutContextValue>(
    () => ({
      sessions,
      weeklySplit,
      customExercises,
      addSession,
      updateSession,
      deleteSession,
      toggleSetComplete,
      addCustomExercise,
      updateWeeklySplit,
      generateTodaySession,
      generateAITodaySession,
      aiGenerating,
      aiError,
      getTodaySession,
      getSessionByDate,
    }),
    [
      sessions,
      weeklySplit,
      customExercises,
      addSession,
      updateSession,
      deleteSession,
      toggleSetComplete,
      addCustomExercise,
      updateWeeklySplit,
      generateTodaySession,
      generateAITodaySession,
      aiGenerating,
      aiError,
      getTodaySession,
      getSessionByDate,
    ]
  )

  return (
    <WorkoutContext.Provider value={value}>{children}</WorkoutContext.Provider>
  )
}
