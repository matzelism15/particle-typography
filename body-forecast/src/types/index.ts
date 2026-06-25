/**
 * Zentrale Typdefinitionen für Body Forecast.
 *
 * Hinweis: Body Forecast stellt keine medizinische Diagnose. Alle Werte sind
 * persönliche Messdaten und daraus abgeleitete Trends bzw. Prognosen.
 */

/** Ein täglicher Messeintrag. Alle Messwerte sind optional, da nicht jeden Tag
 * jeder Wert erfasst wird (z. B. Körperzusammensetzung nur 1–2x pro Woche). */
export interface DailyEntry {
  id: string
  /** ISO-Datum im Format yyyy-mm-dd */
  date: string

  // Körpermessung
  weight?: number // kg
  fatMass?: number // kg
  muscleMass?: number // kg
  waterMass?: number // kg
  boneMass?: number // kg
  visceralFat?: number // Index

  // Vitalwerte
  bloodPressureSys?: number // mmHg
  bloodPressureDia?: number // mmHg
  bloodGlucose?: number // mg/dl

  // Ernährung
  calorieIntake?: number // kcal
  protein?: number // g
  carbs?: number // g
  fat?: number // g

  // Bewegung
  steps?: number
  activeCalories?: number // kcal
  trainingMinutes?: number

  // Erholung
  sleepHours?: number // Stunden (dezimal, z. B. 6.45)
  restingHeartRate?: number // bpm
  hrv?: number // ms (optional)
}

/** Stammdaten der Person. Werden für TDEE-Fallback und Zielwerte genutzt. */
export interface Profile {
  age: number
  heightCm: number
  sex: 'male' | 'female'
  startWeight: number // kg
  targetWeight: number // kg
  bmr: number // kcal (Grundumsatz)
}

/** Schlüssel der numerischen Eingabefelder für generische Formulare/Charts. */
export type NumericField = Exclude<keyof DailyEntry, 'id' | 'date'>

// ─── Konfidenz & erklärbare Faktoren ────────────────────────────────────────

export type Confidence = 'hoch' | 'mittel' | 'niedrig'

/** Ein gelernter Modellparameter inkl. Erklärung und Konfidenz (Nachvollziehbarkeit). */
export interface LearnedFactor {
  value: number
  confidence: Confidence
  sampleSize: number
  explanation: string
}

// ─── Ernährung (granular, für M3 scaffolded) ────────────────────────────────

export interface Food {
  id: string
  name: string
  barcode?: string
  kcalPer100g: number
  proteinPer100g: number
  carbsPer100g: number
  fatPer100g: number
}

export type MealSource = 'photo' | 'barcode' | 'ocr' | 'manual'

export interface Meal {
  id: string
  date: string
  time?: string
  name: string
  source: MealSource
  confidence?: number
  kcal: number
  protein: number
  carbs: number
  fat: number
}

// ─── Training (für M5 scaffolded) ───────────────────────────────────────────

export type WorkoutType = 'run' | 'bike' | 'strength' | 'swim' | 'hike' | 'daily'

export interface Workout {
  id: string
  date: string
  type: WorkoutType
  durationMin: number
  distanceKm?: number
  avgHr?: number
  activeKcal?: number
  load?: number
}

// ─── KI-Provider & Einstellungen ────────────────────────────────────────────

export type AiProviderKind =
  | 'local'
  | 'ollama'
  | 'lmstudio'
  | 'claude'
  | 'openai'
  | 'gemini'

export interface AiProviderConfig {
  kind: AiProviderKind
  baseUrl?: string
  model?: string
  apiKey?: string
}

export interface Settings {
  /** Provider für den KI-Coach. Default: lokal/offline. */
  coachProvider: AiProviderConfig
  /** Müssen Daten das Gerät verlassen dürfen? Default: false. */
  cloudAllowed: boolean
}
