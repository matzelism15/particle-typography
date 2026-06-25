import type { ReactNode } from 'react'

interface StatCardProps {
  label: string
  value: ReactNode
  sub?: ReactNode
  hint?: string
  accent?: boolean
}

/** Kompakte Kennzahl-Kachel für das Dashboard. */
export default function StatCard({ label, value, sub, hint, accent }: StatCardProps) {
  return (
    <div className={`card p-4 ${accent ? 'border-accent/40 bg-accent/5' : ''}`}>
      <div className="flex items-start justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-ink-500">{label}</p>
        {hint && (
          <span className="text-ink-600" title={hint} aria-label={hint}>
            ⓘ
          </span>
        )}
      </div>
      <p className={`mt-2 text-2xl font-semibold ${accent ? 'text-accent-soft' : 'text-ink-50'}`}>
        {value}
      </p>
      {sub && <p className="mt-1 text-xs text-ink-400">{sub}</p>}
    </div>
  )
}
