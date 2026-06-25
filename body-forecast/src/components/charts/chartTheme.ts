/** Gemeinsame Farb- und Stilwerte für alle Diagramme (dunkles Theme). */
export const chartColors = {
  weight: '#94a3b8',
  trend: '#10b981',
  fat: '#f59e0b',
  muscle: '#38bdf8',
  intake: '#6366f1',
  expenditure: '#10b981',
  band: '#10b981',
  target: '#f43f5e',
  grid: '#1e293b',
  axis: '#64748b',
}

export const axisProps = {
  stroke: chartColors.axis,
  tick: { fill: chartColors.axis, fontSize: 11 },
  tickLine: false,
}

export const tooltipStyle = {
  contentStyle: {
    backgroundColor: '#0f172a',
    border: '1px solid #1e293b',
    borderRadius: '0.75rem',
    fontSize: '12px',
    color: '#e2e8f0',
  },
  labelStyle: { color: '#94a3b8' },
  itemStyle: { color: '#e2e8f0' },
}
