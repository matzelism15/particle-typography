import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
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

const LABELS: Record<string, string> = { sleepHours: 'Schlaf (h)', hrv: 'HRV (ms)' }

/** Schlafdauer und HRV über die Zeit (Doppelachse). */
export default function SleepHrvChart({ entries }: { entries: DailyEntry[] }) {
  const data = sortByDate(entries)
    .filter((e) => e.sleepHours != null || e.hrv != null)
    .slice(-45)
    .map((e) => ({ date: e.date, sleepHours: e.sleepHours ?? null, hrv: e.hrv ?? null }))

  if (data.length === 0) {
    return (
      <ChartCard title="Schlaf & HRV">
        <div className="grid h-full place-items-center text-sm text-ink-500">
          Noch keine Schlaf-/HRV-Daten.
        </div>
      </ChartCard>
    )
  }

  return (
    <ChartCard title="Schlaf & HRV" subtitle="Erholungsindikatoren">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" tickFormatter={(d) => fmtDate(d)} {...axisProps} minTickGap={28} />
          <YAxis yAxisId="l" width={40} {...axisProps} domain={[0, 10]} />
          <YAxis yAxisId="r" orientation="right" width={40} {...axisProps} domain={['auto', 'auto']} />
          <Tooltip
            {...tooltipStyle}
            labelFormatter={(d) => fmtDate(d, { day: '2-digit', month: 'long' })}
            formatter={(v: number, name) => [fmtVal(v, name as string), LABELS[name as string] ?? name]}
          />
          <Legend formatter={(v) => <span className="text-xs text-ink-400">{LABELS[v] ?? v}</span>} />
          <Line
            yAxisId="l"
            type="monotone"
            dataKey="sleepHours"
            stroke={chartColors.muscle}
            strokeWidth={2.5}
            dot={false}
            connectNulls
          />
          <Line
            yAxisId="r"
            type="monotone"
            dataKey="hrv"
            stroke={chartColors.trend}
            strokeWidth={2.5}
            dot={false}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

function fmtVal(v: number, name: string): string {
  return name === 'sleepHours' ? `${v.toFixed(1)} h` : `${Math.round(v)} ms`
}
