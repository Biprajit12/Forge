import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react'
import { getItem, setItem, KEYS } from '../lib/localStorage'
import { todayISO, generateId } from '../lib/utils'
import type { FoodItem, MealEntry, DailyLog, MealSlot } from '../types'

interface MacroTotals {
  calories: number
  protein: number
  carbs: number
  fat: number
}

interface DietContextValue {
  logs: Record<string, DailyLog>
  addMealEntry: (date: string, slot: MealSlot, foodItem: FoodItem, servingGrams: number) => void
  removeMealEntry: (date: string, slot: MealSlot, entryId: string) => void
  getDayLog: (date: string) => DailyLog | null
  getDayTotals: (date: string) => MacroTotals
  getTodayLog: () => DailyLog | null
  getTodayTotals: () => MacroTotals
}

const DietContext = createContext<DietContextValue | null>(null)

const EMPTY_SLOTS: Record<MealSlot, MealEntry[]> = {
  breakfast: [],
  lunch: [],
  dinner: [],
  snack: [],
}

function createEmptyLog(date: string): DailyLog {
  return {
    date,
    meals: {
      breakfast: [],
      lunch: [],
      dinner: [],
      snack: [],
    },
  }
}

export function DietProvider({ children }: { children: ReactNode }) {
  const [logs, setLogs] = useState<Record<string, DailyLog>>(() =>
    getItem<Record<string, DailyLog>>(KEYS.DIET_LOGS, {}),
  )

  // Persist whenever logs change
  useEffect(() => {
    setItem(KEYS.DIET_LOGS, logs)
  }, [logs])

  const addMealEntry = useCallback(
    (date: string, slot: MealSlot, foodItem: FoodItem, servingGrams: number) => {
      const ratio = servingGrams / 100
      const entry: MealEntry = {
        id: generateId(),
        foodItemId: foodItem.id,
        foodName: foodItem.name,
        servingGrams,
        calories: Math.round(foodItem.caloriesPer100g * ratio),
        protein: Math.round(foodItem.proteinPer100g * ratio * 10) / 10,
        carbs: Math.round(foodItem.carbsPer100g * ratio * 10) / 10,
        fat: Math.round(foodItem.fatPer100g * ratio * 10) / 10,
      }

      setLogs((prev) => {
        const existing = prev[date] ?? createEmptyLog(date)
        return {
          ...prev,
          [date]: {
            ...existing,
            meals: {
              ...existing.meals,
              [slot]: [...existing.meals[slot], entry],
            },
          },
        }
      })
    },
    [],
  )

  const removeMealEntry = useCallback((date: string, slot: MealSlot, entryId: string) => {
    setLogs((prev) => {
      const existing = prev[date]
      if (!existing) return prev
      return {
        ...prev,
        [date]: {
          ...existing,
          meals: {
            ...existing.meals,
            [slot]: existing.meals[slot].filter((e) => e.id !== entryId),
          },
        },
      }
    })
  }, [])

  const getDayLog = useCallback(
    (date: string): DailyLog | null => {
      return logs[date] ?? null
    },
    [logs],
  )

  const getDayTotals = useCallback(
    (date: string): MacroTotals => {
      const log = logs[date]
      if (!log) return { calories: 0, protein: 0, carbs: 0, fat: 0 }

      const slots: MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snack']
      return slots.reduce<MacroTotals>(
        (acc, slot) => {
          for (const entry of log.meals[slot]) {
            acc.calories += entry.calories
            acc.protein += entry.protein
            acc.carbs += entry.carbs
            acc.fat += entry.fat
          }
          return acc
        },
        { calories: 0, protein: 0, carbs: 0, fat: 0 },
      )
    },
    [logs],
  )

  const getTodayLog = useCallback(() => getDayLog(todayISO()), [getDayLog])

  const getTodayTotals = useCallback(() => getDayTotals(todayISO()), [getDayTotals])

  // Ensure today always has an entry so the UI never shows empty without reason
  useEffect(() => {
    const today = todayISO()
    if (!logs[today]) {
      setLogs((prev) => ({ ...prev, [today]: createEmptyLog(today) }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <DietContext.Provider
      value={{
        logs,
        addMealEntry,
        removeMealEntry,
        getDayLog,
        getDayTotals,
        getTodayLog,
        getTodayTotals,
      }}
    >
      {children}
    </DietContext.Provider>
  )
}

export function useDiet(): DietContextValue {
  const ctx = useContext(DietContext)
  if (!ctx) throw new Error('useDiet must be used within DietProvider')
  return ctx
}

export { DietContext, EMPTY_SLOTS }
