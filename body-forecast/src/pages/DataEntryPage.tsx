import { useData } from '../context/DataContext'
import DataEntryForm from '../components/DataEntryForm'
import EntryTable from '../components/EntryTable'
import ProfileForm from '../components/ProfileForm'

export default function DataEntryPage() {
  const { resetSample, clearEntries } = useData()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-ink-50">Dateneingabe</h2>
        <p className="text-sm text-ink-400">
          Trage deine Tageswerte ein. Vorhandene Tage kannst du über das Datum erneut laden und
          bearbeiten.
        </p>
      </div>

      <DataEntryForm />

      <ProfileForm />

      <div>
        <h3 className="mb-3 text-sm font-semibold text-ink-100">Letzte Einträge</h3>
        <EntryTable />
      </div>

      {/* Datenverwaltung */}
      <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-ink-500">
          Daten liegen ausschließlich lokal im Browser (localStorage). Keine Cloud-Anbindung.
        </p>
        <div className="flex gap-2">
          <button
            onClick={() => {
              if (confirm('Beispieldaten neu laden? Bestehende Einträge werden ersetzt.')) {
                resetSample()
              }
            }}
            className="btn-ghost"
          >
            Beispieldaten laden
          </button>
          <button
            onClick={() => {
              if (confirm('Wirklich alle Einträge löschen?')) clearEntries()
            }}
            className="btn-ghost text-rose-300 hover:border-rose-500/50 hover:text-rose-200"
          >
            Alle löschen
          </button>
        </div>
      </div>
    </div>
  )
}
