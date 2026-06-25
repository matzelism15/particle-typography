import type { DailyEntry, Profile } from '../../types'
import { averageOfLast, currentTrendWeight } from '../calculations'
import type { BodyModel } from '../bodyModel'
import type { ForecastResult } from '../forecast'
import { assessRecovery } from '../recovery'
import { fmtLongDate } from '../format'
import type { CoachFacts } from './types'

function round5(n: number): number {
  return Math.round(n / 5) * 5
}
function round10(n: number): number {
  return Math.round(n / 10) * 10
}

/** Berechnet die deterministischen Tagesfakten für den Coach (nachvollziehbar). */
export function buildCoachFacts(
  entries: DailyEntry[],
  profile: Profile,
  model: BodyModel,
  forecast: ForecastResult,
  name?: string,
): CoachFacts {
  const trendWeight = currentTrendWeight(entries) ?? profile.startWeight
  const recovery = assessRecovery(entries)
  const wantsLoss = profile.targetWeight < trendWeight
  const remainingKg = Math.max(0, trendWeight - profile.targetWeight)
  const goalReached = trendWeight <= profile.targetWeight + 0.1

  // Zielkonformes Defizit: ~0,6 % Körpergewicht/Woche, gedeckelt auf 0,75 kg/Woche bzw. 600 kcal.
  let recommendedIntake = model.tdee
  let expectedDeficit = 0
  if (wantsLoss && !goalReached) {
    const weeklyLossKg = Math.min(0.75, trendWeight * 0.006)
    const dailyDeficit = Math.min(600, (weeklyLossKg * 7700) / 7)
    recommendedIntake = round10(model.tdee - dailyDeficit)
    expectedDeficit = model.tdee - recommendedIntake
  } else {
    recommendedIntake = round10(model.tdee)
  }

  const recommendedProtein = round5(trendWeight * 1.8)

  // Trainingsempfehlung: Erholung + Kraftanteil der letzten 14 Tage.
  const strengthMin = averageOfLast(entries, 'trainingMinutes', 14) ?? 0
  let recommendedTraining = recovery.suggestion as string
  if (recovery.suggestion === 'intensives Training') recommendedTraining = 'Intervall- oder intensives Ausdauertraining'
  else if (recovery.suggestion === 'lockeres Training') recommendedTraining = 'lockeres Ausdauertraining (Zone 2)'
  if (strengthMin < 20 && recovery.suggestion !== 'Ruhetag') {
    recommendedTraining += ' + eine Krafteinheit (Muskelerhalt)'
  }

  return {
    name,
    date: fmtLongDate(new Date()),
    trendWeight: Math.round(trendWeight * 10) / 10,
    targetWeight: profile.targetWeight,
    remainingKg: Math.round(remainingKg * 10) / 10,
    tdee: model.tdee,
    recommendedIntake,
    recommendedProtein,
    recommendedTraining,
    expectedDeficit,
    targetDate: forecast.targetDate,
    confidence: model.confidence,
    recovery,
    goalReached,
  }
}

/** Begründungsliste für die Empfehlung (immer lokal, immer sichtbar). */
export function buildRationale(facts: CoachFacts): string[] {
  const r: string[] = []
  r.push(`TDEE personalisiert auf ${facts.tdee} kcal (Konfidenz: ${facts.confidence}).`)
  r.push(`Erholung ${facts.recovery.score}/100 (${facts.recovery.status}): ${facts.recovery.drivers.join(', ')}.`)
  if (facts.expectedDeficit > 0) {
    r.push(`Empfohlenes Defizit ${facts.expectedDeficit} kcal → schonende Abnahme.`)
  }
  r.push(`Protein ${facts.recommendedProtein} g (~1,8 g/kg) für Muskelerhalt.`)
  if (facts.targetDate) r.push(`Bei Planeinhaltung Zielgewicht voraussichtlich am ${fmtLongDate(facts.targetDate)}.`)
  return r
}
