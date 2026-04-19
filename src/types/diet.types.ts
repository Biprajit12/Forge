import type { Goal } from './onboarding.types'

export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export interface FoodItem {
  id: string
  name: string
  servingGrams: number
  caloriesPer100g: number
  proteinPer100g: number
  carbsPer100g: number
  fatPer100g: number
}

export interface MealEntry {
  id: string
  foodItemId: string
  foodName: string
  servingGrams: number
  calories: number
  protein: number
  carbs: number
  fat: number
}

export interface DailyLog {
  date: string
  meals: Record<MealSlot, MealEntry[]>
  waterMl?: number
}

export interface SuggestedMealPlan {
  goal: Goal
  title: string
  description: string
  meals: Record<
    MealSlot,
    { name: string; calories: number; protein: number; carbs: number; fat: number }[]
  >
}
