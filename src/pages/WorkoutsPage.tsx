import { useState } from 'react'
import {
  Dumbbell,
  Plus,
  Check,
  Calendar,
  ChevronRight,
  Clock,
} from 'lucide-react'
import { useWorkout } from '../contexts/WorkoutContext'
import type { WorkoutSession } from '../types'
import AddWorkoutModal from '../components/workouts/AddWorkoutModal'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDateFull(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatMonthYear(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })
}

function getMonthKey(iso: string): string {
  return iso.slice(0, 7) // YYYY-MM
}

function groupByMonth(
  sessions: WorkoutSession[]
): Map<string, WorkoutSession[]> {
  const map = new Map<string, WorkoutSession[]>()
  const sorted = [...sessions].sort((a, b) => b.date.localeCompare(a.date))
  for (const session of sorted) {
    const key = getMonthKey(session.date)
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(session)
  }
  return map
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function SetRow({
  setNumber,
  reps,
  weightKg,
  completed,
  onToggle,
}: {
  setNumber: number
  reps: number
  weightKg: number
  completed: boolean
  onToggle: () => void
}) {
  return (
    <div
      className={`grid grid-cols-[2.5rem_1fr_1fr_2rem] gap-3 items-center py-2 px-3 rounded-lg ${
        completed ? 'bg-lime/10' : 'bg-canvas'
      }`}
    >
      <span
        className={`text-xs font-mono font-medium ${
          completed ? 'text-muted line-through' : 'text-muted'
        }`}
      >
        {setNumber}
      </span>
      <span
        className={`text-sm ${
          completed ? 'text-muted line-through' : 'text-ink'
        }`}
      >
        {reps} reps
      </span>
      <span
        className={`text-sm ${
          completed ? 'text-muted line-through' : 'text-ink'
        }`}
      >
        {weightKg > 0 ? `${weightKg} kg` : 'bodyweight'}
      </span>
      <button
        onClick={onToggle}
        className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${
          completed
            ? 'bg-lime border-lime text-ink'
            : 'border-border hover:border-lime'
        }`}
      >
        {completed && <Check className="w-3 h-3" />}
      </button>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Today's Session Full Card
// ---------------------------------------------------------------------------

function TodaySessionCard({ session }: { session: WorkoutSession }) {
  const { toggleSetComplete, generateAITodaySession, aiGenerating } = useWorkout()

  const totalSets = session.exercises.reduce((a, ex) => a + ex.sets.length, 0)
  const doneSets = session.exercises.reduce(
    (a, ex) => a + ex.sets.filter((s) => s.completed).length,
    0
  )
  const pct = totalSets > 0 ? Math.round((doneSets / totalSets) * 100) : 0

  return (
    <div className="bg-surface border border-border rounded-xl p-6 shadow-sm">
      {/* Card header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted mb-1">
            Today
          </p>
          <h2 className="font-display text-2xl text-ink">{session.title}</h2>
        </div>
        <span
          className={`text-sm font-semibold px-3 py-1 rounded-full ${
            pct === 100
              ? 'bg-lime text-ink'
              : 'bg-surface border border-border text-muted'
          }`}
        >
          {pct}%
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-border rounded-full overflow-hidden mb-6">
        <div
          className="h-full bg-lime rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>

      {session.coachNote && (
        <div className="mb-6 flex gap-3 items-start rounded-lg border border-lime/40 bg-lime/10 p-3">
          <span className="mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full bg-lime" />
          <p className="text-sm leading-relaxed text-ink">
            <span className="font-semibold">Coach note · </span>
            {session.coachNote}
          </p>
        </div>
      )}

      {/* Exercises */}
      <div className="space-y-6">
        {session.exercises.map((ex, exIdx) => {
          const exDone = ex.sets.filter((s) => s.completed).length
          return (
            <div key={ex.exerciseId}>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-ink">{ex.exerciseName}</h3>
                <span className="text-xs text-muted">
                  {exDone}/{ex.sets.length} sets
                </span>
              </div>

              {/* Set header */}
              <div className="grid grid-cols-[2.5rem_1fr_1fr_2rem] gap-3 px-3 mb-1">
                <span className="text-xs text-muted">Set</span>
                <span className="text-xs text-muted">Reps</span>
                <span className="text-xs text-muted">Weight</span>
                <span />
              </div>

              <div className="space-y-1">
                {ex.sets.map((set, setIdx) => (
                  <SetRow
                    key={setIdx}
                    setNumber={set.setNumber}
                    reps={set.reps}
                    weightKg={set.weightKg}
                    completed={set.completed}
                    onToggle={() =>
                      toggleSetComplete(session.id, exIdx, setIdx)
                    }
                  />
                ))}
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-6 border-t border-border pt-4">
        <button
          type="button"
          onClick={() => void generateAITodaySession()}
          disabled={aiGenerating}
          className="inline-flex items-center gap-2 rounded-full border border-lime/60 px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-lime/15 disabled:opacity-50"
        >
          <span className="inline-block h-2 w-2 rounded-full bg-lime" />
          {aiGenerating ? 'Coach is thinking…' : 'AI Coach: Rebuild my session'}
        </button>
        <p className="mt-2 text-xs text-muted">
          Same adaptive coach as the Dashboard. Run <code className="text-[0.7rem]">npm run server</code> with{' '}
          <code className="text-[0.7rem]">GROQ_API_KEY</code> in <code className="text-[0.7rem]">.env</code>.
        </p>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// History session card
// ---------------------------------------------------------------------------

function HistoryCard({
  session,
  onExpand,
  expanded,
}: {
  session: WorkoutSession
  onExpand: () => void
  expanded: boolean
}) {
  const totalSets = session.exercises.reduce((a, ex) => a + ex.sets.length, 0)
  const doneSets = session.exercises.reduce(
    (a, ex) => a + ex.sets.filter((s) => s.completed).length,
    0
  )
  const pct = totalSets > 0 ? Math.round((doneSets / totalSets) * 100) : 0

  return (
    <div className="bg-surface border border-border rounded-xl overflow-hidden shadow-sm">
      <button
        onClick={onExpand}
        className="w-full flex items-center justify-between p-4 hover:bg-border/30 transition-colors text-left"
      >
        <div className="flex items-center gap-4">
          {/* Completion indicator */}
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
              session.completed ? 'bg-lime' : 'bg-border'
            }`}
          >
            {session.completed ? (
              <Check className="w-5 h-5 text-ink" />
            ) : (
              <Dumbbell className="w-5 h-5 text-muted" />
            )}
          </div>

          <div>
            <p className="text-sm font-semibold text-ink">{session.title}</p>
            <div className="flex items-center gap-3 mt-0.5">
              <span className="text-xs text-muted flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {formatDateFull(session.date)}
              </span>
              {session.durationMinutes && (
                <span className="text-xs text-muted flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {session.durationMinutes} min
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-muted">{session.exercises.length} exercises</p>
            <p className="text-xs font-semibold text-ink">{pct}% done</p>
          </div>
          <ChevronRight
            className={`w-4 h-4 text-muted transition-transform ${expanded ? 'rotate-90' : ''}`}
          />
        </div>
      </button>

      {/* Expanded details */}
      {expanded && (
        <div className="px-4 pb-4 border-t border-border pt-4 space-y-2">
          {session.exercises.map((ex) => {
            const done = ex.sets.filter((s) => s.completed).length
            return (
              <div key={ex.exerciseId} className="flex items-center justify-between py-1">
                <span className="text-sm text-ink">{ex.exerciseName}</span>
                <span className="text-xs text-muted">
                  {done}/{ex.sets.length} sets
                </span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function WorkoutsPage() {
  const {
    sessions,
    getTodaySession,
    generateTodaySession,
    generateAITodaySession,
    aiGenerating,
    aiError,
    weeklySplit,
  } = useWorkout()
  const [showModal, setShowModal] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const todayISO = new Date().toISOString().slice(0, 10)
  const todaySession = getTodaySession()

  // Past sessions = everything except today
  const pastSessions = sessions.filter((s) => s.date !== todayISO)
  const grouped = groupByMonth(pastSessions)

  const dayIndex = new Date().getDay()
  const todayGroups = weeklySplit[dayIndex] ?? []
  const groupLabel = todayGroups
    .map((g) => g.charAt(0).toUpperCase() + g.slice(1).replace('_', ' '))
    .join(' & ')

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-4xl text-ink">Training</h1>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 border border-lime text-lime text-sm font-semibold px-5 py-2.5 rounded-full hover:bg-lime hover:text-ink transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Workout
        </button>
      </div>

      {/* Today's session */}
      <section className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted mb-3">
          Today's Session
        </p>

        {todaySession ? (
          <TodaySessionCard session={todaySession} />
        ) : (
          <div className="bg-surface border border-border rounded-xl p-8 text-center">
            <Dumbbell className="w-10 h-10 text-muted mx-auto mb-4" />
            <p className="font-display text-xl text-ink mb-1">{groupLabel} Day</p>
            <p className="text-sm text-muted mb-6">
              Use the adaptive AI coach (uses your goal + history) or a quick template from your split.
            </p>
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => void generateAITodaySession()}
                disabled={aiGenerating}
                className="inline-flex items-center gap-2 bg-ink text-canvas text-sm font-semibold px-6 py-3 rounded-full hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                <span className="inline-block h-2 w-2 rounded-full bg-lime animate-pulse" />
                {aiGenerating ? 'Coach is thinking…' : 'AI Coach: Build my session'}
              </button>
              <button
                type="button"
                onClick={generateTodaySession}
                className="inline-flex items-center gap-2 border border-border text-ink text-sm font-semibold px-6 py-3 rounded-full hover:bg-border/40 transition-colors"
              >
                <Dumbbell className="w-4 h-4" />
                Quick generate
              </button>
            </div>
            {aiError && (
              <p className="mt-4 text-xs text-[oklch(55%_0.2_25)] max-w-md mx-auto">{aiError}</p>
            )}
          </div>
        )}
      </section>

      {/* Past workouts */}
      {pastSessions.length > 0 && (
        <section>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted mb-4">
            Past Workouts
          </p>

          <div className="space-y-8">
            {Array.from(grouped.entries()).map(([monthKey, monthSessions]) => (
              <div key={monthKey}>
                {/* Month header */}
                <p className="text-sm font-semibold text-ink mb-3 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-muted" />
                  {formatMonthYear(monthKey + '-01')}
                </p>

                <div className="space-y-2">
                  {monthSessions.map((session) => (
                    <HistoryCard
                      key={session.id}
                      session={session}
                      expanded={expandedId === session.id}
                      onExpand={() =>
                        setExpandedId(
                          expandedId === session.id ? null : session.id
                        )
                      }
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Empty state for no history */}
      {sessions.length === 0 && (
        <div className="text-center py-16 text-muted">
          <Dumbbell className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p className="font-display text-lg text-ink mb-1">No workouts yet</p>
          <p className="text-sm">
            Generate today's session or add one manually.
          </p>
        </div>
      )}

      {/* Modal */}
      {showModal && <AddWorkoutModal onClose={() => setShowModal(false)} />}
    </div>
  )
}
