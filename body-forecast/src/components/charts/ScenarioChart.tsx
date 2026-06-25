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
import type { ScenarioResult } from '../../lib/simulation'
import { fmtDate } from '../../lib/format'
import { axisProps, chartColors, tooltipStyle } from './chartTheme'
import ChartCard from './ChartCard'

/** Visualisiert ein simuliertes Szenario inkl. Unsicherheitsband. */
export default function ScenarioChart({
  result,
  targetWeight,
}: {
  result: ScenarioResult
  targetWeight: number
}) {
  const data = result.points.map((p) => ({
    date: p.date,
    weight: p.weight,
    range: [p.lower, p.upper] as [number, number],
  }))
  const lows = result.points.map((p) => p.lower)
  const yMin = Math.floor(Math.min(targetWeight, ...lows) - 1)
  const yMax = Math.ceil(Math.max(...result.points.map((p) => p.upper)) + 1)

  return (
    <ChartCard
      title="Simuliertes Gewicht"
      subtitle="Projektion des Szenarios mit Unsicherheitsband"
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid stroke={chartColors.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" tickFormatter={(d) => fmtDate(d)} {...axisProps} minTickGap={28} />
          <YAxis domain={[yMin, yMax]} width={44} {...axisProps} />
          <Tooltip
            {...tooltipStyle}
            labelFormatter={(d) => fmtDate(d, { day: '2-digit', month: 'long', year: 'numeric' })}
            formatter={(value, name) => {
              if (name === 'range') return [null, null] as unknown as [string, string]
              return [`${(value as number).toFixed(1)} kg`, 'Prognose']
            }}
          />
          <ReferenceLine
            y={targetWeight}
            stroke={chartColors.target}
            strokeDasharray="4 4"
            label={{ value: `Ziel ${targetWeight} kg`, fill: chartColors.target, fontSize: 11, position: 'insideBottomRight' }}
          />
          <Area dataKey="range" stroke="none" fill={chartColors.band} fillOpacity={0.13} isAnimationActive={false} />
          <Line type="monotone" dataKey="weight" stroke={chartColors.trend} strokeWidth={2.5} strokeDasharray="6 4" dot={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
