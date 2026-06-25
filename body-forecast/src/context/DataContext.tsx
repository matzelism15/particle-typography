import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { DailyEntry, Profile, Settings } from '../types'
import {
  clearAll,
  loadEntries,
  loadProfile,
  loadSettings,
  resetToSampleData,
  saveEntries,
  saveProfile,
  saveSettings,
} from '../lib/storage'

interface DataContextValue {
  entries: DailyEntry[]
  profile: Profile
  settings: Settings
  /** Fügt einen Eintrag hinzu oder ersetzt einen vorhandenen am gleichen Datum. */
  upsertEntry: (entry: DailyEntry) => void
  deleteEntry: (id: string) => void
  updateProfile: (profile: Profile) => void
  updateSettings: (settings: Settings) => void
  resetSample: () => void
  clearEntries: () => void
}

const DataContext = createContext<DataContextValue | null>(null)

function createId(): string {
  return `e-${Date.now()}-${Math.floor(Math.random() * 1e6)}`
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<DailyEntry[]>(() => loadEntries())
  const [profile, setProfile] = useState<Profile>(() => loadProfile())
  const [settings, setSettings] = useState<Settings>(() => loadSettings())

  useEffect(() => {
    saveEntries(entries)
  }, [entries])

  useEffect(() => {
    saveProfile(profile)
  }, [profile])

  useEffect(() => {
    saveSettings(settings)
  }, [settings])

  const upsertEntry = useCallback((entry: DailyEntry) => {
    setEntries((prev) => {
      const existing = prev.find((e) => e.date === entry.date)
      const withId: DailyEntry = {
        ...entry,
        id: existing?.id ?? entry.id ?? createId(),
      }
      const next = existing
        ? prev.map((e) => (e.date === entry.date ? withId : e))
        : [...prev, withId]
      return next.sort((a, b) => a.date.localeCompare(b.date))
    })
  }, [])

  const deleteEntry = useCallback((id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id))
  }, [])

  const updateProfile = useCallback((p: Profile) => setProfile(p), [])

  const updateSettings = useCallback((s: Settings) => setSettings(s), [])

  const resetSample = useCallback(() => {
    const { entries: e, profile: p } = resetToSampleData()
    setEntries(e)
    setProfile(p)
  }, [])

  const clearEntries = useCallback(() => {
    clearAll()
    setEntries([])
  }, [])

  const value = useMemo<DataContextValue>(
    () => ({
      entries,
      profile,
      settings,
      upsertEntry,
      deleteEntry,
      updateProfile,
      updateSettings,
      resetSample,
      clearEntries,
    }),
    [
      entries,
      profile,
      settings,
      upsertEntry,
      deleteEntry,
      updateProfile,
      updateSettings,
      resetSample,
      clearEntries,
    ],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData muss innerhalb von <DataProvider> verwendet werden')
  return ctx
}
