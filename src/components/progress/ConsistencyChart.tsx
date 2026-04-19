import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  type TooltipProps,
} from 'recharts'
import type { WeeklyConsistency } from '../../types'

interface ConsistencyChartProps {
  weeks: WeeklyConsistency[]
}

function formatWeekStart(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function barColor(pct: number): string {
  if (pct >= 80) return '#bef264' // lime
  if (pct >= 50) return 'oklch(75% 0.15 60)' // amber
  return 'oklch(55% 0.2 25)' // rose
}

function CustomTooltip(props: TooltipProps<number, string>) {
  const { active, payload, label } = props as unknown as {
    active?: boolean
    payload?: Array<{ payload?: unknown }>
    label?: string | number
  }
  if (!active || !payload?.length) return null
  const week = payload[0].payload as WeeklyConsistency & { weekLabel: string }
  return (
    <div className="bg-surface border border-border rounded-md px-3 py-2 text-sm shadow-md">
      <p className="text-muted mb-0.5">Week of {label}</p>
      <p className="font-semibold text-ink">
        {week.sessionsCompleted}/{week.sessionsTarget} sessions ({week.consistencyPct}%)
      </p>
    </div>
  )
}

export function ConsistencyChart({ weeks }: ConsistencyChartProps) {
  const data = weeks.map((w) => ({
    ...w,
    weekLabel: formatWeekStart(w.weekStart),
  }))

  if (weeks.length === 0) {
    return (
      <div className="flex h-[180px] items-center justify-center text-sm text-muted">
        No consistency data yet
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }} barSize={18}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="currentColor"
          className="text-border"
          opacity={0.4}
          vertical={false}
        />
        <XAxis
          dataKey="weekLabel"
          tick={{ fontSize: 10, fill: 'currentColor' }}
          className="text-muted"
          tickLine={false}
          axisLine={false}
          interval={1}
        />
        <YAxis
          tick={{ fontSize: 10, fill: 'currentColor' }}
          className="text-muted"
          tickLine={false}
          axisLine={false}
          domain={[0, 100]}
          tickFormatter={(v: number) => `${v}%`}
        />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="consistencyPct" radius={[4, 4, 0, 0]}>
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={barColor(entry.consistencyPct)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
