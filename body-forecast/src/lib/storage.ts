import type { DailyEntry, Profile, Settings } from '../types'
import { defaultProfile } from '../data/profile'
import { generateSampleData } from '../data/sampleData'

export const defaultSettings: Settings = {
  coachProvider: { kind: 'local' },
  cloudAllowed: false,
}

/**
 * Lokale Persistenz über localStorage (JSON). Keine Cloud-Anbindung.
 * Beim ersten Start werden Beispieldaten geladen.
 */

const ENTRIES_KEY = 'body-forecast:entries'
const PROFILE_KEY = 'body-forecast:profile'
const SETTINGS_KEY = 'bodymind:settings'
const SEEDED_KEY = 'body-forecast:seeded'

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function loadEntries(): DailyEntry[] {
  const seeded = localStorage.getItem(SEEDED_KEY)
  const raw = localStorage.getItem(ENTRIES_KEY)

  if (!seeded && !raw) {
    const sample = generateSampleData()
    localStorage.setItem(ENTRIES_KEY, JSON.stringify(sample))
    localStorage.setItem(SEEDED_KEY, '1')
    return sample
  }
  return safeParse<DailyEntry[]>(raw, [])
}

export function saveEntries(entries: DailyEntry[]): void {
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries))
  localStorage.setItem(SEEDED_KEY, '1')
}

export function loadProfile(): Profile {
  return safeParse<Profile>(localStorage.getItem(PROFILE_KEY), defaultProfile)
}

export function saveProfile(profile: Profile): void {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
}

export function loadSettings(): Settings {
  const parsed = safeParse<Partial<Settings>>(localStorage.getItem(SETTINGS_KEY), {})
  return { ...defaultSettings, ...parsed }
}

export function saveSettings(settings: Settings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

/** Alle Daten löschen und Beispieldaten neu laden. */
export function resetToSampleData(): { entries: DailyEntry[]; profile: Profile } {
  const sample = generateSampleData()
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(sample))
  localStorage.setItem(PROFILE_KEY, JSON.stringify(defaultProfile))
  localStorage.setItem(SEEDED_KEY, '1')
  return { entries: sample, profile: defaultProfile }
}

/** Alle Einträge löschen (leerer Start). */
export function clearAll(): void {
  localStorage.setItem(ENTRIES_KEY, JSON.stringify([]))
  localStorage.setItem(SEEDED_KEY, '1')
}
