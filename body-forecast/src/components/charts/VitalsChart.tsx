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

const LABELS: Record<string, string> = {
  restingHeartRate: 'Ruhepuls',
  bloodPressureSys: 'Systolisch',
  bloodPressureDia: 'Diastolisch',
}

/** Vitalwerte: Ruhepuls und Blutdruck über die Zeit. */
export default function VitalsChart({ entries }: { entries: DailyEntry[] }) {
  const data = sortByDate(entries)
    .filter((e) => e.restingHeartRate != null || e.bloodPressureSys != null)
    .slice(-60)
    .map((e) => ({
      date: e.date,
      restingHeartRate: e.restingHeartRate ?? null,
      bloodPressureSys: e.bloodPressureSys ?? null,
      bloodPressureDia: e.bloodPressureDia ?? null,
    }))

  if (data.length === 0) {
    return (
      <ChartCard title="Vitalwerte">
        <div className="grid h-full place-items-center text-sm text-ink-500">
          Noch keine Vitalwerte erfasst.
        </div>
      </ChartCard>
    )
  }

  return (
    <ChartCard title="Vitalwerte" subtitle="Ruhepuls & Blutdruck">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" tickFormatter={(d) => fmtDate(d)} {...axisProps} minTickGap={28} />
          <YAxis width={40} {...axisProps} domain={['auto', 'auto']} />
          <Tooltip
            {...tooltipStyle}
            labelFormatter={(d) => fmtDate(d, { day: '2-digit', month: 'long' })}
            formatter={(v: number, name) => [`${Math.round(v)}`, LABELS[name as string] ?? name]}
          />
          <Legend formatter={(v) => <span className="text-xs text-ink-400">{LABELS[v] ?? v}</span>} />
          <Line type="monotone" dataKey="bloodPressureSys" stroke={chartColors.target} strokeWidth={2} dot={false} connectNulls />
          <Line type="monotone" dataKey="bloodPressureDia" stroke={chartColors.intake} strokeWidth={2} dot={false} connectNulls />
          <Line type="monotone" dataKey="restingHeartRate" stroke={chartColors.trend} strokeWidth={2.5} dot={false} connectNulls />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
