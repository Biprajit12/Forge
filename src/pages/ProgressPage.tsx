import { useState } from 'react'
import { Flame, Trophy, Dumbbell, Plus } from 'lucide-react'
import { useProgress } from '../contexts/ProgressContext'
import { useWorkout } from '../contexts/WorkoutContext'
import { WeightChart } from '../components/progress/WeightChart'
import { ConsistencyChart } from '../components/progress/ConsistencyChart'
import { LogWeightModal } from '../components/progress/LogWeightModal'
import { Button } from '../components/ui/Button'

type DayRange = 30 | 60 | 90

interface StatCardProps {
  label: string
  value: number | string
  unit?: string
  icon?: React.ReactNode
  accent?: boolean
}

function StatCard({ label, value, unit, icon, accent }: StatCardProps) {
  return (
    <div className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted uppercase tracking-wider">{label}</span>
        {icon && (
          <span className={accent ? 'text-lime' : 'text-muted'}>{icon}</span>
        )}
      </div>
      <div className="flex items-end gap-1.5">
        <span className="font-display text-4xl font-semibold text-ink leading-none">{value}</span>
        {unit && <span className="text-sm text-muted mb-0.5">{unit}</span>}
      </div>
    </div>
  )
}

export function ProgressPage() {
  const { weightLog, getStreak, getLongestStreak, getWeeklyConsistency } = useProgress()
  const { sessions, weeklySplit } = useWorkout()
  const [daysToShow, setDaysToShow] = useState<DayRange>(90)
  const [logModalOpen, setLogModalOpen] = useState(false)

  const completedSessions = sessions.filter((s) => s.completed)

  // Determine daysPerWeek from weeklySplit
  const daysPerWeek = Object.values(weeklySplit).filter(
    (groups) => groups.length > 0,
  ).length

  const currentStreak = getStreak(sessions)
  const longestStreak = getLongestStreak(sessions)
  const totalWorkouts = completedSessions.length
  const weeklyConsistency = getWeeklyConsistency(sessions, daysPerWeek)
  const thisWeek = weeklyConsistency[weeklyConsistency.length - 1]

  const dayRanges: DayRange[] = [30, 60, 90]

  return (
    <div className="flex-1 min-h-0 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
        {/* Page heading */}
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink">Progress</h1>
          <p className="text-muted text-sm mt-1">Track your streaks, weight, and consistency.</p>
        </div>

        {/* Streak & Stats row */}
        <section aria-label="Streak and stats">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label="Current Streak"
              value={currentStreak}
              unit="days"
              icon={<Flame className="size-5" />}
              accent
            />
            <StatCard
              label="Longest Streak"
              value={longestStreak}
              unit="days"
              icon={<Trophy className="size-5" />}
            />
            <StatCard
              label="Total Workouts"
              value={totalWorkouts}
              icon={<Dumbbell className="size-5" />}
            />
          </div>
        </section>

        {/* Body Weight Chart */}
        <section aria-label="Body weight">
          <div className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <h2 className="font-display text-xl text-ink">Body Weight</h2>
              {/* Date range pills */}
              <div className="flex gap-1.5 bg-canvas border border-border rounded-full p-1">
                {dayRanges.map((d) => (
                  <button
                    key={d}
                    onClick={() => setDaysToShow(d)}
                    className={[
                      'px-3 py-1 rounded-full text-xs font-semibold transition-colors',
                      daysToShow === d
                        ? 'bg-lime text-ink'
                        : 'text-muted hover:text-ink',
                    ].join(' ')}
                  >
                    {d}d
                  </button>
                ))}
              </div>
            </div>

            <WeightChart entries={weightLog} daysToShow={daysToShow} />

            <div className="pt-1 border-t border-border">
              <Button
                variant="outline"
                size="sm"
                className="w-full sm:w-auto gap-1.5"
                onClick={() => setLogModalOpen(true)}
              >
                <Plus className="size-4" />
                Log today's weight
              </Button>
            </div>
          </div>
        </section>

        {/* Consistency Chart */}
        <section aria-label="Training consistency">
          <div className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-4">
            <h2 className="font-display text-xl text-ink">Weekly Consistency</h2>

            <ConsistencyChart weeks={weeklyConsistency} />

            {/* This week summary */}
            {thisWeek && (
              <div className="pt-2 border-t border-border flex items-center justify-between text-sm">
                <span className="text-muted">This week</span>
                <span className="font-semibold text-ink">
                  {thisWeek.sessionsCompleted} / {thisWeek.sessionsTarget} sessions
                  <span className="ml-2 text-lime font-bold">{thisWeek.consistencyPct}%</span>
                </span>
              </div>
            )}
          </div>
        </section>
      </div>

      <LogWeightModal open={logModalOpen} onClose={() => setLogModalOpen(false)} />
    </div>
  )
}
