import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { DailyEntry } from '../../types'
import { sortByDate } from '../../lib/calculations'
import { fmtDate } from '../../lib/format'
import { axisProps, chartColors, tooltipStyle } from './chartTheme'
import ChartCard from './ChartCard'

const LABELS: Record<string, string> = {
  activeCalories: 'Aktive kcal',
  trainingMinutes: 'Training (min)',
}

/** Trainingsbelastung: aktive Kalorien (Balken) + Trainingsminuten (Linie). */
export default function TrainingLoadChart({ entries }: { entries: DailyEntry[] }) {
  const data = sortByDate(entries)
    .slice(-45)
    .map((e) => ({
      date: e.date,
      activeCalories: e.activeCalories ?? 0,
      trainingMinutes: e.trainingMinutes ?? 0,
    }))

  if (data.length === 0) {
    return (
      <ChartCard title="Trainingsbelastung">
        <div className="grid h-full place-items-center text-sm text-ink-500">
          Noch keine Bewegungsdaten.
        </div>
      </ChartCard>
    )
  }

  return (
    <ChartCard title="Trainingsbelastung" subtitle="Aktive Kalorien & Trainingsminuten">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" tickFormatter={(d) => fmtDate(d)} {...axisProps} minTickGap={28} />
          <YAxis yAxisId="l" width={44} {...axisProps} />
          <YAxis yAxisId="r" orientation="right" width={32} {...axisProps} />
          <Tooltip
            {...tooltipStyle}
            labelFormatter={(d) => fmtDate(d, { day: '2-digit', month: 'long' })}
            formatter={(v: number, name) => [
              name === 'trainingMinutes' ? `${Math.round(v)} min` : `${Math.round(v)} kcal`,
              LABELS[name as string] ?? name,
            ]}
          />
          <Legend formatter={(v) => <span className="text-xs text-ink-400">{LABELS[v] ?? v}</span>} />
          <Bar
            yAxisId="l"
            dataKey="activeCalories"
            fill={chartColors.intake}
            radius={[3, 3, 0, 0]}
            maxBarSize={16}
          />
          <Line
            yAxisId="r"
            type="monotone"
            dataKey="trainingMinutes"
            stroke={chartColors.fat}
            strokeWidth={2.5}
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
