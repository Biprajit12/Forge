export function getItem<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function setItem<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value))
}

export function removeItem(key: string): void {
  localStorage.removeItem(key)
}

export const KEYS = {
  PROFILE: 'gym_auth_profile',
  ONBOARDING: 'gym_onboarding_data',
  TARGETS: 'gym_nutrition_targets',
  SPLIT: 'gym_weekly_split',
  SESSIONS: 'gym_workout_sessions',
  DIET_LOGS: 'gym_diet_logs',
  WEIGHT_LOG: 'gym_progress_weight',
  CUSTOM_EXERCISES: 'gym_custom_exercises',
} as const
