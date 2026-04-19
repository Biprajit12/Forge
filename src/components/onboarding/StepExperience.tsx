import { useOnboarding } from '../../contexts/OnboardingContext'
import type { Experience } from '../../types'

interface ExperienceOption {
  value: Experience
  title: string
  subtitle: string
}

const OPTIONS: ExperienceOption[] = [
  { value: 'beginner', title: 'Beginner', subtitle: 'Less than 1 year' },
  { value: 'intermediate', title: 'Intermediate', subtitle: '1–3 years' },
  { value: 'advanced', title: 'Advanced', subtitle: '3+ years' },
]

export function StepExperience() {
  const { data, setExperience, nextStep } = useOnboarding()

  return (
    <div>
      <h2 className="mb-1 font-display text-3xl font-semibold text-ink">
        Training experience?
      </h2>
      <p className="mb-8 text-sm text-muted">We&apos;ll tailor intensity and programming to match.</p>

      <div className="flex flex-col gap-3">
        {OPTIONS.map((o) => {
          const selected = data.experience === o.value
          return (
            <button
              key={o.value}
              onClick={() => setExperience(o.value)}
              className={[
                'flex items-center justify-between rounded-lg border-2 px-6 py-5 text-left transition',
                selected
                  ? 'border-lime bg-lime/10'
                  : 'border-border bg-surface hover:border-lime/50',
              ].join(' ')}
            >
              <div>
                <p className="font-semibold text-ink">{o.title}</p>
                <p className="mt-0.5 text-xs text-muted">{o.subtitle}</p>
              </div>
              <div
                className={[
                  'flex h-5 w-5 items-center justify-center rounded-full border-2 transition',
                  selected ? 'border-lime bg-lime' : 'border-border',
                ].join(' ')}
              >
                {selected && (
                  <div className="h-2 w-2 rounded-full bg-ink" />
                )}
              </div>
            </button>
          )
        })}
      </div>

      <button
        onClick={nextStep}
        disabled={!data.experience}
        className="mt-8 w-full rounded-md bg-lime py-3 text-sm font-semibold text-ink transition hover:opacity-90 disabled:opacity-40"
      >
        Continue
      </button>
    </div>
  )
}
