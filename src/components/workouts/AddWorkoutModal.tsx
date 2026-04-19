import { useState, useMemo } from 'react'
import { X, Plus, Trash2, Search } from 'lucide-react'
import { EXERCISES } from '../../data/exercises'
import { useWorkout } from '../../contexts/WorkoutContext'
import type { WorkoutExercise, WorkoutSet } from '../../types'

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

function makeDefaultSet(n: number): WorkoutSet {
  return { setNumber: n, reps: 8, weightKg: 0, completed: false }
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface AddWorkoutModalProps {
  onClose: () => void
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function AddWorkoutModal({ onClose }: AddWorkoutModalProps) {
  const { addSession, customExercises } = useWorkout()

  const [title, setTitle] = useState('')
  const [date, setDate] = useState(todayISO())
  const [query, setQuery] = useState('')
  const [exercises, setExercises] = useState<WorkoutExercise[]>([])

  const allExercises = useMemo(
    () => [...EXERCISES, ...customExercises],
    [customExercises]
  )

  const filteredExercises = useMemo(() => {
    const q = query.toLowerCase()
    return allExercises.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.muscleGroup.toLowerCase().includes(q)
    )
  }, [allExercises, query])

  // -------------------------------------------------------------------------
  // Exercise management
  // -------------------------------------------------------------------------

  function addExercise(ex: (typeof allExercises)[0]) {
    // Avoid duplicates
    if (exercises.some((e) => e.exerciseId === ex.id)) return
    setExercises((prev) => [
      ...prev,
      {
        exerciseId: ex.id,
        exerciseName: ex.name,
        sets: [makeDefaultSet(1), makeDefaultSet(2), makeDefaultSet(3)],
      },
    ])
    setQuery('')
  }

  function removeExercise(idx: number) {
    setExercises((prev) => prev.filter((_, i) => i !== idx))
  }

  function addSet(exIdx: number) {
    setExercises((prev) =>
      prev.map((ex, i) => {
        if (i !== exIdx) return ex
        const next = ex.sets.length + 1
        return { ...ex, sets: [...ex.sets, makeDefaultSet(next)] }
      })
    )
  }

  function removeSet(exIdx: number, setIdx: number) {
    setExercises((prev) =>
      prev.map((ex, i) => {
        if (i !== exIdx) return ex
        const sets = ex.sets
          .filter((_, si) => si !== setIdx)
          .map((s, si) => ({ ...s, setNumber: si + 1 }))
        return { ...ex, sets }
      })
    )
  }

  function updateSet(
    exIdx: number,
    setIdx: number,
    field: 'reps' | 'weightKg',
    raw: string
  ) {
    const val = parseFloat(raw) || 0
    setExercises((prev) =>
      prev.map((ex, i) => {
        if (i !== exIdx) return ex
        const sets = ex.sets.map((s, si) =>
          si === setIdx ? { ...s, [field]: val } : s
        )
        return { ...ex, sets }
      })
    )
  }

  // -------------------------------------------------------------------------
  // Save
  // -------------------------------------------------------------------------

  function handleSave() {
    if (!title.trim()) return
    addSession({
      id: uuid(),
      date,
      title: title.trim(),
      exercises,
      completed: false,
      generatedFromSplit: false,
    })
    onClose()
  }

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
      <div className="bg-surface border border-border rounded-xl p-6 max-w-lg w-full shadow-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl text-ink">Add Workout</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-border transition-colors text-muted hover:text-ink"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 space-y-5 pr-1">
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest text-muted mb-1.5">
              Workout Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Push Day"
              className="w-full bg-canvas border border-border rounded-lg px-4 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:border-lime transition-colors"
            />
          </div>

          {/* Date */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest text-muted mb-1.5">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-canvas border border-border rounded-lg px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-lime transition-colors"
            />
          </div>

          {/* Exercise search */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest text-muted mb-1.5">
              Add Exercises
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search exercises..."
                className="w-full bg-canvas border border-border rounded-lg pl-9 pr-4 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:border-lime transition-colors"
              />
            </div>

            {/* Dropdown */}
            {query.length > 0 && (
              <div className="mt-1 border border-border rounded-lg bg-canvas shadow-lg overflow-hidden max-h-48 overflow-y-auto">
                {filteredExercises.length === 0 ? (
                  <p className="text-sm text-muted px-4 py-3">No exercises found</p>
                ) : (
                  filteredExercises.map((ex) => {
                    const alreadyAdded = exercises.some(
                      (e) => e.exerciseId === ex.id
                    )
                    return (
                      <button
                        key={ex.id}
                        onClick={() => addExercise(ex)}
                        disabled={alreadyAdded}
                        className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-surface text-left disabled:opacity-40 transition-colors"
                      >
                        <div>
                          <p className="text-sm font-medium text-ink">{ex.name}</p>
                          <p className="text-xs text-muted capitalize">
                            {ex.muscleGroup.replace('_', ' ')} · {ex.equipment}
                          </p>
                        </div>
                        {!alreadyAdded && (
                          <Plus className="w-4 h-4 text-lime flex-shrink-0" />
                        )}
                      </button>
                    )
                  })
                )}
              </div>
            )}
          </div>

          {/* Exercise list */}
          {exercises.length > 0 && (
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted">
                Exercises ({exercises.length})
              </p>
              {exercises.map((ex, exIdx) => (
                <div
                  key={ex.exerciseId}
                  className="border border-border rounded-lg p-4 space-y-3"
                >
                  {/* Exercise header */}
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-ink">{ex.exerciseName}</p>
                    <button
                      onClick={() => removeExercise(exIdx)}
                      className="p-1 rounded hover:bg-border text-muted hover:text-error transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Sets table header */}
                  <div className="grid grid-cols-[2rem_1fr_1fr_1.5rem] gap-2 text-xs text-muted font-medium">
                    <span>Set</span>
                    <span>Reps</span>
                    <span>Weight (kg)</span>
                    <span />
                  </div>

                  {/* Sets */}
                  {ex.sets.map((set, setIdx) => (
                    <div
                      key={setIdx}
                      className="grid grid-cols-[2rem_1fr_1fr_1.5rem] gap-2 items-center"
                    >
                      <span className="text-xs text-muted font-mono">{set.setNumber}</span>
                      <input
                        type="number"
                        min={0}
                        value={set.reps}
                        onChange={(e) =>
                          updateSet(exIdx, setIdx, 'reps', e.target.value)
                        }
                        className="bg-canvas border border-border rounded-md px-2 py-1.5 text-sm text-ink focus:outline-none focus:border-lime w-full"
                      />
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={set.weightKg}
                        onChange={(e) =>
                          updateSet(exIdx, setIdx, 'weightKg', e.target.value)
                        }
                        className="bg-canvas border border-border rounded-md px-2 py-1.5 text-sm text-ink focus:outline-none focus:border-lime w-full"
                      />
                      <button
                        onClick={() => removeSet(exIdx, setIdx)}
                        className="text-muted hover:text-error transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}

                  <button
                    onClick={() => addSet(exIdx)}
                    className="text-xs text-lime font-semibold hover:opacity-80 transition-opacity flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add set
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-border">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-full border border-border text-sm font-medium text-ink hover:bg-border transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!title.trim()}
            className="px-5 py-2.5 rounded-full bg-lime text-ink text-sm font-semibold hover:opacity-90 disabled:opacity-40 transition-opacity"
          >
            Save Workout
          </button>
        </div>
      </div>
    </div>
  )
}
