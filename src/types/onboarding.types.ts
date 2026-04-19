export type Goal = 'lose_fat' | 'build_muscle' | 'maintain' | 'athletic_performance'
export type Experience = 'beginner' | 'intermediate' | 'advanced'
export type Sex = 'male' | 'female'

export interface OnboardingData {
  goal: Goal | null
  experience: Experience | null
  stats: { heightCm: number; weightKg: number; age: number; sex: Sex } | null
  daysPerWeek: 3 | 4 | 5 | 6 | null
}

export interface NutritionTargets {
  tdee: number
  calorieTarget: number
  proteinGrams: number
  carbGrams: number
  fatGrams: number
}
