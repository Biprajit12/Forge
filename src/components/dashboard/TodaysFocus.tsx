import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Sparkles, ArrowRight } from 'lucide-react'
import { useWorkout } from '../../contexts/WorkoutContext'
import { useDiet } from '../../contexts/DietContext'
import { useProgress } from '../../contexts/ProgressContext'
import { getItem, KEYS } from '../../lib/localStorage'
import { getCoachActions } from '../../lib/coach'
import type { NutritionTargets } from '../../types'

function getTodayDate(): string {
  return new Date().toISOString().slice(0, 10)
}

export function TodaysFocus() {
  const navigate = useNavigate()
  const { sessions, getTodaySession, weeklySplit } = useWorkout()
  const { getTodayTotals } = useDiet()
  const { weightLog, getWeeklyConsistency } = useProgress()

  const actions = useMemo(() => {
    const today = getTodayDate()
    const hour = new Date().getHours()
    const todaySession = getTodaySession()
    const dayIndex = new Date().getDay()
    const scheduledMuscleGroups = weeklySplit[dayIndex] ?? []
    const daysPerWeek = Object.values(weeklySplit).filter((g) => g.length > 0).length
    const targets = getItem<NutritionTargets | null>(KEYS.TARGETS, null)
    const todayDietTotals = getTodayTotals()
    const weeklyConsistency = getWeeklyConsistency(sessions, daysPerWeek)
    const lastWeek = weeklyConsistency[weeklyConsistency.length - 1]

    return getCoachActions({
      hour,
      today,
      todaySession,
      scheduledMuscleGroups,
      targets,
      todayDietTotals,
      weightLog,
      sessions,
      daysPerWeek,
      lastWeekConsistencyPct: lastWeek?.consistencyPct ?? null,
    })
  }, [sessions, getTodaySession, weeklySplit, getTodayTotals, weightLog, getWeeklyConsistency])

  const primary = actions[0]

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="rounded-2xl border border-lime/30 bg-gradient-to-br from-lime/15 via-surface to-surface p-6 shadow-sm mb-6"
      aria-labelledby="todays-focus-heading"
    >
      <div className="flex items-start gap-3 mb-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lime/25 text-ink">
          <Sparkles className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <p id="todays-focus-heading" className="font-display text-xl font-semibold text-ink">
            Today&apos;s focus
          </p>
          <p className="text-sm text-muted mt-0.5">
            Rule-based coach — next best actions from your training and nutrition data.
          </p>
        </div>
      </div>

      {primary && (
        <button
          type="button"
          onClick={() => navigate(primary.path)}
          className="w-full text-left rounded-xl border border-border bg-canvas/80 hover:border-lime/50 transition-colors p-4 mb-4 group"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-lime mb-1">Top priority</p>
          <p className="font-semibold text-ink group-hover:text-lime transition-colors flex items-center justify-between gap-2">
            {primary.title}
            <ArrowRight className="h-4 w-4 shrink-0 opacity-60 group-hover:opacity-100" />
          </p>
          <p className="text-sm text-muted mt-2 leading-relaxed">{primary.reason}</p>
        </button>
      )}

      {actions.length > 1 && (
        <ul className="space-y-2">
          {actions.slice(1).map((a, i) => (
            <motion.li
              key={a.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, delay: 0.06 * (i + 1), ease: 'easeOut' }}
            >
              <button
                type="button"
                onClick={() => navigate(a.path)}
                className="w-full flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-border/40 transition-colors"
              >
                <span className="text-ink font-medium">{a.title}</span>
                <ArrowRight className="h-3.5 w-3.5 text-muted shrink-0" />
              </button>
            </motion.li>
          ))}
        </ul>
      )}
    </motion.section>
  )
}
