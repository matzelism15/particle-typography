import { useState } from 'react'
import DashboardPage from './pages/DashboardPage'
import DataEntryPage from './pages/DataEntryPage'
import ChartsPage from './pages/ChartsPage'
import SimulationPage from './pages/SimulationPage'
import SettingsPage from './pages/SettingsPage'

type Page = 'dashboard' | 'entry' | 'charts' | 'simulation' | 'settings'

const TABS: { id: Page; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '◎' },
  { id: 'entry', label: 'Eingabe', icon: '＋' },
  { id: 'charts', label: 'Analytics', icon: '◔' },
  { id: 'simulation', label: 'Simulation', icon: '⤳' },
  { id: 'settings', label: 'Einstellungen', icon: '⚙' },
]

export default function App() {
  const [page, setPage] = useState<Page>('dashboard')

  return (
    <div className="min-h-screen bg-ink-950">
      {/* Kopfzeile */}
      <header className="sticky top-0 z-20 border-b border-ink-800 bg-ink-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-base font-bold text-ink-950">
              ◐
            </span>
            <div className="leading-tight">
              <h1 className="text-sm font-semibold text-ink-50">BodyMind AI</h1>
              <p className="text-[11px] text-ink-500">Digital Human Twin · lokal &amp; lernend</p>
            </div>
          </div>

          {/* Tabs (Desktop) */}
          <nav className="hidden gap-1 sm:flex">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setPage(t.id)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  page === t.id ? 'bg-ink-800 text-ink-50' : 'text-ink-400 hover:text-ink-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Inhalt */}
      <main className="mx-auto max-w-5xl px-4 pb-28 pt-5 sm:pb-12">
        {page === 'dashboard' && <DashboardPage onNavigate={setPage} />}
        {page === 'entry' && <DataEntryPage />}
        {page === 'charts' && <ChartsPage />}
        {page === 'simulation' && <SimulationPage />}
        {page === 'settings' && <SettingsPage />}

        <footer className="mt-10 border-t border-ink-800 pt-4 text-center text-[11px] text-ink-600">
          BodyMind AI stellt keine medizinische Diagnose. Alle Werte sind persönliche Messdaten und
          daraus berechnete Trends, Modelle &amp; Prognosen. Daten bleiben lokal.
        </footer>
      </main>

      {/* Tab-Leiste (Mobile, unten) */}
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-ink-800 bg-ink-950/90 backdrop-blur sm:hidden">
        <div className="mx-auto flex max-w-5xl">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setPage(t.id)}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition ${
                page === t.id ? 'text-accent' : 'text-ink-500'
              }`}
            >
              <span className="text-base leading-none">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
