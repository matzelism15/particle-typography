import type { DailyEntry, Profile, Settings } from '../../types'
import type { BodyModel } from '../bodyModel'
import type { ForecastResult } from '../forecast'
import { buildCoachFacts, buildRationale } from './facts'
import { localHeuristicCoach } from './localHeuristic'
import { createLlmProvider } from './llmProviders'
import type { CoachProvider, CoachReport } from './types'

export type { CoachReport, CoachProvider, CoachFacts } from './types'
export { PROVIDER_LABELS, CLOUD_PROVIDER_KINDS } from './llmProviders'

/** Wählt den Provider gemäß Einstellungen. Cloud nur bei expliziter Freigabe. */
export function resolveProvider(settings: Settings): CoachProvider {
  const cfg = settings.coachProvider
  if (cfg.kind === 'local') return localHeuristicCoach
  const provider = createLlmProvider(cfg)
  if (provider.cloud && !settings.cloudAllowed) return localHeuristicCoach
  return provider
}

/**
 * Erzeugt den Morgenbericht. Zahlen sind immer deterministisch & lokal; nur der Fließtext
 * stammt ggf. von einem LLM. Fällt bei Fehlern automatisch auf den lokalen Coach zurück.
 */
export async function generateCoachReport(
  entries: DailyEntry[],
  profile: Profile,
  model: BodyModel,
  forecast: ForecastResult,
  settings: Settings,
  name?: string,
): Promise<CoachReport> {
  const facts = buildCoachFacts(entries, profile, model, forecast, name)
  const rationale = buildRationale(facts)
  const provider = resolveProvider(settings)

  let prose: string
  let providerLabel = provider.label
  try {
    prose = await provider.generateProse(facts)
    if (!prose) throw new Error('leere Antwort')
  } catch {
    // Robuster Fallback: immer ein Bericht, auch ohne Netz/Key.
    prose = await localHeuristicCoach.generateProse(facts)
    providerLabel = `${localHeuristicCoach.label} (Fallback)`
  }

  return {
    date: facts.date,
    providerLabel,
    prose,
    recommendedIntake: facts.recommendedIntake,
    recommendedProtein: facts.recommendedProtein,
    recommendedTraining: facts.recommendedTraining,
    expectedDeficit: facts.expectedDeficit,
    targetDate: facts.targetDate,
    rationale,
  }
}
