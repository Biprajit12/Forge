import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  type TooltipProps,
} from 'recharts'
import type { BodyWeightEntry } from '../../types'

interface WeightChartProps {
  entries: BodyWeightEntry[]
  daysToShow?: 30 | 60 | 90
}

function formatDateShort(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function CustomTooltip(props: TooltipProps<number, string>) {
  const { active, payload, label } = props as unknown as {
    active?: boolean
    payload?: Array<{ value?: number | string }>
    label?: string | number
  }
  if (!active || !payload?.length) return null
  const value = payload[0]?.value
  return (
    <div className="bg-surface border border-border rounded-md px-3 py-2 text-sm shadow-md">
      <p className="text-muted mb-0.5">{label}</p>
      <p className="font-semibold text-ink">{value ?? '—'} kg</p>
    </div>
  )
}

export function WeightChart({ entries, daysToShow = 90 }: WeightChartProps) {
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - daysToShow)
  const cutoffStr = cutoff.toISOString().split('T')[0]

  const filtered = entries
    .filter((e) => e.date >= cutoffStr)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((e) => ({
      date: formatDateShort(e.date),
      weight: e.weightKg,
    }))

  if (filtered.length === 0) {
    return (
      <div className="flex h-[220px] items-center justify-center text-sm text-muted">
        No weight entries in the last {daysToShow} days
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={filtered} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" opacity={0.4} />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 11, fill: 'currentColor' }}
          className="text-muted"
          tickLine={false}
          axisLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fontSize: 11, fill: 'currentColor' }}
          className="text-muted"
          tickLine={false}
          axisLine={false}
          domain={['auto', 'auto']}
          tickFormatter={(v: number) => `${v}`}
        />
        <Tooltip content={<CustomTooltip />} />
        <Line
          type="monotone"
          dataKey="weight"
          stroke="#bef264"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: '#bef264', strokeWidth: 0 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
