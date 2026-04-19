interface RingDatum {
  consumed: number
  target: number
}

interface MacroRingsProps {
  calories: RingDatum
  protein: RingDatum
  carbs: RingDatum
  fat: RingDatum
}

interface RingConfig {
  label: string
  color: string
  bgColor: string
  radius: number
  datum: RingDatum
  unit: string
}

const CENTER = 110
const STROKE = 14
const GAP = 6

function calcCircumference(r: number) {
  return 2 * Math.PI * r
}

function clampRatio(consumed: number, target: number): number {
  if (target <= 0) return 0
  return Math.min(consumed / target, 1)
}

export default function MacroRings({ calories, protein, carbs, fat }: MacroRingsProps) {
  const rings: RingConfig[] = [
    {
      label: 'Calories',
      color: 'oklch(85% 0.2 120)',
      bgColor: 'oklch(85% 0.2 120 / 0.15)',
      radius: 88,
      datum: calories,
      unit: 'kcal',
    },
    {
      label: 'Protein',
      color: 'oklch(70% 0.2 200)',
      bgColor: 'oklch(70% 0.2 200 / 0.15)',
      radius: 88 - STROKE - GAP,
      datum: protein,
      unit: 'g',
    },
    {
      label: 'Carbs',
      color: 'oklch(75% 0.15 60)',
      bgColor: 'oklch(75% 0.15 60 / 0.15)',
      radius: 88 - (STROKE + GAP) * 2,
      datum: carbs,
      unit: 'g',
    },
    {
      label: 'Fat',
      color: 'oklch(70% 0.15 330)',
      bgColor: 'oklch(70% 0.15 330 / 0.15)',
      radius: 88 - (STROKE + GAP) * 3,
      datum: fat,
      unit: 'g',
    },
  ]

  const viewSize = CENTER * 2

  return (
    <div className="flex flex-col items-center gap-6">
      {/* SVG Rings */}
      <div className="relative">
        <svg
          width={viewSize}
          height={viewSize}
          viewBox={`0 0 ${viewSize} ${viewSize}`}
          aria-label="Macro nutrition rings"
          role="img"
        >
          {rings.map((ring) => {
            const circ = calcCircumference(ring.radius)
            const ratio = clampRatio(ring.datum.consumed, ring.datum.target)
            const offset = circ * (1 - ratio)

            return (
              <g key={ring.label} transform={`rotate(-90 ${CENTER} ${CENTER})`}>
                {/* Track */}
                <circle
                  cx={CENTER}
                  cy={CENTER}
                  r={ring.radius}
                  fill="none"
                  stroke={ring.bgColor}
                  strokeWidth={STROKE}
                  strokeLinecap="round"
                />
                {/* Progress */}
                <circle
                  cx={CENTER}
                  cy={CENTER}
                  r={ring.radius}
                  fill="none"
                  stroke={ring.color}
                  strokeWidth={STROKE}
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={offset}
                  style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.4,0,0.2,1)' }}
                />
              </g>
            )
          })}

          {/* Center text */}
          <text
            x={CENTER}
            y={CENTER - 8}
            textAnchor="middle"
            dominantBaseline="middle"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '28px',
              fontWeight: '600',
              fill: 'var(--color-ink)',
            }}
          >
            {Math.round(calories.consumed).toLocaleString()}
          </text>
          <text
            x={CENTER}
            y={CENTER + 18}
            textAnchor="middle"
            dominantBaseline="middle"
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '11px',
              fontWeight: '500',
              fill: 'var(--color-muted)',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            kcal today
          </text>
        </svg>
      </div>

      {/* Stat boxes */}
      <div className="grid grid-cols-3 gap-3 w-full max-w-sm">
        {rings.slice(1).map((ring) => {
          const pct =
            ring.datum.target > 0
              ? Math.round((ring.datum.consumed / ring.datum.target) * 100)
              : 0

          return (
            <div
              key={ring.label}
              className="flex flex-col items-center gap-1 bg-surface rounded-xl p-3 border border-border"
            >
              <span
                className="text-xs font-medium tracking-widest uppercase"
                style={{ color: 'var(--color-muted)' }}
              >
                {ring.label}
              </span>
              <span
                className="font-display text-xl font-semibold"
                style={{ color: 'var(--color-ink)' }}
              >
                {Math.round(ring.datum.consumed)}
                <span className="text-xs font-body font-normal ml-0.5">{ring.unit}</span>
              </span>
              <div className="w-full h-1 rounded-full overflow-hidden" style={{ background: ring.bgColor }}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${pct}%`,
                    background: ring.color,
                  }}
                />
              </div>
              <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                of {Math.round(ring.datum.target)}
                {ring.unit}
              </span>
            </div>
          )
        })}
      </div>

      {/* Calorie target row */}
      <div className="flex items-center justify-between w-full max-w-sm px-1">
        <span className="text-xs font-medium tracking-widest uppercase" style={{ color: 'var(--color-muted)' }}>
          Calorie target
        </span>
        <span className="text-sm font-semibold" style={{ color: 'var(--color-ink)' }}>
          {Math.round(calories.consumed).toLocaleString()} / {Math.round(calories.target).toLocaleString()} kcal
        </span>
      </div>
    </div>
  )
}
