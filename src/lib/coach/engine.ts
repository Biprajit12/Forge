import type { BodyWeightEntry, WorkoutSession } from '../../types'
import type { CoachAction, CoachSnapshot } from './types'

function sessionCompletionPct(session: WorkoutSession): number {
  const total = session.exercises.reduce((acc, ex) => acc + ex.sets.length, 0)
  if (total === 0) return 100
  const done = session.exercises.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
    0,
  )
  return Math.round((done / total) * 100)
}

/** Days since last weight entry (0 = logged today). Large value if never logged. */
export function daysSinceLastWeight(weightLog: BodyWeightEntry[], today: string): number {
  if (weightLog.length === 0) return 999
  const sorted = [...weightLog].sort((a, b) => b.date.localeCompare(a.date))
  const last = sorted[0].date
  if (last === today) return 0
  const t = new Date(today + 'T12:00:00').getTime()
  const l = new Date(last + 'T12:00:00').getTime()
  return Math.floor((t - l) / (24 * 60 * 60 * 1000))
}

/**
 * Deterministic "coach": evaluate rules, return actions sorted by priority (highest first).
 */
export function getCoachActions(snapshot: CoachSnapshot): CoachAction[] {
  const out: CoachAction[] = []
  const { hour, today, todaySession, scheduledMuscleGroups, targets, todayDietTotals, weightLog } =
    snapshot

  if (todaySession && sessionCompletionPct(todaySession) < 100) {
    const pct = sessionCompletionPct(todaySession)
    out.push({
      id: 'finish_todays_workout',
      title: 'Finish today’s session',
      reason: `You’re at ${pct}% on “${todaySession.title}”. Complete your sets to close the loop.`,
      path: '/workouts',
      priority: 100,
    })
  }

  if (!todaySession && scheduledMuscleGroups.length > 0) {
    out.push({
      id: 'generate_todays_workout',
      title: 'Generate today’s workout',
      reason: 'Your split has training planned for today — one tap to build a session.',
      path: '/workouts',
      priority: 88,
    })
  }

  const protTarget = targets?.proteinGrams ?? 0
  if (protTarget > 0 && hour >= 12) {
    const ratio = todayDietTotals.protein / protTarget
    if (ratio < 0.45) {
      out.push({
        id: 'boost_protein',
        title: 'Catch up on protein',
        reason: `You’re at about ${Math.round(ratio * 100)}% of your protein target — log a meal to stay on track.`,
        path: '/diet',
        priority: 74,
      })
    }
  }

  const sinceW = daysSinceLastWeight(weightLog, today)
  if (sinceW >= 7) {
    out.push({
      id: 'log_weight',
      title: 'Log your weight',
      reason:
        sinceW >= 999
          ? 'No weight entries yet — a baseline helps track progress.'
          : `It’s been ${sinceW} days since your last weigh-in.`,
      path: '/progress',
      priority: sinceW >= 999 ? 70 : 66,
    })
  }

  const lw = snapshot.lastWeekConsistencyPct
  if (lw !== null && snapshot.daysPerWeek > 0 && lw < 55) {
    out.push({
      id: 'improve_consistency',
      title: 'Rebuild your streak',
      reason: `Last week you hit about ${lw}% of your training rhythm — aim for ${snapshot.daysPerWeek} quality sessions.`,
      path: '/workouts',
      priority: 58,
    })
  }

  out.push({
    id: 'browse_library',
    title: 'Find your next exercise',
    reason: 'Browse movements by muscle group and add new ideas to your sessions.',
    path: '/library',
    priority: 22,
  })

  out.sort((a, b) => b.priority - a.priority)

  const seen = new Set<string>()
  const deduped: CoachAction[] = []
  for (const a of out) {
    if (seen.has(a.id)) continue
    seen.add(a.id)
    deduped.push(a)
  }

  return deduped.slice(0, 5)
}
