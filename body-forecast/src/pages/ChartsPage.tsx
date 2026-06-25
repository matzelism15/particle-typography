import { useMemo } from 'react'
import { useData } from '../context/DataContext'
import WeightTrendChart from '../components/charts/WeightTrendChart'
import CompositionChart from '../components/charts/CompositionChart'
import CalorieChart from '../components/charts/CalorieChart'
import SleepHrvChart from '../components/charts/SleepHrvChart'
import TrainingLoadChart from '../components/charts/TrainingLoadChart'
import VitalsChart from '../components/charts/VitalsChart'
import ForecastChart from '../components/charts/ForecastChart'
import { buildForecast } from '../lib/forecast'

export default function ChartsPage() {
  const { entries, profile } = useData()
  const forecast = useMemo(() => buildForecast(entries, profile), [entries, profile])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-ink-50">Diagramme</h2>
        <p className="text-sm text-ink-400">
          Verlauf von Gewicht, Körperzusammensetzung, Energiebilanz und Prognose.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <WeightTrendChart entries={entries} profile={profile} />
        <CompositionChart entries={entries} />
        <CalorieChart entries={entries} profile={profile} />
        <SleepHrvChart entries={entries} />
        <TrainingLoadChart entries={entries} />
        <VitalsChart entries={entries} />
      </div>

      <ForecastChart entries={entries} profile={profile} forecast={forecast} />

      <CompositionWaterNote />
    </div>
  )
}

function CompositionWaterNote() {
  return (
    <div className="card flex flex-col justify-center p-5 text-sm text-ink-400">
      <h3 className="mb-2 text-sm font-semibold text-ink-100">Hinweis zur Methodik</h3>
      <p className="leading-relaxed">
        Prognosen beruhen auf dem geglätteten <span className="text-ink-200">Trendgewicht</span> und
        der Annahme <span className="text-ink-200">1 kg Fett ≈ 7.700 kcal</span>. Tägliche Wasser-
        und Glykogenschwankungen werden bewusst herausgemittelt. Bei sinkendem Gewicht wird der
        geschätzte Verbrauch leicht nach unten korrigiert. Hohe Proteinzufuhr und Krafttraining
        verschieben den Gewichtsverlust stärker in Richtung Fettabbau.
      </p>
    </div>
  )
}
