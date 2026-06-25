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
import type { DailyEntry, Profile } from '../../types'
import { estimateTdee, sortByDate } from '../../lib/calculations'
import { fmtDate } from '../../lib/format'
import { axisProps, chartColors, tooltipStyle } from './chartTheme'
import ChartCard from './ChartCard'

const LABELS: Record<string, string> = {
  calorieIntake: 'Aufnahme',
  expenditure: 'Verbrauch (TDEE)',
}

/** Kalorienaufnahme (Balken) gegen geschätzten Verbrauch (Linie). */
export default function CalorieChart({
  entries,
  profile,
}: {
  entries: DailyEntry[]
  profile: Profile
}) {
  const tdee = estimateTdee(entries, profile)
  const data = sortByDate(entries)
    .filter((e) => e.calorieIntake != null)
    .slice(-45)
    .map((e) => ({
      date: e.date,
      calorieIntake: e.calorieIntake as number,
      expenditure: tdee.tdee,
    }))

  if (data.length === 0) {
    return (
      <ChartCard title="Kalorien: Aufnahme vs. Verbrauch">
        <div className="grid h-full place-items-center text-sm text-ink-500">
          Noch keine Kaloriendaten erfasst.
        </div>
      </ChartCard>
    )
  }

  return (
    <ChartCard
      title="Kalorien: Aufnahme vs. Verbrauch"
      subtitle={`Geschätzter Verbrauch (TDEE): ${tdee.tdee.toLocaleString('de-DE')} kcal/Tag`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
          <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" tickFormatter={(d) => fmtDate(d)} {...axisProps} minTickGap={28} />
          <YAxis width={48} {...axisProps} />
          <Tooltip
            {...tooltipStyle}
            labelFormatter={(d) => fmtDate(d, { day: '2-digit', month: 'long' })}
            formatter={(v: number, name) => [
              `${Math.round(v).toLocaleString('de-DE')} kcal`,
              LABELS[name as string] ?? name,
            ]}
          />
          <Legend formatter={(v) => <span className="text-xs text-ink-400">{LABELS[v] ?? v}</span>} />
          <Bar dataKey="calorieIntake" fill={chartColors.intake} radius={[3, 3, 0, 0]} maxBarSize={18} />
          <Line
            type="monotone"
            dataKey="expenditure"
            stroke={chartColors.expenditure}
            strokeWidth={2.5}
            strokeDasharray="5 4"
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
