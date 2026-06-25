import type { DailyEntry } from '../types'
import { averageOfLast, latestValue, sortByDate } from './calculations'
import { mean } from './stats'

/**
 * Einfaches, nachvollziehbares Erholungsmodell. Vergleicht aktuelle HRV, Schlaf und Ruhepuls
 * mit der persönlichen Baseline und leitet einen Score (0–100) + Trainingsempfehlung ab.
 */

export type RecoveryStatus = 'erschöpft' | 'mäßig' | 'erholt'
export type TrainingSuggestion = 'Ruhetag' | 'lockeres Training' | 'intensives Training'

export interface RecoveryState {
  score: number
  status: RecoveryStatus
  suggestion: TrainingSuggestion
  drivers: string[]
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n))
}

export function assessRecovery(entries: DailyEntry[]): RecoveryState {
  const drivers: string[] = []
  let score = 65 // neutraler Startwert

  // HRV: höher = besser erholt
  const hrv = latestValue(entries, 'hrv')
  const hrvBase = averageOfLast(entries, 'hrv', 21)
  if (hrv !== null && hrvBase !== null && hrvBase > 0) {
    const delta = (hrv - hrvBase) / hrvBase
    score += clamp(delta * 120, -25, 25)
    if (delta < -0.1) drivers.push(`HRV ${Math.round(delta * 100)} % unter Baseline`)
    else if (delta > 0.1) drivers.push(`HRV ${Math.round(delta * 100)} % über Baseline`)
  }

  // Ruhepuls: niedriger = besser erholt
  const rhr = latestValue(entries, 'restingHeartRate')
  const rhrBase = averageOfLast(entries, 'restingHeartRate', 21)
  if (rhr !== null && rhrBase !== null) {
    const delta = rhr - rhrBase
    score -= clamp(delta * 3, -15, 15)
    if (delta >= 3) drivers.push(`Ruhepuls ${Math.round(delta)} bpm erhöht`)
  }

  // Schlaf letzte Nacht vs. 14-Tage-Schnitt
  const sleep = latestValue(entries, 'sleepHours')
  const sleepBase = averageOfLast(entries, 'sleepHours', 14)
  if (sleep !== null) {
    if (sleep < 6) {
      score -= 12
      drivers.push(`nur ${sleep.toFixed(1)} h Schlaf`)
    } else if (sleep >= 7.5) {
      score += 8
      drivers.push(`${sleep.toFixed(1)} h Schlaf`)
    }
    if (sleepBase !== null && sleep < sleepBase - 1) drivers.push('Schlafdefizit vs. Schnitt')
  }

  // Akute Trainingsbelastung (letzte 3 Tage) dämpft Erholung
  const recent = sortByDate(entries).slice(-3)
  const recentTraining = mean(recent.map((e) => e.trainingMinutes ?? 0))
  if (recentTraining > 60) {
    score -= 8
    drivers.push('hohe Trainingsbelastung zuletzt')
  }

  score = Math.round(clamp(score, 0, 100))

  const status: RecoveryStatus = score >= 70 ? 'erholt' : score >= 45 ? 'mäßig' : 'erschöpft'
  const suggestion: TrainingSuggestion =
    score >= 70 ? 'intensives Training' : score >= 45 ? 'lockeres Training' : 'Ruhetag'

  if (drivers.length === 0) drivers.push('Werte im Normbereich')

  return { score, status, suggestion, drivers }
}
