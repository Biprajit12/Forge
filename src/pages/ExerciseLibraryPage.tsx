import { useState, useMemo, useCallback } from 'react'
import { Search, Plus, Dumbbell, Target, ChevronDown, ChevronUp, Check, X } from 'lucide-react'
import { EXERCISES } from '../data/exercises'
import { useWorkout } from '../contexts/WorkoutContext'
import { generateId } from '../lib/utils'
import type { Exercise, MuscleGroup } from '../types'

// ─── Constants ───────────────────────────────────────────────────────────────

const MUSCLE_GROUPS: MuscleGroup[] = [
  'chest',
  'back',
  'shoulders',
  'biceps',
  'triceps',
  'core',
  'quads',
  'hamstrings',
  'glutes',
  'calves',
  'full_body',
]

const EQUIPMENT_OPTIONS = [
  'barbell',
  'dumbbell',
  'cable',
  'machine',
  'bodyweight',
  'kettlebell',
] as const

type EquipmentOption = (typeof EQUIPMENT_OPTIONS)[number]

const MUSCLE_LABELS: Record<MuscleGroup, string> = {
  chest: 'Chest',
  back: 'Back',
  shoulders: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  core: 'Core',
  quads: 'Quads',
  hamstrings: 'Hamstrings',
  glutes: 'Glutes',
  calves: 'Calves',
  full_body: 'Full Body',
}

// ─── Exercise Card ────────────────────────────────────────────────────────────

interface ExerciseCardProps {
  exercise: Exercise
  onAddToToday: (exercise: Exercise) => void
  addedId: string | null
}

function ExerciseCard({ exercise, onAddToToday, addedId }: ExerciseCardProps) {
  const isAdded = addedId === exercise.id

  return (
    <div className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-3 hover:border-lime/40 transition-all group">
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            {exercise.isCustom && (
              <span
                className="text-xs font-semibold px-2 py-0.5 rounded-full"
                style={{ background: 'oklch(85% 0.2 120)', color: 'var(--color-ink)' }}
              >
                Custom
              </span>
            )}
            <span
              className="text-xs font-medium px-2 py-0.5 rounded-full"
              style={{
                background: 'oklch(85% 0.2 120 / 0.15)',
                color: 'var(--color-ink)',
              }}
            >
              {MUSCLE_LABELS[exercise.muscleGroup]}
            </span>
            <span
              className="text-xs px-2 py-0.5 rounded-full border border-border"
              style={{ color: 'var(--color-muted)' }}
            >
              {exercise.equipment}
            </span>
          </div>
          <h3
            className="font-display text-base font-semibold leading-tight"
            style={{ color: 'var(--color-ink)' }}
          >
            {exercise.name}
          </h3>
        </div>
        <div
          className="shrink-0 p-2 rounded-lg"
          style={{ background: 'oklch(85% 0.2 120 / 0.12)' }}
        >
          <Dumbbell className="w-4 h-4" style={{ color: 'var(--color-ink)' }} />
        </div>
      </div>

      {/* Instructions */}
      <p
        className="text-sm leading-relaxed line-clamp-2"
        style={{ color: 'var(--color-muted)' }}
      >
        {exercise.instructions}
      </p>

      {/* Add to today button */}
      <button
        onClick={() => onAddToToday(exercise)}
        disabled={isAdded}
        className="mt-auto flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all border"
        style={
          isAdded
            ? {
                background: 'oklch(85% 0.2 120 / 0.2)',
                borderColor: 'oklch(85% 0.2 120 / 0.4)',
                color: 'var(--color-ink)',
              }
            : {
                background: 'transparent',
                borderColor: 'var(--color-border)',
                color: 'var(--color-muted)',
              }
        }
      >
        {isAdded ? (
          <>
            <Check className="w-3.5 h-3.5" style={{ color: 'oklch(60% 0.2 145)' }} />
            Added to today
          </>
        ) : (
          <>
            <Plus className="w-3.5 h-3.5" />
            Add to Today
          </>
        )}
      </button>
    </div>
  )
}

// ─── Custom Exercise Form ─────────────────────────────────────────────────────

interface CustomFormState {
  name: string
  muscleGroup: MuscleGroup
  equipment: EquipmentOption
  instructions: string
}

const INITIAL_FORM: CustomFormState = {
  name: '',
  muscleGroup: 'chest',
  equipment: 'bodyweight',
  instructions: '',
}

interface CustomExerciseFormProps {
  onSave: (ex: Exercise) => void
}

function CustomExerciseForm({ onSave }: CustomExerciseFormProps) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<CustomFormState>(INITIAL_FORM)
  const [error, setError] = useState('')

  function handleSave() {
    if (!form.name.trim()) {
      setError('Exercise name is required.')
      return
    }
    if (!form.instructions.trim()) {
      setError('Please add at least brief instructions.')
      return
    }
    setError('')
    const exercise: Exercise = {
      id: generateId(),
      name: form.name.trim(),
      muscleGroup: form.muscleGroup,
      equipment: form.equipment,
      instructions: form.instructions.trim(),
      isCustom: true,
    }
    onSave(exercise)
    setForm(INITIAL_FORM)
    setOpen(false)
  }

  return (
    <div className="bg-surface border border-border rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-6 py-4 hover:bg-canvas transition-colors"
      >
        <div className="flex items-center gap-3">
          <div
            className="p-2 rounded-lg"
            style={{ background: 'oklch(85% 0.2 120 / 0.15)' }}
          >
            <Plus className="w-4 h-4" style={{ color: 'var(--color-ink)' }} />
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold" style={{ color: 'var(--color-ink)' }}>
              Create Custom Exercise
            </p>
            <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
              Add your own movement to the library
            </p>
          </div>
        </div>
        {open ? (
          <ChevronUp className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
        ) : (
          <ChevronDown className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
        )}
      </button>

      {open && (
        <div className="border-t border-border px-6 pb-6 pt-5 space-y-4">
          {/* Name */}
          <div>
            <label
              className="block text-xs font-semibold uppercase tracking-widest mb-1.5"
              style={{ color: 'var(--color-muted)' }}
            >
              Exercise Name *
            </label>
            <input
              type="text"
              placeholder="e.g. Cable Face Pull Variation"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-canvas text-sm focus:outline-none focus:ring-2 focus:ring-lime/50 transition-shadow"
              style={{ color: 'var(--color-ink)' }}
            />
          </div>

          {/* Muscle group */}
          <div>
            <label
              className="block text-xs font-semibold uppercase tracking-widest mb-1.5"
              style={{ color: 'var(--color-muted)' }}
            >
              Muscle Group
            </label>
            <div className="flex flex-wrap gap-2">
              {MUSCLE_GROUPS.map((mg) => (
                <button
                  key={mg}
                  onClick={() => setForm((f) => ({ ...f, muscleGroup: mg }))}
                  className="text-xs px-3 py-1.5 rounded-full border font-medium transition-all"
                  style={
                    form.muscleGroup === mg
                      ? { background: 'var(--color-lime)', borderColor: 'var(--color-lime)', color: 'var(--color-ink)' }
                      : { background: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-muted)' }
                  }
                >
                  {MUSCLE_LABELS[mg]}
                </button>
              ))}
            </div>
          </div>

          {/* Equipment */}
          <div>
            <label
              className="block text-xs font-semibold uppercase tracking-widest mb-1.5"
              style={{ color: 'var(--color-muted)' }}
            >
              Equipment
            </label>
            <div className="flex flex-wrap gap-2">
              {EQUIPMENT_OPTIONS.map((eq) => (
                <button
                  key={eq}
                  onClick={() => setForm((f) => ({ ...f, equipment: eq }))}
                  className="text-xs px-3 py-1.5 rounded-full border font-medium transition-all capitalize"
                  style={
                    form.equipment === eq
                      ? { background: 'var(--color-lime)', borderColor: 'var(--color-lime)', color: 'var(--color-ink)' }
                      : { background: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-muted)' }
                  }
                >
                  {eq}
                </button>
              ))}
            </div>
          </div>

          {/* Instructions */}
          <div>
            <label
              className="block text-xs font-semibold uppercase tracking-widest mb-1.5"
              style={{ color: 'var(--color-muted)' }}
            >
              Instructions *
            </label>
            <textarea
              rows={3}
              placeholder="Describe how to perform the exercise with proper form…"
              value={form.instructions}
              onChange={(e) => setForm((f) => ({ ...f, instructions: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-canvas text-sm focus:outline-none focus:ring-2 focus:ring-lime/50 transition-shadow resize-none"
              style={{ color: 'var(--color-ink)' }}
            />
          </div>

          {error && (
            <p className="text-xs font-medium" style={{ color: 'var(--color-error)' }}>
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              onClick={handleSave}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{ background: 'var(--color-lime)', color: 'var(--color-ink)' }}
            >
              Save Exercise
            </button>
            <button
              onClick={() => {
                setOpen(false)
                setForm(INITIAL_FORM)
                setError('')
              }}
              className="px-4 py-2.5 rounded-xl text-sm font-medium border border-border hover:bg-canvas transition-all"
              style={{ color: 'var(--color-muted)' }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function ExerciseLibraryPage() {
  const { customExercises, addCustomExercise, generateTodaySession, getTodaySession, addSession, updateSession } =
    useWorkout()

  const [query, setQuery] = useState('')
  const [selectedMuscle, setSelectedMuscle] = useState<MuscleGroup | null>(null)
  const [selectedEquipment, setSelectedEquipment] = useState<EquipmentOption | null>(null)
  const [addedId, setAddedId] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const allExercises = useMemo(
    () => [...customExercises, ...EXERCISES],
    [customExercises],
  )

  const filtered = useMemo(() => {
    return allExercises.filter((ex) => {
      const matchName = !query.trim() || ex.name.toLowerCase().includes(query.toLowerCase())
      const matchMuscle = !selectedMuscle || ex.muscleGroup === selectedMuscle
      const matchEquip = !selectedEquipment || ex.equipment === selectedEquipment
      return matchName && matchMuscle && matchEquip
    })
  }, [allExercises, query, selectedMuscle, selectedEquipment])

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }, [])

  const handleAddToToday = useCallback(
    (exercise: Exercise) => {
      let session = getTodaySession()

      if (!session) {
        session = generateTodaySession()
      }

      if (!session) {
        // No split defined for today — create a bare session
        const newSession = {
          id: generateId(),
          date: new Date().toISOString().slice(0, 10),
          title: 'Today\'s Workout',
          exercises: [],
          completed: false,
          generatedFromSplit: false,
        }
        addSession(newSession)
        session = newSession
      }

      // Add the exercise to the session
      const workoutExercise = {
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        sets: [
          { setNumber: 1, reps: 8, weightKg: 0, completed: false },
          { setNumber: 2, reps: 8, weightKg: 0, completed: false },
          { setNumber: 3, reps: 8, weightKg: 0, completed: false },
        ],
      }

      updateSession(session.id, {
        exercises: [...session.exercises, workoutExercise],
      })

      setAddedId(exercise.id)
      showToast(`${exercise.name} added to today's session`)
      setTimeout(() => setAddedId(null), 2000)
    },
    [getTodaySession, generateTodaySession, addSession, updateSession, showToast],
  )

  const handleSaveCustom = useCallback(
    (exercise: Exercise) => {
      addCustomExercise(exercise)
      showToast(`"${exercise.name}" saved to your library`)
    },
    [addCustomExercise, showToast],
  )

  const clearFilters = useCallback(() => {
    setQuery('')
    setSelectedMuscle(null)
    setSelectedEquipment(null)
  }, [])

  const hasActiveFilters = query.trim() || selectedMuscle || selectedEquipment

  return (
    <div className="min-h-screen" style={{ background: 'var(--color-canvas)' }}>
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">

        {/* Page heading */}
        <header>
          <p
            className="text-xs font-semibold tracking-widest uppercase"
            style={{ color: 'var(--color-muted)' }}
          >
            Training
          </p>
          <h1
            className="font-display text-4xl font-semibold mt-1"
            style={{ color: 'var(--color-ink)' }}
          >
            Exercise Library
          </h1>
          <p className="text-base mt-2" style={{ color: 'var(--color-muted)' }}>
            Curated movements for every training goal.
          </p>
        </header>

        {/* Search + filters */}
        <div className="space-y-4">
          {/* Search bar */}
          <div className="relative">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4"
              style={{ color: 'var(--color-muted)' }}
            />
            <input
              type="text"
              placeholder="Search exercises…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-surface text-sm focus:outline-none focus:ring-2 focus:ring-lime/50 transition-shadow"
              style={{ color: 'var(--color-ink)' }}
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-border transition-colors"
              >
                <X className="w-3.5 h-3.5" style={{ color: 'var(--color-muted)' }} />
              </button>
            )}
          </div>

          {/* Muscle group filters */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-3.5 h-3.5" style={{ color: 'var(--color-muted)' }} />
              <span
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: 'var(--color-muted)' }}
              >
                Muscle Group
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {MUSCLE_GROUPS.map((mg) => (
                <button
                  key={mg}
                  onClick={() => setSelectedMuscle(selectedMuscle === mg ? null : mg)}
                  className="text-xs px-3 py-1.5 rounded-full border font-medium transition-all"
                  style={
                    selectedMuscle === mg
                      ? { background: 'var(--color-lime)', borderColor: 'var(--color-lime)', color: 'var(--color-ink)' }
                      : { background: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-muted)' }
                  }
                >
                  {MUSCLE_LABELS[mg]}
                </button>
              ))}
            </div>
          </div>

          {/* Equipment filters */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Dumbbell className="w-3.5 h-3.5" style={{ color: 'var(--color-muted)' }} />
              <span
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: 'var(--color-muted)' }}
              >
                Equipment
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {EQUIPMENT_OPTIONS.map((eq) => (
                <button
                  key={eq}
                  onClick={() => setSelectedEquipment(selectedEquipment === eq ? null : eq)}
                  className="text-xs px-3 py-1.5 rounded-full border font-medium capitalize transition-all"
                  style={
                    selectedEquipment === eq
                      ? { background: 'var(--color-lime)', borderColor: 'var(--color-lime)', color: 'var(--color-ink)' }
                      : { background: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-muted)' }
                  }
                >
                  {eq}
                </button>
              ))}
            </div>
          </div>

          {/* Active filter summary + clear */}
          {hasActiveFilters && (
            <div className="flex items-center justify-between">
              <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
                Showing <strong style={{ color: 'var(--color-ink)' }}>{filtered.length}</strong> exercise{filtered.length !== 1 ? 's' : ''}
              </p>
              <button
                onClick={clearFilters}
                className="text-xs font-medium flex items-center gap-1.5 hover:underline"
                style={{ color: 'var(--color-muted)' }}
              >
                <X className="w-3 h-3" />
                Clear filters
              </button>
            </div>
          )}
        </div>

        {/* Exercise grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <p className="font-display text-xl" style={{ color: 'var(--color-ink)' }}>
              No exercises found
            </p>
            <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
              Try a different search term or adjust your filters.
            </p>
            <button
              onClick={clearFilters}
              className="text-sm font-medium underline"
              style={{ color: 'var(--color-muted)' }}
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((exercise) => (
              <ExerciseCard
                key={exercise.id}
                exercise={exercise}
                onAddToToday={handleAddToToday}
                addedId={addedId}
              />
            ))}
          </div>
        )}

        {/* Custom exercise form */}
        <CustomExerciseForm onSave={handleSaveCustom} />

        {/* Bottom spacer for mobile nav */}
        <div className="h-16" />
      </div>

      {/* Toast notification */}
      {toast && (
        <div
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl shadow-lg border border-border text-sm font-medium whitespace-nowrap"
          style={{ background: 'var(--color-surface)', color: 'var(--color-ink)' }}
        >
          <span
            className="inline-block w-2 h-2 rounded-full mr-2.5 align-middle"
            style={{ background: 'var(--color-lime)' }}
          />
          {toast}
        </div>
      )}
    </div>
  )
}
