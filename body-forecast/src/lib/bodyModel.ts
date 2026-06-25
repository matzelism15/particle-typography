import type { Confidence, DailyEntry, LearnedFactor, Profile } from '../types'
import {
  KCAL_PER_KG,
  averageOfLast,
  avgProteinPerKg,
  computeTrendSeries,
  sortByDate,
} from './calculations'
import { confidenceFrom, linearRegression, median } from './stats'

/**
 * Adaptive Body Model – das täglich neu trainierte mathematische Modell des Körpers.
 *
 * Es lernt aus der eigenen Historie statt Durchschnittsformeln zu verwenden:
 *  - personalisierter TDEE mit Konfidenzintervall (Energiebilanz der Trendgewichts-Steigung),
 *  - Anteil Fett vs. Muskel an der Gewichtsänderung (proteinsensitiv),
 *  - individuelle Wasserreaktion auf Kohlenhydrate,
 *  - Effekt des Schlafs auf die Abnahmerate.
 *
 * Jeder Wert trägt eine Klartext-Erklärung und ein Konfidenzlabel (Nachvollziehbarkeit).
 */

export interface BodyModel {
  /** Personalisierter Gesamtumsatz (kcal/Tag). */
  tdee: number
  tdeeLow: number
  tdeeHigh: number
  avgIntake: number
  /** Energiebilanz pro Tag (negativ = Defizit). */
  dailyBalance: number
  /** Aktuelle Trendänderung in kg/Woche (negativ = Abnahme). */
  weeklyRateKg: number
  /** Anteil einer Gewichtsänderung, der aus Fett stammt (0..1). */
  fatFractionOfChange: number
  /** Gelernte Wasserreaktion auf Kohlenhydrate (kg pro +100 g Carbs am Folgetag). */
  waterPerCarb: LearnedFactor | null
  /** Gelernter Schlafeffekt (zusätzliche kg/Woche Abnahme pro Stunde Schlaf). */
  sleepEffect: LearnedFactor | null
  sampleSize: number
  windowDays: number
  confidence: Confidence
  /** Klartext-Erklärung der TDEE-Schätzung. */
  tdeeExplanation: string
}

function round(n: number, decimals = 1): number {
  const f = 10 ** decimals
  return Math.round(n * f) / f
}

/** Personalisierten TDEE per Regression der Trendgewichts-Steigung + Energiebilanz. */
function estimateEnergy(entries: DailyEntry[], profile: Profile) {
  const trend = computeTrendSeries(entries).filter((p) => p.trend !== null)
  const sorted = sortByDate(entries)
  const windowDays = Math.min(28, trend.length)

  // Fallback bei zu wenig Daten: BMR + aktive Kalorien + Thermogenese.
  if (trend.length < 7) {
    const avgActive = averageOfLast(entries, 'activeCalories', 14) ?? 0
    const avgIntake = averageOfLast(entries, 'calorieIntake', 14) ?? 0
    const tdee = Math.round(profile.bmr + avgActive + profile.bmr * 0.1)
    return {
      tdee,
      tdeeLow: Math.round(tdee * 0.9),
      tdeeHigh: Math.round(tdee * 1.1),
      avgIntake: Math.round(avgIntake),
      weeklyRateKg: 0,
      confidence: 'niedrig' as Confidence,
      windowDays: trend.length,
      explanation:
        'Noch wenig Daten – Schätzung aus Grundumsatz, aktiven Kalorien und Thermogenese (±10 %).',
    }
  }

  const windowTrend = trend.slice(-windowDays)
  const points = windowTrend.map((p, i) => ({ x: i, y: p.trend as number }))
  const reg = linearRegression(points)

  const windowEntries = sorted.slice(-windowDays)
  const intakeVals = windowEntries
    .map((e) => e.calorieIntake)
    .filter((v): v is number => typeof v === 'number')
  const avgIntake = intakeVals.length ? intakeVals.reduce((s, v) => s + v, 0) / intakeVals.length : 0

  const slopePerDay = reg?.slope ?? 0 // kg/Tag
  const seSlope = reg?.seSlope ?? 0
  const tdee = avgIntake - slopePerDay * KCAL_PER_KG
  // Unsicherheit aus dem Standardfehler der Steigung (95 %).
  const tdeeLow = avgIntake - (slopePerDay + 1.96 * seSlope) * KCAL_PER_KG
  const tdeeHigh = avgIntake - (slopePerDay - 1.96 * seSlope) * KCAL_PER_KG

  const confidence: Confidence =
    windowDays >= 21 && intakeVals.length >= 14
      ? 'hoch'
      : windowDays >= 14
        ? 'mittel'
        : 'niedrig'

  return {
    tdee: Math.round(tdee),
    tdeeLow: Math.round(Math.min(tdeeLow, tdeeHigh)),
    tdeeHigh: Math.round(Math.max(tdeeLow, tdeeHigh)),
    avgIntake: Math.round(avgIntake),
    weeklyRateKg: round(slopePerDay * 7, 2),
    confidence,
    windowDays,
    explanation: `Aus ${windowDays} Tagen: Trendgewicht ändert sich um ${round(
      slopePerDay * 7,
      2,
    )} kg/Woche bei Ø ${Math.round(avgIntake)} kcal Aufnahme → TDEE = Aufnahme − (Δ Gewicht × 7700).`,
  }
}

/** Fettanteil an der Gewichtsänderung – hohes Protein + Krafttraining schützen Muskulatur. */
function estimateFatFraction(entries: DailyEntry[]): number {
  const ppk = avgProteinPerKg(entries)
  const training = averageOfLast(entries, 'trainingMinutes', 14) ?? 0
  if (ppk !== null && ppk >= 1.6 && training >= 20) return 0.95
  if (ppk !== null && ppk >= 1.2 && training >= 10) return 0.88
  return 0.8
}

/** Lernt die Wasserreaktion auf Kohlenhydrate: Carbs(Tag d) → Δ Rohgewicht(d→d+1). */
function learnWaterResponse(entries: DailyEntry[]): LearnedFactor | null {
  const sorted = sortByDate(entries)
  const carbsList = sorted
    .map((e) => e.carbs)
    .filter((v): v is number => typeof v === 'number')
  if (carbsList.length < 10) return null
  const baseCarbs = median(carbsList)

  const points: { x: number; y: number }[] = []
  for (let i = 0; i < sorted.length - 1; i++) {
    const c = sorted[i].carbs
    const w0 = sorted[i].weight
    const w1 = sorted[i + 1].weight
    if (typeof c === 'number' && typeof w0 === 'number' && typeof w1 === 'number') {
      points.push({ x: c - baseCarbs, y: w1 - w0 })
    }
  }
  if (points.length < 10) return null

  const reg = linearRegression(points)
  if (!reg) return null

  const perHundred = round(reg.slope * 100, 2) // kg pro +100 g Carbs
  const conf = confidenceFrom(reg.n, Math.abs(reg.r))
  return {
    value: perHundred,
    confidence: conf,
    sampleSize: reg.n,
    explanation:
      perHundred >= 0
        ? `Nach +100 g Kohlenhydraten speicherst du am Folgetag im Schnitt +${perHundred} kg (v. a. Wasser/Glykogen).`
        : `Mehr Kohlenhydrate gehen bei dir nicht mit höherem Folgetag-Gewicht einher (${perHundred} kg/100 g).`,
  }
}

/** Lernt den Schlafeffekt: Schlafstunden → tägliche Trendänderung (kg/Tag). */
function learnSleepEffect(entries: DailyEntry[]): LearnedFactor | null {
  const trend = computeTrendSeries(entries)
  const byDate = new Map(trend.map((t) => [t.date, t.trend]))
  const sorted = sortByDate(entries)

  const points: { x: number; y: number }[] = []
  for (let i = 0; i < sorted.length - 1; i++) {
    const sleep = sorted[i].sleepHours
    const t0 = byDate.get(sorted[i].date)
    const t1 = byDate.get(sorted[i + 1].date)
    if (typeof sleep === 'number' && t0 != null && t1 != null) {
      points.push({ x: sleep, y: t1 - t0 })
    }
  }
  if (points.length < 14) return null

  const reg = linearRegression(points)
  if (!reg) return null

  // slope = kg/Tag pro Stunde Schlaf → kg/Woche; negativ = mehr Schlaf, mehr Abnahme.
  const perHourWeek = round(reg.slope * 7, 2)
  const conf = confidenceFrom(reg.n, Math.abs(reg.r))
  return {
    value: perHourWeek,
    confidence: conf,
    sampleSize: reg.n,
    explanation:
      perHourWeek <= 0
        ? `Pro Stunde mehr Schlaf nimmst du ca. ${Math.abs(perHourWeek)} kg/Woche besser ab.`
        : `Mehr Schlaf geht in deinen Daten nicht mit schnellerer Abnahme einher (${perHourWeek} kg/Woche pro Stunde).`,
  }
}

/** Trainiert das vollständige Body Model aus der aktuellen Datenlage. */
export function trainBodyModel(entries: DailyEntry[], profile: Profile): BodyModel {
  const energy = estimateEnergy(entries, profile)
  const sampleSize = computeTrendSeries(entries).filter((p) => p.trend !== null).length

  return {
    tdee: energy.tdee,
    tdeeLow: energy.tdeeLow,
    tdeeHigh: energy.tdeeHigh,
    avgIntake: energy.avgIntake,
    dailyBalance: Math.round(energy.avgIntake - energy.tdee),
    weeklyRateKg: energy.weeklyRateKg,
    fatFractionOfChange: estimateFatFraction(entries),
    waterPerCarb: learnWaterResponse(entries),
    sleepEffect: learnSleepEffect(entries),
    sampleSize,
    windowDays: energy.windowDays,
    confidence: energy.confidence,
    tdeeExplanation: energy.explanation,
  }
}
