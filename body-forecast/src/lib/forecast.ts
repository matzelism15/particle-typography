import type { DailyEntry, Profile } from '../types'
import {
  KCAL_PER_KG,
  averageOfLast,
  avgProteinPerKg,
  currentComposition,
  currentTrendWeight,
  estimateTdee,
  type TdeeEstimate,
} from './calculations'

/**
 * Adaptive Umsatzanpassung: pro kg, das das Gewicht unter den Startwert sinkt,
 * fällt der TDEE um diesen Betrag (Basalumsatz + leichte adaptive Thermogenese).
 */
const TDEE_ADAPT_PER_KG = 18

/** Maximaler Prognosehorizont in Tagen. */
const MAX_DAYS = 400

function round(n: number, decimals = 1): number {
  const f = 10 ** decimals
  return Math.round(n * f) / f
}

/** Zahl mit deutschem Dezimalkomma formatieren. */
function de(n: number, decimals = 2): string {
  return n.toLocaleString('de-DE', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

function addDays(base: Date, days: number): Date {
  const d = new Date(base)
  d.setDate(d.getDate() + days)
  return d
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10)
}

/** Unsicherheitsradius (kg) wächst mit dem Horizont: ±0,5 → ±1,5 kg. */
export function uncertaintyForDay(dayIndex: number): number {
  return Math.min(1.5, Math.max(0.5, 0.5 + (dayIndex / 90) * 1.0))
}

export interface ForecastPoint {
  date: string
  dayIndex: number
  weight: number
  lower: number
  upper: number
  fatMass: number | null
  muscleMass: number | null
}

export interface ForecastResult {
  points: ForecastPoint[]
  startWeight: number
  plannedIntake: number
  tdee: TdeeEstimate
  /** Anteil des Gewichtsverlusts, der aus Fett stammt (Rest = Magermasse/Muskel). */
  fatFraction: number
  /** Projiziertes Trendgewicht nach 7 / 30 / 90 Tagen. */
  horizons: { d7: number | null; d30: number | null; d90: number | null }
  targetWeight: number
  targetDate: string | null
  targetDays: number | null
  reachable: boolean
  /** true = Gewicht sinkt (Defizit), false = stabil/steigend. */
  losing: boolean
}

export interface ForecastOptions {
  /** Geplante tägliche Kalorienaufnahme. Default: zuletzt gemessener Schnitt. */
  plannedIntake?: number
}

/**
 * Bestimmt den Fettanteil am Gewichtsverlust. Hohes Protein + Krafttraining
 * schützen die Muskulatur, sodass ein größerer Anteil aus Fett kommt.
 */
function determineFatFraction(entries: DailyEntry[]): number {
  const ppk = avgProteinPerKg(entries)
  const training = averageOfLast(entries, 'trainingMinutes', 14) ?? 0
  if (ppk !== null && ppk >= 1.6 && training >= 20) return 0.95
  if (ppk !== null && ppk >= 1.2 && training >= 10) return 0.88
  return 0.8
}

export function buildForecast(
  entries: DailyEntry[],
  profile: Profile,
  options: ForecastOptions = {},
): ForecastResult {
  const tdee = estimateTdee(entries, profile)
  const startWeight = currentTrendWeight(entries) ?? profile.startWeight
  const plannedIntake = Math.round(options.plannedIntake ?? tdee.avgIntake)
  const fatFraction = determineFatFraction(entries)

  const comp = currentComposition(entries)
  const startFat = comp.fatMass
  const startMuscle = comp.muscleMass

  const targetWeight = profile.targetWeight
  const wantsLoss = targetWeight < startWeight

  const today = new Date()
  today.setHours(12, 0, 0, 0)

  const points: ForecastPoint[] = []
  let weight = startWeight
  let targetDate: string | null = null
  let targetDays: number | null = null

  for (let day = 0; day <= MAX_DAYS; day++) {
    if (day > 0) {
      // TDEE sinkt mit fallendem Gewicht (adaptive Anpassung).
      const tdeeAdj = tdee.tdee - (startWeight - weight) * TDEE_ADAPT_PER_KG
      const balance = plannedIntake - tdeeAdj // negativ = Defizit
      weight += balance / KCAL_PER_KG
    }

    const totalDelta = weight - startWeight
    const fatMass = startFat !== null ? round(startFat + fatFraction * totalDelta, 1) : null
    const muscleMass =
      startMuscle !== null ? round(startMuscle + (1 - fatFraction) * totalDelta, 1) : null
    const u = uncertaintyForDay(day)

    points.push({
      date: isoDate(addDays(today, day)),
      dayIndex: day,
      weight: round(weight, 2),
      lower: round(weight - u, 2),
      upper: round(weight + u, 2),
      fatMass,
      muscleMass,
    })

    // Zielerreichung erfassen (erste Überschreitung der Zielmarke).
    if (targetDate === null) {
      if (wantsLoss && weight <= targetWeight) {
        targetDate = isoDate(addDays(today, day))
        targetDays = day
      } else if (!wantsLoss && weight >= targetWeight) {
        targetDate = isoDate(addDays(today, day))
        targetDays = day
      }
    }
  }

  const losing = plannedIntake < tdee.tdee
  // Erreichbar nur, wenn die Richtung der Bilanz zum Ziel passt.
  const reachable =
    targetDate !== null && ((wantsLoss && losing) || (!wantsLoss && !losing))

  const at = (d: number) => points.find((p) => p.dayIndex === d)?.weight ?? null

  return {
    points,
    startWeight: round(startWeight, 2),
    plannedIntake,
    tdee,
    fatFraction,
    horizons: { d7: at(7), d30: at(30), d90: at(90) },
    targetWeight,
    targetDate: reachable ? targetDate : null,
    targetDays: reachable ? targetDays : null,
    reachable,
    losing,
  }
}

export type RecommendationTone = 'positiv' | 'hinweis' | 'warnung'

export interface Recommendation {
  tone: RecommendationTone
  title: string
  detail: string
}

/** Leitet konkrete, nicht-medizinische Handlungsempfehlungen ab. */
export function generateRecommendations(
  entries: DailyEntry[],
  profile: Profile,
  forecast: ForecastResult,
): Recommendation[] {
  const recs: Recommendation[] = []
  const wantsLoss = profile.targetWeight < forecast.startWeight

  // 1) Energiebilanz
  if (wantsLoss && !forecast.losing) {
    recs.push({
      tone: 'warnung',
      title: 'Kein Defizit erkennbar',
      detail:
        'Deine geplante Aufnahme liegt über dem geschätzten Verbrauch. Reduziere die Kalorien um 300–500 kcal/Tag, um das Ziel zu erreichen.',
    })
  } else if (wantsLoss && forecast.losing) {
    const deficit = forecast.tdee.tdee - forecast.plannedIntake
    recs.push({
      tone: 'positiv',
      title: 'Defizit im sinnvollen Bereich',
      detail: `Dein Defizit liegt bei rund ${deficit} kcal/Tag. Das entspricht ca. ${de(
        (deficit * 7) / KCAL_PER_KG,
      )} kg pro Woche.`,
    })
  }

  // 2) Tempo (Muskelschutz)
  const weeklyLoss = ((forecast.tdee.tdee - forecast.plannedIntake) * 7) / KCAL_PER_KG
  const weeklyPct = (weeklyLoss / forecast.startWeight) * 100
  if (wantsLoss && weeklyPct > 1) {
    recs.push({
      tone: 'warnung',
      title: 'Abnahme könnte zu schnell sein',
      detail: `Mehr als 1 % Körpergewicht pro Woche (${de(
        weeklyLoss,
      )} kg) erhöht das Risiko für Muskelabbau. Etwas weniger Defizit schont die Magermasse.`,
    })
  }

  // 3) Protein
  const ppk = avgProteinPerKg(entries)
  if (ppk !== null && ppk < 1.6) {
    recs.push({
      tone: 'hinweis',
      title: 'Protein erhöhen',
      detail: `Aktuell ca. ${de(ppk)} g/kg. Für Muskelerhalt im Defizit sind 1,6–2,2 g/kg empfehlenswert.`,
    })
  } else if (ppk !== null) {
    recs.push({
      tone: 'positiv',
      title: 'Proteinzufuhr gut',
      detail: `Mit ca. ${de(ppk)} g/kg unterstützt du den Muskelerhalt im Defizit.`,
    })
  }

  // 4) Krafttraining
  const training = averageOfLast(entries, 'trainingMinutes', 14) ?? 0
  if (training < 20) {
    recs.push({
      tone: 'hinweis',
      title: 'Krafttraining einbauen',
      detail:
        'Regelmäßiges Krafttraining ist der wirksamste Reiz, um Muskelmasse während der Abnahme zu halten.',
    })
  }

  // 5) Schlaf
  const sleep = averageOfLast(entries, 'sleepHours', 14)
  if (sleep !== null && sleep < 7) {
    recs.push({
      tone: 'hinweis',
      title: 'Mehr Schlaf anstreben',
      detail: `Ø ${Math.floor(sleep)}h${Math.round((sleep % 1) * 60)
        .toString()
        .padStart(2, '0')}. Unter 7 h können Regeneration, Appetitregulation und Trainingsleistung leiden.`,
    })
  }

  return recs
}
