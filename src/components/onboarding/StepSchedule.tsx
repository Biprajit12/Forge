import { useState } from 'react'
import { useOnboarding } from '../../contexts/OnboardingContext'
import { calculateTargets } from '../../lib/calculations'

const DAY_OPTIONS = [3, 4, 5, 6] as const

export function StepSchedule() {
  const { data, setDaysPerWeek, complete } = useOnboarding()
  const [selected, setSelected] = useState<3 | 4 | 5 | 6 | null>(data.daysPerWeek)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleComplete() {
    if (!selected) return
    if (!data.stats || !data.goal) {
      setError('Missing required onboarding data. Please go back and complete all steps.')
      return
    }

    setSubmitting(true)
    setError('')
    try {
      const targets = calculateTargets(
        data.stats.weightKg,
        data.stats.heightCm,
        data.stats.age,
        data.stats.sex,
        selected,
        data.goal,
      )
      setDaysPerWeek(selected)
      await complete(targets)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h2 className="mb-1 font-display text-3xl font-semibold text-ink">
        How many days per week?
      </h2>
      <p className="mb-10 text-sm text-muted">
        Used to calibrate your calorie target. Your training plan rotates through every day of the week.
      </p>

      <div className="flex justify-center gap-4">
        {DAY_OPTIONS.map((d) => {
          const isSelected = selected === d
          return (
            <button
              key={d}
              onClick={() => setSelected(d)}
              className={[
                'flex h-20 w-20 items-center justify-center rounded-full border-2 text-2xl font-bold transition',
                isSelected
                  ? 'border-lime bg-lime text-ink'
                  : 'border-border bg-surface text-muted hover:border-lime/60',
              ].join(' ')}
            >
              {d}
            </button>
          )
        })}
      </div>

      <p className="mt-4 text-center text-xs text-muted">
        {selected ? `${selected} days a week — solid commitment.` : 'Select your training frequency.'}
      </p>

      {error && (
        <p className="mt-6 rounded-md bg-error/10 px-4 py-3 text-sm text-error">{error}</p>
      )}

      <button
        onClick={handleComplete}
        disabled={!selected || submitting}
        className="mt-10 w-full rounded-md bg-lime py-3 text-sm font-semibold text-ink transition hover:opacity-90 disabled:opacity-40"
      >
        {submitting ? 'Setting up your plan…' : 'Finish & go to dashboard'}
      </button>
    </div>
  )
}
