import { useMemo } from 'react'
import { useData } from '../context/DataContext'
import StatCard from '../components/StatCard'
import GoalProgress from '../components/GoalProgress'
import RecommendationList from '../components/RecommendationList'
import CoachReportCard from '../components/CoachReportCard'
import BodyModelCard from '../components/BodyModelCard'
import ForecastChart from '../components/charts/ForecastChart'
import {
  currentComposition,
  currentTrendWeight,
  estimateTdee,
  movingAverageWeight,
} from '../lib/calculations'
import { trainBodyModel } from '../lib/bodyModel'
import { assessRecovery } from '../lib/recovery'
import { buildForecast, generateRecommendations } from '../lib/forecast'
import {
  fmtKcal,
  fmtKg,
  fmtLongDate,
  fmtNumber,
  fmtPercent,
  fmtSignedKcal,
} from '../lib/format'

type Page = 'dashboard' | 'entry' | 'charts'

export default function DashboardPage({ onNavigate }: { onNavigate: (p: Page) => void }) {
  const { entries, profile, settings } = useData()

  const model = useMemo(() => {
    const comp = currentComposition(entries)
    const trendWeight = currentTrendWeight(entries)
    const ma7 = movingAverageWeight(entries, 7)
    const ma14 = movingAverageWeight(entries, 14)
    const tdee = estimateTdee(entries, profile)
    const bodyModel = trainBodyModel(entries, profile)
    const recovery = assessRecovery(entries)
    const forecast = buildForecast(entries, profile)
    const recs = generateRecommendations(entries, profile, forecast)
    return { comp, trendWeight, ma7, ma14, tdee, bodyModel, recovery, forecast, recs }
  }, [entries, profile])

  const { comp, trendWeight, ma7, ma14, tdee, bodyModel, recovery, forecast, recs } = model
  const currentWeight = trendWeight ?? comp.weight

  if (currentWeight === null) {
    return (
      <div className="card p-8 text-center">
        <h2 className="text-lg font-semibold text-ink-100">Noch keine Daten</h2>
        <p className="mt-2 text-sm text-ink-400">
          Erfasse deinen ersten Messeintrag, um Trends und Prognose zu sehen.
        </p>
        <button onClick={() => onNavigate('entry')} className="btn-primary mt-4">
          Daten eingeben
        </button>
      </div>
    )
  }

  const remaining = currentWeight - profile.targetWeight

  return (
    <div className="space-y-5">
      {/* KI-Coach Morgenbericht */}
      <CoachReportCard
        entries={entries}
        profile={profile}
        model={bodyModel}
        forecast={forecast}
        settings={settings}
      />

      {/* Fortschritt + Erholung */}
      <div className="grid gap-3 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <GoalProgress
            startWeight={profile.startWeight}
            currentWeight={currentWeight}
            targetWeight={profile.targetWeight}
          />
        </div>
        <div className="card flex flex-col justify-center p-5">
          <p className="text-xs uppercase tracking-wide text-ink-500">Erholung heute</p>
          <p
            className={`mt-1 text-3xl font-semibold ${
              recovery.score >= 70
                ? 'text-accent-soft'
                : recovery.score >= 45
                  ? 'text-sky-300'
                  : 'text-amber-300'
            }`}
          >
            {recovery.score}
            <span className="text-base text-ink-500">/100</span>
          </p>
          <p className="mt-1 text-sm text-ink-300">
            {recovery.status} · {recovery.suggestion}
          </p>
          <p className="mt-1 text-[11px] text-ink-500">{recovery.drivers.join(' · ')}</p>
        </div>
      </div>

      {/* Kennzahlen */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <StatCard
          label="Aktuelles Gewicht"
          value={fmtKg(currentWeight, 1)}
          sub={`Ø 7 T: ${fmtKg(ma7, 1)} · Ø 14 T: ${fmtKg(ma14, 1)}`}
          hint="Trendgewicht (geglättet), nicht das Tagesgewicht"
          accent
        />
        <StatCard label="Zielgewicht" value={fmtKg(profile.targetWeight, 0)} sub={`Noch ${fmtKg(Math.max(0, remaining), 1)}`} />
        <StatCard label="Körperfettanteil" value={fmtPercent(comp.bodyFatPct)} />
        <StatCard label="Fettmasse" value={fmtKg(comp.fatMass)} />
        <StatCard label="Muskelmasse" value={fmtKg(comp.muscleMass)} />
        <StatCard label="Magermasse" value={fmtKg(comp.leanMass)} hint="Fettfreie Masse = Gewicht − Fettmasse" />
        <StatCard
          label="Ø Kalorienaufnahme"
          value={fmtKcal(tdee.avgIntake)}
          sub={`letzte ${tdee.windowDays} Tage`}
        />
        <StatCard
          label="Ø Kalorienverbrauch"
          value={fmtKcal(tdee.tdee)}
          sub={`Bilanz ${fmtSignedKcal(tdee.dailyBalance)}/Tag`}
          hint={`Geschätzt aus Trendgewicht & Aufnahme (Konfidenz: ${tdee.confidence})`}
        />
        <StatCard
          label="Zieldatum (≈)"
          value={forecast.targetDate ? fmtLongDate(forecast.targetDate) : 'nicht absehbar'}
          sub={
            forecast.targetDays != null
              ? `in ca. ${forecast.targetDays} Tagen`
              : 'kein Defizit erkennbar'
          }
          accent={!!forecast.targetDate}
        />
      </div>

      {/* Prognosehorizonte */}
      <div className="grid grid-cols-3 gap-3">
        {([
          ['in 7 Tagen', forecast.horizons.d7, 7],
          ['in 30 Tagen', forecast.horizons.d30, 30],
          ['in 90 Tagen', forecast.horizons.d90, 90],
        ] as const).map(([label, val, day]) => (
          <div key={label} className="card p-4 text-center">
            <p className="text-xs uppercase tracking-wide text-ink-500">{label}</p>
            <p className="mt-1 text-xl font-semibold text-ink-50">{fmtKg(val, 1)}</p>
            <p className="mt-0.5 text-[11px] text-ink-500">
              ±{fmtNumber(day === 7 ? 0.6 : day === 30 ? 0.8 : 1.5, 1)} kg
            </p>
          </div>
        ))}
      </div>

      {/* Gelerntes Körpermodell */}
      <BodyModelCard model={bodyModel} />

      {/* Prognosekurve */}
      <ForecastChart entries={entries} profile={profile} forecast={forecast} />

      {/* Empfehlungen */}
      <RecommendationList items={recs} />
    </div>
  )
}
