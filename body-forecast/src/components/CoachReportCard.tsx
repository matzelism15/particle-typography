import { useEffect, useState } from 'react'
import type { DailyEntry, Profile, Settings } from '../types'
import type { BodyModel } from '../lib/bodyModel'
import type { ForecastResult } from '../lib/forecast'
import { generateCoachReport, type CoachReport } from '../lib/coach'
import { fmtKcal } from '../lib/format'

interface Props {
  entries: DailyEntry[]
  profile: Profile
  model: BodyModel
  forecast: ForecastResult
  settings: Settings
  name?: string
}

/** KI-Morgenbericht. Zahlen lokal & nachvollziehbar, Fließtext ggf. vom gewählten Provider. */
export default function CoachReportCard({ entries, profile, model, forecast, settings, name }: Props) {
  const [report, setReport] = useState<CoachReport | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    generateCoachReport(entries, profile, model, forecast, settings, name)
      .then((r) => active && setReport(r))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [entries, profile, model, forecast, settings, name])

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-ink-800 px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-accent/15 text-accent-soft">
            ✦
          </span>
          <h2 className="text-sm font-semibold text-ink-100">KI-Coach · Morgenbericht</h2>
        </div>
        <span className="text-[11px] text-ink-500">{report?.providerLabel ?? '…'}</span>
      </div>

      <div className="p-5">
        {loading && !report ? (
          <p className="text-sm text-ink-500">Bericht wird erstellt …</p>
        ) : report ? (
          <>
            <p className="text-[15px] leading-relaxed text-ink-100">{report.prose}</p>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Mini label="Kalorien heute" value={fmtKcal(report.recommendedIntake)} />
              <Mini label="Protein min." value={`${report.recommendedProtein} g`} />
              <Mini label="Erw. Defizit" value={report.expectedDeficit > 0 ? `${report.expectedDeficit} kcal` : '–'} />
              <Mini label="Training" value={report.recommendedTraining} small />
            </div>

            <details className="mt-4 text-xs text-ink-400">
              <summary className="cursor-pointer select-none text-ink-300 hover:text-ink-100">
                Begründung anzeigen
              </summary>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                {report.rationale.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </details>
          </>
        ) : null}
      </div>
    </div>
  )
}

function Mini({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="rounded-xl border border-ink-800 bg-ink-900/60 px-3 py-2">
      <p className="text-[10px] uppercase tracking-wide text-ink-500">{label}</p>
      <p className={`mt-0.5 font-semibold text-ink-100 ${small ? 'text-xs leading-snug' : 'text-base'}`}>
        {value}
      </p>
    </div>
  )
}
