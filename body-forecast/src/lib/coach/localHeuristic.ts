import { fmtLongDate } from '../format'
import type { CoachFacts, CoachProvider } from './types'

/**
 * Lokaler, offline funktionierender Coach. Komponiert den Morgenbericht deterministisch
 * aus den Tagesfakten – ohne Internet, ohne API-Key. Der Default-Provider.
 */
export const localHeuristicCoach: CoachProvider = {
  id: 'local',
  label: 'Lokal (offline)',
  cloud: false,
  async generateProse(facts: CoachFacts): Promise<string> {
    const hi = facts.name ? `Guten Morgen ${facts.name}.` : 'Guten Morgen.'

    const recoveryLine =
      facts.recovery.status === 'erholt'
        ? `Du bist gut erholt (${facts.recovery.score}/100). Heute ist ein guter Tag für ${facts.recommendedTraining}.`
        : facts.recovery.status === 'mäßig'
          ? `Deine Erholung ist mäßig (${facts.recovery.score}/100). Plane heute eher ${facts.recommendedTraining}.`
          : `Du wirkst heute nicht vollständig erholt (${facts.recovery.score}/100). Sinnvoll wäre ein ${facts.recommendedTraining}.`

    const nutritionLine = facts.goalReached
      ? `Du hast dein Zielgewicht erreicht – halte deine Aufnahme bei etwa ${facts.recommendedIntake} kcal zum Stabilisieren.`
      : `Iss heute ungefähr ${facts.recommendedIntake} kcal mit mindestens ${facts.recommendedProtein} g Protein. ` +
        `Das ergibt ein Defizit von ca. ${facts.expectedDeficit} kcal.`

    const goalLine = facts.targetDate
      ? `Wenn du diesen Plan einhältst, erreichst du dein Zielgewicht von ${facts.targetWeight} kg voraussichtlich am ${fmtLongDate(facts.targetDate)}.`
      : facts.goalReached
        ? ''
        : `Für einen klaren Zieltermin braucht es ein konstantes Defizit – aktuell ist noch keiner sicher absehbar.`

    return [hi, recoveryLine, nutritionLine, goalLine].filter(Boolean).join(' ')
  },
}
