import type { DailyEntry } from '../types'

/**
 * Erzeugt realistische Beispieldaten, die am heutigen Tag enden.
 *
 * Die Werte orientieren sich an den Vorgaben (Start 101,6 kg, Ziel 95 kg,
 * ~10.670 Schritte, Schlaf 6h27, Ruhepuls 52). Gewicht enthält bewusst
 * Wasser-/Glykogenrauschen, damit Trendglättung und Prognose sinnvoll greifen.
 *
 * Körperzusammensetzung wird – wie bei smarten Waagen üblich – nur an einigen
 * Tagen gemessen, nicht täglich.
 */

/** Deterministischer Pseudo-Zufall (mulberry32), damit Beispieldaten stabil sind. */
function mulberry32(seed: number): () => number {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10)
}

function round(n: number, decimals = 0): number {
  const f = 10 ** decimals
  return Math.round(n * f) / f
}

export function generateSampleData(days = 70): DailyEntry[] {
  const rand = mulberry32(20260625)
  /** symmetrisches Rauschen in [-mag, +mag] */
  const noise = (mag: number) => (rand() - 0.5) * 2 * mag

  const entries: DailyEntry[] = []
  const today = new Date()
  today.setHours(12, 0, 0, 0)

  for (let i = 0; i < days; i++) {
    const date = new Date(today)
    date.setDate(today.getDate() - (days - 1 - i))
    const p = days > 1 ? i / (days - 1) : 1 // 0 = Start, 1 = heute
    const weekday = date.getDay() // 0 = So

    // Trendgewicht sinkt sanft von 101,6 auf ~99,6 kg
    const trend = 101.6 - 2.0 * p
    // Wöchentliche Wasserwelle + Tagesrauschen
    const waterWave = Math.sin((i / 7) * Math.PI * 2) * 0.35
    const weight = round(trend + waterWave + noise(0.4), 1)

    const entry: DailyEntry = {
      id: `sample-${date.getTime()}`,
      date: isoDate(date),
      weight,
      calorieIntake: round(2500 + (weekday === 0 || weekday === 6 ? 230 : 0) + noise(320)),
      protein: round(165 + noise(18)),
      carbs: round(235 + noise(45)),
      fat: round(80 + noise(15)),
      steps: Math.max(3500, round(10670 + noise(2600))),
      sleepHours: round(Math.min(8.5, Math.max(4.8, 6.45 + noise(0.7))), 2),
      restingHeartRate: round(52 + noise(3)),
      hrv: round(46 + noise(9)),
    }
    entry.activeCalories = round((entry.steps ?? 0) * 0.045 + noise(60))

    // Krafttraining Mo/Mi/Fr/Sa
    if ([1, 3, 5, 6].includes(weekday)) {
      entry.trainingMinutes = round(50 + noise(10))
    } else {
      entry.trainingMinutes = 0
    }

    // Körperzusammensetzung nur alle ~3 Tage (und am letzten Tag)
    if (i % 3 === 0 || i === days - 1) {
      entry.fatMass = round(20.9 - 1.7 * p + noise(0.15), 1)
      entry.muscleMass = round(79.6 + 0.5 * p + noise(0.2), 1)
      entry.waterMass = round(54.7 + 0.6 * p + noise(0.2), 1)
      entry.boneMass = round(3.6 + noise(0.05), 1)
      entry.visceralFat = round(3.4 - 0.3 * p + noise(0.05), 1)
    }

    // Vitalwerte nur gelegentlich (alle ~5 Tage)
    if (i % 5 === 0 || i === days - 1) {
      entry.bloodPressureSys = round(124 - 2 * p + noise(5))
      entry.bloodPressureDia = round(80 - 1 * p + noise(4))
      entry.bloodGlucose = round(92 - 2 * p + noise(5))
    }

    entries.push(entry)
  }

  return entries
}
