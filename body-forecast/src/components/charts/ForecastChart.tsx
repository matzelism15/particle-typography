import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { DailyEntry, Profile } from '../../types'
import { computeTrendSeries } from '../../lib/calculations'
import type { ForecastResult } from '../../lib/forecast'
import { fmtDate } from '../../lib/format'
import { axisProps, chartColors, tooltipStyle } from './chartTheme'
import ChartCard from './ChartCard'

interface Row {
  date: string
  actual?: number | null
  forecast?: number | null
  range?: [number, number]
}

/** Historisches Trendgewicht + Prognosekurve mit Unsicherheitsband bis zum Ziel. */
export default function ForecastChart({
  entries,
  profile,
  forecast,
}: {
  entries: DailyEntry[]
  profile: Profile
  forecast: ForecastResult
}) {
  const rows = new Map<string, Row>()

  // Verlauf: letzte 30 Trendpunkte
  const history = computeTrendSeries(entries).filter((p) => p.trend !== null).slice(-30)
  for (const p of history) {
    rows.set(p.date, { date: p.date, actual: p.trend })
  }

  // Prognosehorizont: bis kurz nach Zielerreichung, sonst 120 Tage
  const horizon = forecast.targetDays ? Math.min(forecast.targetDays + 10, 200) : 120
  for (const pt of forecast.points) {
    if (pt.dayIndex > horizon) break
    const existing = rows.get(pt.date) ?? { date: pt.date }
    rows.set(pt.date, {
      ...existing,
      forecast: pt.weight,
      range: [pt.lower, pt.upper],
      // Übergang am heutigen Tag: Linien verbinden
      actual: pt.dayIndex === 0 ? (existing.actual ?? pt.weight) : existing.actual,
    })
  }

  const data = [...rows.values()].sort((a, b) => a.date.localeCompare(b.date))
  const lows = forecast.points.slice(0, horizon + 1).map((p) => p.lower)
  const yMin = Math.floor(Math.min(profile.targetWeight, ...lows) - 1)
  const yMax = Math.ceil(forecast.startWeight + 1)

  return (
    <ChartCard
      title="Prognosekurve bis Zielgewicht"
      subtitle={`Geplante Aufnahme ${forecast.plannedIntake.toLocaleString('de-DE')} kcal · Unsicherheit ±0,5–1,5 kg`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" tickFormatter={(d) => fmtDate(d)} {...axisProps} minTickGap={36} />
          <YAxis domain={[yMin, yMax]} width={44} {...axisProps} />
          <Tooltip
            {...tooltipStyle}
            labelFormatter={(d) => fmtDate(d, { day: '2-digit', month: 'long', year: 'numeric' })}
            formatter={(value, name) => {
              if (name === 'range') return [null, null] as unknown as [string, string]
              const v = value as number
              return [`${v.toFixed(1)} kg`, name === 'actual' ? 'Trend (real)' : 'Prognose']
            }}
          />
          <ReferenceLine
            y={profile.targetWeight}
            stroke={chartColors.target}
            strokeDasharray="4 4"
            label={{
              value: `Ziel ${profile.targetWeight} kg`,
              fill: chartColors.target,
              fontSize: 11,
              position: 'insideBottomRight',
            }}
          />
          {forecast.targetDate && (
            <ReferenceLine
              x={forecast.targetDate}
              stroke={chartColors.target}
              strokeOpacity={0.5}
              strokeDasharray="2 4"
            />
          )}
          <Area
            dataKey="range"
            stroke="none"
            fill={chartColors.band}
            fillOpacity={0.13}
            connectNulls
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="actual"
            stroke={chartColors.weight}
            strokeWidth={2.5}
            dot={false}
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="forecast"
            stroke={chartColors.trend}
            strokeWidth={2.5}
            strokeDasharray="6 4"
            dot={false}
            connectNulls
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
