import type { Confidence, DailyEntry, NumericField, Profile } from '../types'

export type { Confidence }

/** kcal pro kg Körperfett (Energiedichte) – Standardannahme des Modells. */
export const KCAL_PER_KG = 7700

/** Glättungsfaktor für das Trendgewicht (EMA). Kleiner = träger/glatter. */
const TREND_ALPHA = 0.12

function round(n: number, decimals = 1): number {
  const f = 10 ** decimals
  return Math.round(n * f) / f
}

/** Einträge aufsteigend nach Datum. */
export function sortByDate(entries: DailyEntry[]): DailyEntry[] {
  return [...entries].sort((a, b) => a.date.localeCompare(b.date))
}

/** Letzter (neuester) gemessener Wert eines Feldes. */
export function latestValue(
  entries: DailyEntry[],
  field: NumericField,
): number | null {
  const sorted = sortByDate(entries)
  for (let i = sorted.length - 1; i >= 0; i--) {
    const v = sorted[i][field]
    if (typeof v === 'number' && !Number.isNaN(v)) return v
  }
  return null
}

/** Eintrag, der den letzten gemessenen Wert eines Feldes enthält. */
export function latestEntryWith(
  entries: DailyEntry[],
  field: NumericField,
): DailyEntry | null {
  const sorted = sortByDate(entries)
  for (let i = sorted.length - 1; i >= 0; i--) {
    const v = sorted[i][field]
    if (typeof v === 'number' && !Number.isNaN(v)) return sorted[i]
  }
  return null
}

/** Durchschnitt der letzten `n` vorhandenen Werte eines Feldes. */
export function averageOfLast(
  entries: DailyEntry[],
  field: NumericField,
  n: number,
): number | null {
  const values = sortByDate(entries)
    .map((e) => e[field])
    .filter((v): v is number => typeof v === 'number' && !Number.isNaN(v))
  if (values.length === 0) return null
  const slice = values.slice(-n)
  return slice.reduce((s, v) => s + v, 0) / slice.length
}

export interface TrendPoint {
  date: string
  weight: number | null
  trend: number | null
}

/**
 * Trendgewicht per exponentiell gewichtetem gleitenden Mittel (Hacker's-Diet-Prinzip).
 * Glättet Wasser- und Glykogenschwankungen heraus.
 */
export function computeTrendSeries(entries: DailyEntry[]): TrendPoint[] {
  const sorted = sortByDate(entries)
  let trend: number | null = null
  return sorted.map((e) => {
    if (typeof e.weight === 'number' && !Number.isNaN(e.weight)) {
      trend = trend === null ? e.weight : trend + TREND_ALPHA * (e.weight - trend)
    }
    return {
      date: e.date,
      weight: typeof e.weight === 'number' ? e.weight : null,
      trend: trend === null ? null : round(trend, 2),
    }
  })
}

/** Aktuelles (neuestes) Trendgewicht. */
export function currentTrendWeight(entries: DailyEntry[]): number | null {
  const series = computeTrendSeries(entries)
  for (let i = series.length - 1; i >= 0; i--) {
    if (series[i].trend !== null) return series[i].trend
  }
  return null
}

/** Gleitender Mittelwert des Gewichts über die letzten `windowDays` Tage. */
export function movingAverageWeight(
  entries: DailyEntry[],
  windowDays: number,
): number | null {
  return averageOfLast(entries, 'weight', windowDays)
}

export type TdeeMethod = 'trend' | 'fallback'

export interface TdeeEstimate {
  /** Geschätzter Gesamtumsatz in kcal/Tag. */
  tdee: number
  /** Durchschnittliche Kalorienaufnahme im Schätzfenster. */
  avgIntake: number
  /** Tägliches Defizit (negativ) bzw. Überschuss (positiv): avgIntake - tdee. */
  dailyBalance: number
  method: TdeeMethod
  confidence: Confidence
  /** Anzahl Tage im Schätzfenster. */
  windowDays: number
}

/**
 * Schätzt den TDEE aus Trendgewichtsentwicklung und Kalorienaufnahme:
 *
 *   TDEE = ø Aufnahme − (ΔTrendgewicht × 7700) / Tage
 *
 * Fällt auf einen Grundumsatz-basierten Wert zurück, wenn zu wenig Daten da sind.
 */
export function estimateTdee(entries: DailyEntry[], profile: Profile): TdeeEstimate {
  const series = computeTrendSeries(entries).filter((p) => p.trend !== null)
  const sorted = sortByDate(entries)

  // Schätzfenster: bis zu 28 Tage, mindestens aber alles Vorhandene.
  const windowDays = Math.min(28, series.length)
  const windowEntries = sorted.slice(-windowDays)
  const intakeValues = windowEntries
    .map((e) => e.calorieIntake)
    .filter((v): v is number => typeof v === 'number')

  const enoughData = series.length >= 7 && intakeValues.length >= 5

  if (!enoughData) {
    // Fallback: Grundumsatz + aktive Kalorien + Thermogenese der Nahrung (~10%).
    const avgActive = averageOfLast(entries, 'activeCalories', 14) ?? 0
    const tdee = Math.round(profile.bmr + avgActive + profile.bmr * 0.1)
    const avgIntake = averageOfLast(entries, 'calorieIntake', 14) ?? 0
    return {
      tdee,
      avgIntake: Math.round(avgIntake),
      dailyBalance: Math.round(avgIntake - tdee),
      method: 'fallback',
      confidence: 'niedrig',
      windowDays: series.length,
    }
  }

  const trendStart = series[series.length - windowDays].trend as number
  const trendEnd = series[series.length - 1].trend as number
  const avgIntake = intakeValues.reduce((s, v) => s + v, 0) / intakeValues.length

  const deltaWeight = trendEnd - trendStart // negativ bei Abnahme
  const tdee = avgIntake - (deltaWeight * KCAL_PER_KG) / windowDays

  const confidence: Confidence =
    windowDays >= 21 && intakeValues.length >= 14
      ? 'hoch'
      : windowDays >= 14
        ? 'mittel'
        : 'niedrig'

  return {
    tdee: Math.round(tdee),
    avgIntake: Math.round(avgIntake),
    dailyBalance: Math.round(avgIntake - tdee),
    method: 'trend',
    confidence,
    windowDays,
  }
}

export interface BodyComposition {
  weight: number | null
  fatMass: number | null
  muscleMass: number | null
  /** Magermasse (fettfreie Masse) = Gewicht − Fettmasse. */
  leanMass: number | null
  waterMass: number | null
  visceralFat: number | null
  /** Körperfettanteil in %. */
  bodyFatPct: number | null
  /** Datum der zugrunde liegenden Gewichtsmessung. */
  date: string | null
}

/** Aktuelle Körperzusammensetzung aus den jeweils neuesten Messwerten. */
export function currentComposition(entries: DailyEntry[]): BodyComposition {
  const weightEntry = latestEntryWith(entries, 'weight')
  const weight = weightEntry?.weight ?? null
  const fatMass = latestValue(entries, 'fatMass')
  const muscleMass = latestValue(entries, 'muscleMass')
  const waterMass = latestValue(entries, 'waterMass')
  const visceralFat = latestValue(entries, 'visceralFat')

  const leanMass = weight !== null && fatMass !== null ? round(weight - fatMass, 1) : null
  const bodyFatPct =
    weight !== null && fatMass !== null && weight > 0
      ? round((fatMass / weight) * 100, 1)
      : null

  return {
    weight,
    fatMass,
    muscleMass,
    leanMass,
    waterMass,
    visceralFat,
    bodyFatPct,
    date: weightEntry?.date ?? null,
  }
}

/** Durchschnittliches Protein pro kg Körpergewicht (für Muskelschutz-Logik). */
export function avgProteinPerKg(entries: DailyEntry[]): number | null {
  const protein = averageOfLast(entries, 'protein', 14)
  const weight = currentTrendWeight(entries)
  if (protein === null || weight === null || weight <= 0) return null
  return protein / weight
}
