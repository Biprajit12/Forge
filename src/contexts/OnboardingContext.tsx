import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from 'react'
import { setItem, KEYS } from '../lib/localStorage'
import { buildFullWeekSplit } from '../lib/split'
import { useAuth } from './AuthContext'
import type { Goal, Experience, Sex, OnboardingData, NutritionTargets } from '../types'

interface Stats {
  heightCm: number
  weightKg: number
  age: number
  sex: Sex
}

interface OnboardingContextValue {
  step: 1 | 2 | 3 | 4
  data: OnboardingData
  setGoal: (goal: Goal) => void
  setExperience: (experience: Experience) => void
  setStats: (stats: Stats) => void
  setDaysPerWeek: (days: 3 | 4 | 5 | 6) => void
  nextStep: () => void
  prevStep: () => void
  complete: (targets: NutritionTargets) => Promise<void>
}

const OnboardingContext = createContext<OnboardingContextValue | null>(null)

const initialData: OnboardingData = {
  goal: null,
  experience: null,
  stats: null,
  daysPerWeek: null,
}

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const { updateProfile } = useAuth()
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1)
  const [data, setData] = useState<OnboardingData>(initialData)

  const setGoal = useCallback((goal: Goal) => {
    setData((prev) => ({ ...prev, goal }))
  }, [])

  const setExperience = useCallback((experience: Experience) => {
    setData((prev) => ({ ...prev, experience }))
  }, [])

  const setStats = useCallback((stats: Stats) => {
    setData((prev) => ({ ...prev, stats }))
  }, [])

  const setDaysPerWeek = useCallback((daysPerWeek: 3 | 4 | 5 | 6) => {
    setData((prev) => ({ ...prev, daysPerWeek }))
  }, [])

  const nextStep = useCallback(() => {
    setStep((prev) => (prev < 4 ? ((prev + 1) as 1 | 2 | 3 | 4) : prev))
  }, [])

  const prevStep = useCallback(() => {
    setStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3 | 4) : prev))
  }, [])

  const complete = useCallback(
    async (targets: NutritionTargets) => {
      setItem(KEYS.ONBOARDING, data)
      setItem(KEYS.TARGETS, targets)
      // Always seed a full-week split — every day is a training day.
      setItem(KEYS.SPLIT, buildFullWeekSplit())
      await updateProfile({ onboardingComplete: true })
    },
    [data, updateProfile],
  )

  return (
    <OnboardingContext.Provider
      value={{ step, data, setGoal, setExperience, setStats, setDaysPerWeek, nextStep, prevStep, complete }}
    >
      {children}
    </OnboardingContext.Provider>
  )
}

export function useOnboarding(): OnboardingContextValue {
  const ctx = useContext(OnboardingContext)
  if (!ctx) throw new Error('useOnboarding must be used within OnboardingProvider')
  return ctx
}

export { OnboardingContext }
