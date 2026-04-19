import type { MuscleGroup, WeeklySplit } from '../types'

const ROTATION: MuscleGroup[][] = [
  ['chest', 'triceps'],
  ['back', 'biceps'],
  ['quads', 'hamstrings'],
  ['shoulders', 'core'],
  ['chest', 'back'],
  ['quads', 'glutes'],
]

/**
 * Full-week split: every day gets a rotating muscle-group focus. No rest days.
 */
export function buildFullWeekSplit(): WeeklySplit {
  const split = {} as WeeklySplit
  for (let day = 0; day < 7; day++) {
    split[day] = ROTATION[day % ROTATION.length]
  }
  return split
}

export const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const
