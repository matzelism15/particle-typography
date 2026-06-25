import type { DailyEntry, Profile } from '../types'
import {
  KCAL_PER_KG,
  averageOfLast,
  currentComposition,
  currentTrendWeight,
} from './calculations'
import type { BodyModel } from './bodyModel'

/**
 * Simulations-Engine: projiziert ein beliebiges Szenario auf Basis des gelernten Body Model.
 * Liefert Gewicht/Fett/Muskel-Verlauf, Zieltermin und Unsicherheitsband.
 */

export interface ScenarioInput {
  days: number
  intake: number
  runsPerWeek: number
  strengthPerWeek: number
  minutesPerSession: number
  sleepHours: number
}

export interface ScenarioPoint {
  dayIndex: number
  date: string
  weight: number
  lower: number
  upper: number
  fatMass: number | null
  muscleMass: number | null
}

export interface ScenarioResult {
  points: ScenarioPoint[]
  endWeight: number
  endFatMass: number | null
  endMuscleMass: number | null
  totalChangeKg: number
  avgDailyBalance: number
  effectiveTdee: number
  targetDate: string | null
  targetDays: number | null
}

/** geschätzter Energieverbrauch pro Trainingsminute nach Typ. */
const KCAL_PER_MIN = { run: 11, strength: 6 }
const TDEE_ADAPT_PER_KG = 18

function round(n: number, decimals = 1): number {
  const f = 10 ** decimals
  return Math.round(n * f) / f
}

function isoDate(base: Date, addDays: number): string {
  const d = new Date(base)
  d.setDate(d.getDate() + addDays)
  return d.toISOString().slice(0, 10)
}

export function defaultScenario(model: BodyModel, profile: Profile): ScenarioInput {
  void profile
  return {
    days: 30,
    intake: Math.max(1500, Math.round((model.avgIntake - 150) / 50) * 50),
    runsPerWeek: 4,
    strengthPerWeek: 2,
    minutesPerSession: 45,
    sleepHours: 7,
  }
}

export function runSimulation(
  entries: DailyEntry[],
  profile: Profile,
  model: BodyModel,
  input: ScenarioInput,
): ScenarioResult {
  const startWeight = currentTrendWeight(entries) ?? profile.startWeight
  const comp = currentComposition(entries)
  const startFat = comp.fatMass
  const startMuscle = comp.muscleMass

  // Aktivität des Szenarios gegen die jüngste Baseline (Doppelzählung vermeiden,
  // da der TDEE bereits die bisherige Aktivität enthält).
  const recentActivePerDay = averageOfLast(entries, 'activeCalories', 14) ?? 0
  const scenarioWeeklyActive =
    input.runsPerWeek * input.minutesPerSession * KCAL_PER_MIN.run +
    input.strengthPerWeek * input.minutesPerSession * KCAL_PER_MIN.strength
  const scenarioActivePerDay = scenarioWeeklyActive / 7
  const activityDelta = scenarioActivePerDay - recentActivePerDay

  // Schlafeffekt: Abweichung der geplanten Schlafdauer von der Baseline.
  const recentSleep = averageOfLast(entries, 'sleepHours', 14) ?? input.sleepHours
  const sleepDelta = input.sleepHours - recentSleep
  // sleepEffect.value = kg/Woche pro Stunde (negativ = mehr Schlaf, mehr Abnahme)
  const sleepKcalPerDay = model.sleepEffect
    ? (-(model.sleepEffect.value) * sleepDelta * KCAL_PER_KG) / 7
    : 0

  const baseTdee = model.tdee
  const targetWeight = profile.targetWeight
  const wantsLoss = targetWeight < startWeight

  const today = new Date()
  today.setHours(12, 0, 0, 0)

  const points: ScenarioPoint[] = []
  let weight = startWeight
  let balanceSum = 0
  let targetDate: string | null = null
  let targetDays: number | null = null

  for (let day = 0; day <= input.days; day++) {
    if (day > 0) {
      const tdeeAdj =
        baseTdee + activityDelta - (startWeight - weight) * TDEE_ADAPT_PER_KG
      const balance = input.intake - tdeeAdj - sleepKcalPerDay
      balanceSum += balance
      weight += balance / KCAL_PER_KG
    }

    const totalDelta = weight - startWeight
    const fatMass = startFat !== null ? round(startFat + model.fatFractionOfChange * totalDelta, 1) : null
    const muscleMass =
      startMuscle !== null
        ? round(startMuscle + (1 - model.fatFractionOfChange) * totalDelta, 1)
        : null
    const u = Math.min(2.0, Math.max(0.4, 0.4 + (day / 90) * 1.1))

    points.push({
      dayIndex: day,
      date: isoDate(today, day),
      weight: round(weight, 2),
      lower: round(weight - u, 2),
      upper: round(weight + u, 2),
      fatMass,
      muscleMass,
    })

    if (targetDate === null) {
      if ((wantsLoss && weight <= targetWeight) || (!wantsLoss && weight >= targetWeight)) {
        targetDate = isoDate(today, day)
        targetDays = day
      }
    }
  }

  const end = points[points.length - 1]
  return {
    points,
    endWeight: end.weight,
    endFatMass: end.fatMass,
    endMuscleMass: end.muscleMass,
    totalChangeKg: round(end.weight - startWeight, 2),
    avgDailyBalance: Math.round(balanceSum / input.days),
    effectiveTdee: Math.round(baseTdee + activityDelta),
    targetDate,
    targetDays,
  }
}
