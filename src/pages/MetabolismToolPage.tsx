import { useMemo, useState, useEffect } from 'react'
import { Flame, Calculator } from 'lucide-react'
import { calculateBMR, calculateTDEE, calculateTargets } from '../lib/calculations'
import { getItem, setItem, KEYS } from '../lib/localStorage'
import type { Goal, OnboardingData, NutritionTargets } from '../types'

const DAY_OPTIONS = [3, 4, 5, 6] as const
const GOALS: { value: Goal; label: string }[] = [
  { value: 'lose_fat', label: 'Lose fat' },
  { value: 'build_muscle', label: 'Build muscle' },
  { value: 'maintain', label: 'Maintain' },
  { value: 'athletic_performance', label: 'Performance' },
]

export default function MetabolismToolPage() {
  const onboarding = useMemo(() => getItem<OnboardingData | null>(KEYS.ONBOARDING, null), [])
  const savedTargets = useMemo(() => getItem<NutritionTargets | null>(KEYS.TARGETS, null), [])

  const [weightKg, setWeightKg] = useState(75)
  const [heightCm, setHeightCm] = useState(175)
  const [age, setAge] = useState(28)
  const [sex, setSex] = useState<'male' | 'female'>('male')
  const [daysPerWeek, setDaysPerWeek] = useState<3 | 4 | 5 | 6>(4)
  const [goal, setGoal] = useState<Goal>('maintain')
  const [applied, setApplied] = useState(false)

  useEffect(() => {
    const s = onboarding?.stats
    if (s) {
      setWeightKg(s.weightKg)
      setHeightCm(s.heightCm)
      setAge(s.age)
      setSex(s.sex)
    }
    if (onboarding?.daysPerWeek) setDaysPerWeek(onboarding.daysPerWeek)
    if (onboarding?.goal) setGoal(onboarding.goal)
  }, [onboarding])

  const bmr = useMemo(
    () => calculateBMR(weightKg, heightCm, age, sex),
    [weightKg, heightCm, age, sex],
  )
  const tdee = useMemo(() => calculateTDEE(bmr, daysPerWeek), [bmr, daysPerWeek])
  const targets = useMemo(
    () => calculateTargets(weightKg, heightCm, age, sex, daysPerWeek, goal),
    [weightKg, heightCm, age, sex, daysPerWeek, goal],
  )

  function handleApply() {
    setItem(KEYS.TARGETS, targets)
    setApplied(true)
    window.setTimeout(() => setApplied(false), 2500)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-lime/20 text-ink">
            <Calculator className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-3xl font-semibold text-ink">Metabolism & targets</h1>
            <p className="text-muted text-sm mt-0.5">
              Mifflin–St Jeor BMR, activity-adjusted TDEE, and macro targets from your goal.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-surface border border-border rounded-2xl p-6 space-y-5 mb-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Your stats</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs text-muted mb-1 block">Weight (kg)</span>
            <input
              type="number"
              min={30}
              max={300}
              step={0.1}
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value) || 0)}
              className="w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-ink"
            />
          </label>
          <label className="block">
            <span className="text-xs text-muted mb-1 block">Height (cm)</span>
            <input
              type="number"
              min={120}
              max={250}
              value={heightCm}
              onChange={(e) => setHeightCm(Number(e.target.value) || 0)}
              className="w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-ink"
            />
          </label>
          <label className="block">
            <span className="text-xs text-muted mb-1 block">Age</span>
            <input
              type="number"
              min={14}
              max={100}
              value={age}
              onChange={(e) => setAge(Number(e.target.value) || 0)}
              className="w-full bg-canvas border border-border rounded-lg px-3 py-2 text-sm text-ink"
            />
          </label>
          <div>
            <span className="text-xs text-muted mb-1 block">Sex</span>
            <div className="flex gap-2">
              {(['male', 'female'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSex(s)}
                  className={`flex-1 rounded-lg py-2 text-sm font-medium capitalize transition-colors ${
                    sex === s ? 'bg-lime text-ink' : 'bg-canvas border border-border text-muted hover:text-ink'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <span className="text-xs text-muted mb-2 block">Training days / week</span>
          <div className="flex flex-wrap gap-2">
            {DAY_OPTIONS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDaysPerWeek(d)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  daysPerWeek === d ? 'bg-lime text-ink' : 'bg-canvas border border-border text-muted hover:text-ink'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="text-xs text-muted mb-2 block">Goal</span>
          <div className="grid grid-cols-2 gap-2">
            {GOALS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => setGoal(value)}
                className={`rounded-lg px-3 py-2.5 text-sm font-medium text-left transition-colors ${
                  goal === value ? 'bg-lime text-ink' : 'bg-canvas border border-border text-muted hover:text-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-surface border border-border rounded-xl p-5">
          <p className="text-xs font-medium text-muted uppercase tracking-wider mb-1">BMR</p>
          <p className="font-display text-3xl font-semibold text-ink">{Math.round(bmr)}</p>
          <p className="text-xs text-muted mt-1">kcal / day at rest</p>
        </div>
        <div className="bg-surface border border-border rounded-xl p-5">
          <p className="text-xs font-medium text-muted uppercase tracking-wider mb-1">TDEE</p>
          <p className="font-display text-3xl font-semibold text-ink">{tdee}</p>
          <p className="text-xs text-muted mt-1">estimated maintenance (activity × BMR)</p>
        </div>
      </div>

      <div className="bg-surface border border-border rounded-2xl p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Flame className="h-5 w-5 text-lime" />
          <h2 className="font-display text-lg font-semibold text-ink">Macro targets</h2>
        </div>
        <p className="text-sm text-muted mb-4">
          Calorie target applies your goal adjustment to TDEE; protein scales with body weight.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-lg bg-canvas border border-border p-3">
            <p className="text-xs text-muted">Calories</p>
            <p className="text-xl font-semibold text-ink">{targets.calorieTarget}</p>
          </div>
          <div className="rounded-lg bg-canvas border border-border p-3">
            <p className="text-xs text-muted">Protein</p>
            <p className="text-xl font-semibold text-ink">{targets.proteinGrams}g</p>
          </div>
          <div className="rounded-lg bg-canvas border border-border p-3">
            <p className="text-xs text-muted">Carbs</p>
            <p className="text-xl font-semibold text-ink">{targets.carbGrams}g</p>
          </div>
          <div className="rounded-lg bg-canvas border border-border p-3">
            <p className="text-xs text-muted">Fat</p>
            <p className="text-xl font-semibold text-ink">{targets.fatGrams}g</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <button
          type="button"
          onClick={handleApply}
          className="inline-flex justify-center items-center rounded-full bg-lime px-6 py-3 text-sm font-semibold text-ink hover:opacity-90 transition-opacity"
        >
          {applied ? 'Saved — nutrition rings updated' : 'Apply to my nutrition targets'}
        </button>
        {savedTargets && (
          <p className="text-xs text-muted text-center sm:text-left">
            Current saved: {savedTargets.calorieTarget} kcal · P {savedTargets.proteinGrams}g
          </p>
        )}
      </div>
    </div>
  )
}
