import type { AiProviderConfig, Confidence } from '../../types'
import type { RecoveryState } from '../recovery'

/**
 * Deterministische Fakten des Tages. WICHTIG: alle Zahlen werden lokal & nachvollziehbar
 * berechnet. Ein (optionaler) LLM-Provider formuliert daraus nur den Fließtext – er erfindet
 * keine Werte. So bleiben Empfehlungen begründbar.
 */
export interface CoachFacts {
  name?: string
  date: string
  trendWeight: number
  targetWeight: number
  remainingKg: number
  tdee: number
  recommendedIntake: number
  recommendedProtein: number
  recommendedTraining: string
  expectedDeficit: number
  targetDate: string | null
  confidence: Confidence
  recovery: RecoveryState
  goalReached: boolean
}

export interface CoachReport {
  date: string
  providerLabel: string
  prose: string
  recommendedIntake: number
  recommendedProtein: number
  recommendedTraining: string
  expectedDeficit: number
  targetDate: string | null
  rationale: string[]
}

/** Port: ein Coach-Provider formuliert aus den Fakten einen Morgenbericht. */
export interface CoachProvider {
  id: AiProviderConfig['kind']
  label: string
  cloud: boolean
  generateProse(facts: CoachFacts): Promise<string>
}
