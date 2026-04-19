import type { NutritionTargets, Goal } from '../types'

/**
 * Mifflin-St Jeor BMR formula
 */
export function calculateBMR(
  weightKg: number,
  heightCm: number,
  age: number,
  sex: 'male' | 'female',
): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age
  return sex === 'male' ? base + 5 : base - 161
}

/**
 * TDEE = BMR × activity factor based on training days per week
 */
export function calculateTDEE(bmr: number, daysPerWeek: 3 | 4 | 5 | 6): number {
  const activityFactors: Record<3 | 4 | 5 | 6, number> = {
    3: 1.375,
    4: 1.465,
    5: 1.55,
    6: 1.725,
  }
  return Math.round(bmr * activityFactors[daysPerWeek])
}

/**
 * Calculate full nutrition targets based on user stats and goal
 */
export function calculateTargets(
  weightKg: number,
  heightCm: number,
  age: number,
  sex: 'male' | 'female',
  daysPerWeek: 3 | 4 | 5 | 6,
  goal: Goal,
): NutritionTargets {
  const goalAdjustments: Record<Goal, number> = {
    lose_fat: -400,
    build_muscle: 300,
    maintain: 0,
    athletic_performance: 200,
  }

  const bmr = calculateBMR(weightKg, heightCm, age, sex)
  const tdee = calculateTDEE(bmr, daysPerWeek)
  const calorieTarget = Math.round(tdee + goalAdjustments[goal])

  const proteinGrams = Math.round(Math.max(weightKg * 2, 150))
  const fatGrams = Math.round((calorieTarget * 0.25) / 9)
  const carbGrams = Math.round((calorieTarget - proteinGrams * 4 - fatGrams * 9) / 4)

  return {
    tdee,
    calorieTarget,
    proteinGrams,
    carbGrams,
    fatGrams,
  }
}
