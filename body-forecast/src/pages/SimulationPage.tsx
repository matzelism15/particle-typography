import { useMemo, useState } from 'react'
import { useData } from '../context/DataContext'
import { trainBodyModel } from '../lib/bodyModel'
import { defaultScenario, runSimulation, type ScenarioInput } from '../lib/simulation'
import ScenarioChart from '../components/charts/ScenarioChart'
import StatCard from '../components/StatCard'
import { fmtKg, fmtLongDate, fmtSignedKcal } from '../lib/format'

interface SliderDef {
  key: keyof ScenarioInput
  label: string
  min: number
  max: number
  step: number
  unit?: string
}

const SLIDERS: SliderDef[] = [
  { key: 'days', label: 'Zeitraum', min: 7, max: 180, step: 1, unit: 'Tage' },
  { key: 'intake', label: 'Kalorienaufnahme', min: 1500, max: 4000, step: 50, unit: 'kcal' },
  { key: 'runsPerWeek', label: 'Laufeinheiten / Woche', min: 0, max: 7, step: 1 },
  { key: 'strengthPerWeek', label: 'Krafteinheiten / Woche', min: 0, max: 7, step: 1 },
  { key: 'minutesPerSession', label: 'Minuten pro Einheit', min: 20, max: 120, step: 5, unit: 'min' },
  { key: 'sleepHours', label: 'Schlaf', min: 4, max: 9, step: 0.5, unit: 'h' },
]

export default function SimulationPage() {
  const { entries, profile } = useData()
  const model = useMemo(() => trainBodyModel(entries, profile), [entries, profile])
  const [scenario, setScenario] = useState<ScenarioInput>(() => defaultScenario(model, profile))

  const result = useMemo(
    () => runSimulation(entries, profile, model, scenario),
    [entries, profile, model, scenario],
  )

  function set(key: keyof ScenarioInput, value: number) {
    setScenario((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-ink-50">Simulation</h2>
        <p className="text-sm text-ink-400">
          „Was wäre, wenn …?" – auf Basis deines gelernten Körpermodells (TDEE {model.tdee} kcal).
        </p>
      </div>

      {/* Regler */}
      <div className="card grid gap-5 p-5 sm:grid-cols-2">
        {SLIDERS.map((s) => (
          <div key={s.key}>
            <div className="mb-1 flex items-baseline justify-between">
              <label className="text-xs font-medium text-ink-300" htmlFor={`s-${s.key}`}>
                {s.label}
              </label>
              <span className="text-sm font-semibold text-accent-soft">
                {scenario[s.key]}
                {s.unit ? ` ${s.unit}` : ''}
              </span>
            </div>
            <input
              id={`s-${s.key}`}
              type="range"
              min={s.min}
              max={s.max}
              step={s.step}
              value={scenario[s.key]}
              onChange={(e) => set(s.key, Number(e.target.value))}
              className="w-full accent-accent"
            />
          </div>
        ))}
      </div>

      {/* Ergebnis-Kennzahlen */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Endgewicht" value={fmtKg(result.endWeight, 1)} accent />
        <StatCard label="Veränderung" value={fmtKg(result.totalChangeKg, 1)} sub={`Ø ${fmtSignedKcal(result.avgDailyBalance)}/Tag`} />
        <StatCard label="Fettmasse" value={fmtKg(result.endFatMass)} />
        <StatCard label="Muskelmasse" value={fmtKg(result.endMuscleMass)} />
      </div>

      <div className="card p-4">
        <p className="text-sm text-ink-300">
          {result.targetDate ? (
            <>
              Zielgewicht {profile.targetWeight} kg in diesem Szenario am{' '}
              <span className="font-semibold text-accent-soft">{fmtLongDate(result.targetDate)}</span>{' '}
              (Tag {result.targetDays}).
            </>
          ) : (
            <>
              In {scenario.days} Tagen wird das Zielgewicht mit diesem Szenario{' '}
              <span className="font-semibold text-amber-300">nicht</span> erreicht. Effektiver
              Verbrauch ≈ {result.effectiveTdee} kcal/Tag.
            </>
          )}
        </p>
      </div>

      <ScenarioChart result={result} targetWeight={profile.targetWeight} />

      <p className="text-[11px] text-ink-600">
        Simulation auf Basis von Energiebilanz + gelerntem Fettanteil/Schlafeffekt. Aktivität wird
        gegen deine jüngste Baseline gerechnet. Unsicherheit wächst mit dem Horizont.
      </p>
    </div>
  )
}
