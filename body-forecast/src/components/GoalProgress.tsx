import { fmtKg } from '../lib/format'

interface GoalProgressProps {
  startWeight: number
  currentWeight: number
  targetWeight: number
}

/** Fortschrittsbalken vom Startgewicht zum Zielgewicht. */
export default function GoalProgress({
  startWeight,
  currentWeight,
  targetWeight,
}: GoalProgressProps) {
  const total = Math.abs(startWeight - targetWeight)
  const done = Math.abs(startWeight - currentWeight)
  const pct = total > 0 ? Math.min(100, Math.max(0, (done / total) * 100)) : 0
  const remaining = currentWeight - targetWeight

  return (
    <div className="card p-5">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-sm font-semibold text-ink-100">Fortschritt zum Ziel</h2>
        <span className="text-xs text-ink-400">{Math.round(pct)} %</span>
      </div>

      <div className="relative h-3 w-full overflow-hidden rounded-full bg-ink-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-accent-dark to-accent-soft transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="mt-3 flex justify-between text-xs text-ink-400">
        <span>Start {fmtKg(startWeight)}</span>
        <span className="font-medium text-ink-200">Aktuell {fmtKg(currentWeight, 2)}</span>
        <span>Ziel {fmtKg(targetWeight)}</span>
      </div>

      <p className="mt-3 text-sm text-ink-300">
        {remaining > 0.05 ? (
          <>
            Noch <span className="font-semibold text-accent-soft">{fmtKg(remaining, 1)}</span> bis zum Ziel.
          </>
        ) : (
          <span className="font-semibold text-accent-soft">Ziel erreicht 🎉</span>
        )}
      </p>
    </div>
  )
}
