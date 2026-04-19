import { useNavigate } from 'react-router-dom'
import { Dumbbell, Utensils, TrendingUp, BookOpen, Flame, Target } from 'lucide-react'
import { useWorkout } from '../contexts/WorkoutContext'
import { getItem, KEYS } from '../lib/localStorage'
import type { NutritionTargets } from '../types'
import type { DailyLog } from '../types/diet.types'
import { TodaysFocus } from '../components/dashboard/TodaysFocus'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getTodayDate(): string {
  return new Date().toISOString().slice(0, 10)
}

function formatDate(iso: string): string {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

function getGreeting(): string {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

function getTodayConsumed(): { calories: number; protein: number } {
  const today = getTodayDate()
  const logs = getItem<Record<string, DailyLog>>(KEYS.DIET_LOGS, {})
  const log = logs[today]
  if (!log) return { calories: 0, protein: 0 }

  let calories = 0
  let protein = 0
  for (const entries of Object.values(log.meals)) {
    for (const entry of entries) {
      calories += entry.calories
      protein += entry.protein
    }
  }
  return { calories: Math.round(calories), protein: Math.round(protein) }
}

function clamp(val: number, min: number, max: number) {
  return Math.min(Math.max(val, min), max)
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-surface border border-border rounded-xl p-6 shadow-sm ${className}`}>
      {children}
    </div>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-widest text-muted mb-4">
      {children}
    </p>
  )
}

// ---------------------------------------------------------------------------
// Today's Workout Card
// ---------------------------------------------------------------------------

function TodayWorkoutCard() {
  const {
    getTodaySession,
    generateTodaySession,
    generateAITodaySession,
    aiGenerating,
    aiError,
    weeklySplit,
  } = useWorkout()
  const session = getTodaySession()

  const completedSets = session
    ? session.exercises.reduce(
        (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
        0
      )
    : 0
  const totalSets = session
    ? session.exercises.reduce((acc, ex) => acc + ex.sets.length, 0)
    : 0
  const pct = totalSets > 0 ? Math.round((completedSets / totalSets) * 100) : 0

  const dayIndex = new Date().getDay()
  const todayGroups = weeklySplit[dayIndex] ?? []
  const groupLabel = todayGroups
    .map((g) => g.charAt(0).toUpperCase() + g.slice(1).replace('_', ' '))
    .join(' & ')

  return (
    <Card>
      <div className="flex items-start justify-between mb-5">
        <div>
          <SectionLabel>Today's Workout</SectionLabel>
          {todayGroups.length > 0 && (
            <p className="text-xs text-muted mb-3 -mt-2">
              Adaptive AI Coach: use the dark button below when you have no session yet, or Rebuild after.
            </p>
          )}
          {session ? (
            <h2 className="font-display text-xl text-ink">{session.title}</h2>
          ) : (
            <h2 className="font-display text-xl text-ink">{groupLabel} Day</h2>
          )}
        </div>
        {session && (
          <span
            className={`text-sm font-semibold px-3 py-1 rounded-full ${
              pct === 100
                ? 'bg-lime text-ink'
                : 'bg-surface border border-border text-muted'
            }`}
          >
            {pct}% complete
          </span>
        )}
      </div>

      {session?.coachNote && (
        <div className="mb-4 flex gap-3 items-start bg-lime/10 border border-lime/40 rounded-lg p-3">
          <span className="inline-block w-2 h-2 mt-2 rounded-full bg-lime flex-shrink-0" />
          <p className="text-sm text-ink leading-relaxed">
            <span className="font-semibold">Coach note · </span>
            {session.coachNote}
          </p>
        </div>
      )}

      {session && todayGroups.length > 0 && (
        <div className="mb-4">
          <button
            type="button"
            onClick={() => void generateAITodaySession()}
            disabled={aiGenerating}
            className="inline-flex items-center gap-2 border border-lime/60 text-ink text-sm font-semibold px-4 py-2 rounded-full hover:bg-lime/15 transition-colors disabled:opacity-50"
          >
            <span className="inline-block w-2 h-2 rounded-full bg-lime" />
            {aiGenerating ? 'Coach is thinking…' : 'AI Coach: Rebuild my session'}
          </button>
          <p className="text-xs text-muted mt-2">
            Replaces today&apos;s plan using your goal, history, and today&apos;s muscle groups. Requires the API server running (
            <code className="text-[0.7rem]">npm run dev:full</code> or <code className="text-[0.7rem]">npm run server</code>
            ).
          </p>
        </div>
      )}

      {session ? (
        <div className="space-y-3">
          {session.exercises.map((ex) => {
            const done = ex.sets.filter((s) => s.completed).length
            const total = ex.sets.length
            const exPct = total > 0 ? (done / total) * 100 : 0
            return (
              <div
                key={ex.exerciseId}
                className="flex items-center justify-between py-2 border-b border-border last:border-0"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      exPct === 100 ? 'bg-lime' : 'bg-border'
                    }`}
                  />
                  <span
                    className={`text-sm font-medium ${
                      exPct === 100 ? 'text-muted line-through' : 'text-ink'
                    }`}
                  >
                    {ex.exerciseName}
                  </span>
                </div>
                <span className="text-xs text-muted">
                  {done}/{total} sets
                </span>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-start gap-4 mt-2">
          <p className="text-sm text-muted">
            Scheduled: <span className="text-ink font-medium">{groupLabel}</span>
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void generateAITodaySession()}
              disabled={aiGenerating}
              className="inline-flex items-center gap-2 bg-ink text-canvas text-sm font-semibold px-5 py-2.5 rounded-full hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              <span className="inline-block w-2 h-2 rounded-full bg-lime animate-pulse" />
              {aiGenerating ? 'Coach is thinking…' : 'AI Coach: Build my session'}
            </button>
            <button
              onClick={generateTodaySession}
              className="inline-flex items-center gap-2 border border-border text-ink text-sm font-medium px-5 py-2.5 rounded-full hover:bg-surface transition-colors"
            >
              <Dumbbell className="w-4 h-4" />
              Quick generate
            </button>
          </div>
          {aiError && (
            <p className="text-xs text-[oklch(55%_0.2_25)]">{aiError}</p>
          )}
        </div>
      )}
    </Card>
  )
}

// ---------------------------------------------------------------------------
// Macro Summary Card
// ---------------------------------------------------------------------------

function MacroSummaryCard() {
  const targets = getItem<NutritionTargets | null>(KEYS.TARGETS, null)
  const consumed = getTodayConsumed()

  const calTarget = targets?.calorieTarget ?? 2000
  const protTarget = targets?.proteinGrams ?? 150

  const calPct = clamp(Math.round((consumed.calories / calTarget) * 100), 0, 100)
  const protPct = clamp(Math.round((consumed.protein / protTarget) * 100), 0, 100)

  return (
    <Card>
      <SectionLabel>Today's Nutrition</SectionLabel>
      <div className="space-y-5">
        {/* Calories */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-muted" />
              <span className="text-sm font-medium text-ink">Calories</span>
            </div>
            <span className="text-sm text-muted">
              <span className="text-ink font-semibold">{consumed.calories}</span>
              {' / '}
              {calTarget} kcal
            </span>
          </div>
          <div className="h-2 bg-border rounded-full overflow-hidden">
            <div
              className="h-full bg-lime rounded-full transition-all duration-500"
              style={{ width: `${calPct}%` }}
            />
          </div>
        </div>

        {/* Protein */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1.5">
              <Target className="w-4 h-4 text-muted" />
              <span className="text-sm font-medium text-ink">Protein</span>
            </div>
            <span className="text-sm text-muted">
              <span className="text-ink font-semibold">{consumed.protein}g</span>
              {' / '}
              {protTarget}g
            </span>
          </div>
          <div className="h-2 bg-border rounded-full overflow-hidden">
            <div
              className="h-full bg-lime rounded-full transition-all duration-500"
              style={{ width: `${protPct}%` }}
            />
          </div>
        </div>
      </div>
    </Card>
  )
}

// ---------------------------------------------------------------------------
// Quick Stats Card
// ---------------------------------------------------------------------------

function QuickStatsCard() {
  const { sessions } = useWorkout()

  // Streak: count consecutive completed days ending today
  const today = new Date()
  let streak = 0
  for (let i = 0; i < 365; i++) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const iso = d.toISOString().slice(0, 10)
    const found = sessions.find((s) => s.date === iso && s.completed)
    if (found) {
      streak++
    } else if (i === 0) {
      // Today might not have a completed session yet — keep going
      continue
    } else {
      break
    }
  }

  // Workouts this week
  const weekAgo = new Date()
  weekAgo.setDate(weekAgo.getDate() - 7)
  const weeklyCount = sessions.filter((s) => {
    return s.completed && new Date(s.date) >= weekAgo
  }).length

  const stats = [
    { label: 'Day Streak', value: streak },
    { label: 'This Week', value: weeklyCount },
    { label: 'Total Sessions', value: sessions.length },
  ]

  return (
    <Card>
      <SectionLabel>Quick Stats</SectionLabel>
      <div className="grid grid-cols-3 gap-4">
        {stats.map(({ label, value }) => (
          <div key={label} className="text-center">
            <p className="font-display text-3xl text-ink">{value}</p>
            <p className="text-xs text-muted mt-1">{label}</p>
          </div>
        ))}
      </div>
    </Card>
  )
}

// ---------------------------------------------------------------------------
// Quick Actions Card
// ---------------------------------------------------------------------------

function QuickActionsCard() {
  const navigate = useNavigate()

  const actions = [
    { label: 'Log a meal', icon: Utensils, path: '/diet' },
    { label: 'Add weight', icon: TrendingUp, path: '/progress' },
    { label: 'Browse exercises', icon: BookOpen, path: '/library' },
  ]

  return (
    <Card>
      <SectionLabel>Quick Actions</SectionLabel>
      <div className="flex flex-wrap gap-3">
        {actions.map(({ label, icon: Icon, path }) => (
          <button
            key={path}
            onClick={() => navigate(path)}
            className="inline-flex items-center gap-2 border border-border text-ink text-sm font-medium px-4 py-2.5 rounded-full hover:border-lime hover:text-lime transition-colors"
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>
    </Card>
  )
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function DashboardPage() {
  const today = getTodayDate()

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-4xl text-ink">
          {getGreeting()}, Athlete
        </h1>
        <p className="text-muted mt-1 text-sm">{formatDate(today)}</p>
      </div>

      <TodaysFocus />

      {/* Grid layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Today's workout — full width */}
        <div className="md:col-span-2">
          <TodayWorkoutCard />
        </div>

        {/* Macros — half */}
        <MacroSummaryCard />

        {/* Stats — half */}
        <QuickStatsCard />

        {/* Quick actions — full width */}
        <div className="md:col-span-2">
          <QuickActionsCard />
        </div>
      </div>
    </div>
  )
}
