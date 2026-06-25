import { useData } from '../context/DataContext'
import { sortByDate } from '../lib/calculations'
import { fmtDate, fmtNumber } from '../lib/format'

/** Liste der letzten Einträge mit Löschmöglichkeit. */
export default function EntryTable({ limit = 14 }: { limit?: number }) {
  const { entries, deleteEntry } = useData()
  const rows = sortByDate(entries).slice(-limit).reverse()

  if (rows.length === 0) {
    return (
      <div className="card p-6 text-center text-sm text-ink-500">
        Noch keine Einträge vorhanden.
      </div>
    )
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink-800 text-left text-xs text-ink-500">
              <th className="px-4 py-2.5 font-medium">Datum</th>
              <th className="px-3 py-2.5 text-right font-medium">Gewicht</th>
              <th className="px-3 py-2.5 text-right font-medium">kcal</th>
              <th className="px-3 py-2.5 text-right font-medium">Protein</th>
              <th className="px-3 py-2.5 text-right font-medium">Schritte</th>
              <th className="px-3 py-2.5 text-right font-medium">Schlaf</th>
              <th className="px-3 py-2.5"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((e) => (
              <tr key={e.id} className="border-b border-ink-800/60 last:border-0">
                <td className="px-4 py-2.5 text-ink-200">{fmtDate(e.date, { day: '2-digit', month: '2-digit', year: '2-digit' })}</td>
                <td className="px-3 py-2.5 text-right text-ink-200">
                  {e.weight != null ? `${fmtNumber(e.weight, 1)} kg` : '–'}
                </td>
                <td className="px-3 py-2.5 text-right text-ink-300">{e.calorieIntake ?? '–'}</td>
                <td className="px-3 py-2.5 text-right text-ink-300">
                  {e.protein != null ? `${e.protein} g` : '–'}
                </td>
                <td className="px-3 py-2.5 text-right text-ink-300">
                  {e.steps != null ? e.steps.toLocaleString('de-DE') : '–'}
                </td>
                <td className="px-3 py-2.5 text-right text-ink-300">
                  {e.sleepHours != null ? `${fmtNumber(e.sleepHours, 1)} h` : '–'}
                </td>
                <td className="px-3 py-2.5 text-right">
                  <button
                    onClick={() => deleteEntry(e.id)}
                    className="text-ink-500 transition hover:text-rose-400"
                    title="Eintrag löschen"
                    aria-label="Eintrag löschen"
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
