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

const LABELS: Record<string, string> = { fatMass: 'Fettmasse', muscleMass: 'Muskelmasse' }

/** Fettmasse und Muskelmasse über die Zeit (nur Messtage). */
export default function CompositionChart({ entries }: { entries: DailyEntry[] }) {
  const data = sortByDate(entries)
    .filter((e) => e.fatMass != null || e.muscleMass != null)
    .map((e) => ({ date: e.date, fatMass: e.fatMass ?? null, muscleMass: e.muscleMass ?? null }))

  if (data.length === 0) {
    return (
      <ChartCard title="Fett- & Muskelmasse">
        <div className="grid h-full place-items-center text-sm text-ink-500">
          Noch keine Körperzusammensetzung erfasst.
        </div>
      </ChartCard>
    )
  }

  return (
    <ChartCard title="Fett- & Muskelmasse" subtitle="Entwicklung der Körperzusammensetzung">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" tickFormatter={(d) => fmtDate(d)} {...axisProps} minTickGap={28} />
          <YAxis width={44} {...axisProps} domain={['auto', 'auto']} />
          <Tooltip
            {...tooltipStyle}
            labelFormatter={(d) => fmtDate(d, { day: '2-digit', month: 'long' })}
            formatter={(v: number, name) => [`${v.toFixed(1)} kg`, LABELS[name as string] ?? name]}
          />
          <Legend
            formatter={(v) => <span className="text-xs text-ink-400">{LABELS[v] ?? v}</span>}
          />
          <Line
            type="monotone"
            dataKey="fatMass"
            stroke={chartColors.fat}
            strokeWidth={2.5}
            dot={{ r: 2 }}
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="muscleMass"
            stroke={chartColors.muscle}
            strokeWidth={2.5}
            dot={{ r: 2 }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
