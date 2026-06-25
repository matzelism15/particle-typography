import {
  CartesianGrid,
  Line,
  ComposedChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { DailyEntry, Profile } from '../../types'
import { computeTrendSeries } from '../../lib/calculations'
import { fmtDate } from '../../lib/format'
import { axisProps, chartColors, tooltipStyle } from './chartTheme'
import ChartCard from './ChartCard'

/** Tagesgewicht (Punkte) plus geglättetes Trendgewicht (Linie). */
export default function WeightTrendChart({
  entries,
  profile,
}: {
  entries: DailyEntry[]
  profile: Profile
}) {
  const data = computeTrendSeries(entries)
  const weights = data.map((d) => d.weight).filter((v): v is number => v !== null)
  if (weights.length === 0) {
    return (
      <ChartCard title="Gewicht & Trend">
        <Empty />
      </ChartCard>
    )
  }
  const min = Math.min(...weights, profile.targetWeight)
  const max = Math.max(...weights)

  return (
    <ChartCard title="Gewicht & Trend" subtitle="Tagesgewicht (Punkte) und geglättetes Trendgewicht (Linie)">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" tickFormatter={(d) => fmtDate(d)} {...axisProps} minTickGap={28} />
          <YAxis
            domain={[Math.floor(min - 1), Math.ceil(max + 1)]}
            tickFormatter={(v) => `${v}`}
            width={44}
            {...axisProps}
          />
          <Tooltip
            {...tooltipStyle}
            labelFormatter={(d) => fmtDate(d, { day: '2-digit', month: 'long' })}
            formatter={(v: number, name) => [`${v.toFixed(1)} kg`, name === 'trend' ? 'Trend' : 'Gewicht']}
          />
          <ReferenceLine
            y={profile.targetWeight}
            stroke={chartColors.target}
            strokeDasharray="4 4"
            label={{ value: `Ziel ${profile.targetWeight} kg`, fill: chartColors.target, fontSize: 11, position: 'insideTopRight' }}
          />
          <Scatter dataKey="weight" fill={chartColors.weight} fillOpacity={0.55} />
          <Line
            type="monotone"
            dataKey="trend"
            stroke={chartColors.trend}
            strokeWidth={2.5}
            dot={false}
            connectNulls
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

function Empty() {
  return (
    <div className="grid h-full place-items-center text-sm text-ink-500">
      Noch keine Gewichtsdaten vorhanden.
    </div>
  )
}
