import { useState, type FormEvent } from 'react'
import { useOnboarding } from '../../contexts/OnboardingContext'
import type { Sex } from '../../types'

export function StepStats() {
  const { data, setStats, nextStep } = useOnboarding()

  const [height, setHeight] = useState(data.stats?.heightCm.toString() ?? '')
  const [weight, setWeight] = useState(data.stats?.weightKg.toString() ?? '')
  const [age, setAge] = useState(data.stats?.age.toString() ?? '')
  const [sex, setSex] = useState<Sex>(data.stats?.sex ?? 'male')
  const [error, setError] = useState('')

  function handleContinue(e: FormEvent) {
    e.preventDefault()
    const h = parseFloat(height)
    const w = parseFloat(weight)
    const a = parseInt(age, 10)

    if (!h || !w || !a || h < 100 || h > 250 || w < 30 || w > 300 || a < 10 || a > 100) {
      setError('Please enter valid values for all fields.')
      return
    }

    setError('')
    setStats({ heightCm: h, weightKg: w, age: a, sex })
    nextStep()
  }

  const inputClass =
    'w-full rounded-md border border-border bg-canvas px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-lime focus:outline-none'
  const labelClass = 'text-xs font-medium uppercase tracking-wider text-muted'

  return (
    <div>
      <h2 className="mb-1 font-display text-3xl font-semibold text-ink">Your stats</h2>
      <p className="mb-8 text-sm text-muted">Used to calculate your nutrition targets.</p>

      <form onSubmit={handleContinue} className="flex flex-col gap-5">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="height" className={labelClass}>
              Height (cm)
            </label>
            <input
              id="height"
              type="number"
              min={100}
              max={250}
              step={0.5}
              required
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              placeholder="175"
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="weight" className={labelClass}>
              Weight (kg)
            </label>
            <input
              id="weight"
              type="number"
              min={30}
              max={300}
              step={0.5}
              required
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="75"
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="age" className={labelClass}>
            Age
          </label>
          <input
            id="age"
            type="number"
            min={10}
            max={100}
            required
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="25"
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className={labelClass}>Sex</span>
          <div className="grid grid-cols-2 gap-3">
            {(['male', 'female'] as Sex[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSex(s)}
                className={[
                  'rounded-md border-2 py-3 text-sm font-semibold capitalize transition',
                  sex === s
                    ? 'border-lime bg-lime/10 text-ink'
                    : 'border-border bg-surface text-muted hover:border-lime/50',
                ].join(' ')}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p className="rounded-md bg-error/10 px-4 py-3 text-sm text-error">{error}</p>
        )}

        <button
          type="submit"
          className="mt-2 w-full rounded-md bg-lime py-3 text-sm font-semibold text-ink transition hover:opacity-90"
        >
          Continue
        </button>
      </form>
    </div>
  )
}
