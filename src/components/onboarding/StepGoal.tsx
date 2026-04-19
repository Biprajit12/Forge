import { useOnboarding } from '../../contexts/OnboardingContext'
import type { Goal } from '../../types'

interface GoalOption {
  value: Goal
  icon: string
  title: string
  subtitle: string
}

const GOALS: GoalOption[] = [
  { value: 'lose_fat', icon: '🔥', title: 'Lose Fat', subtitle: 'Burn body fat, get lean' },
  { value: 'build_muscle', icon: '💪', title: 'Build Muscle', subtitle: 'Gain strength and size' },
  { value: 'maintain', icon: '⚖️', title: 'Maintain', subtitle: 'Keep current physique' },
  { value: 'athletic_performance', icon: '⚡', title: 'Athletic Performance', subtitle: 'Boost speed and endurance' },
]

export function StepGoal() {
  const { data, setGoal, nextStep } = useOnboarding()

  return (
    <div>
      <h2 className="mb-1 font-display text-3xl font-semibold text-ink">
        What&apos;s your goal?
      </h2>
      <p className="mb-8 text-sm text-muted">This shapes your plan from day one.</p>

      <div className="grid grid-cols-2 gap-3">
        {GOALS.map((g) => {
          const selected = data.goal === g.value
          return (
            <button
              key={g.value}
              onClick={() => setGoal(g.value)}
              className={[
                'flex min-h-32 flex-col items-start gap-2 rounded-lg border-2 p-5 text-left transition',
                selected
                  ? 'border-lime bg-lime/10'
                  : 'border-border bg-surface hover:border-lime/50',
              ].join(' ')}
            >
              <span className="text-2xl">{g.icon}</span>
              <div>
                <p className="font-semibold text-ink">{g.title}</p>
                <p className="mt-0.5 text-xs text-muted">{g.subtitle}</p>
              </div>
            </button>
          )
        })}
      </div>

      <button
        onClick={nextStep}
        disabled={!data.goal}
        className="mt-8 w-full rounded-md bg-lime py-3 text-sm font-semibold text-ink transition hover:opacity-90 disabled:opacity-40"
      >
        Continue
      </button>
    </div>
  )
}
