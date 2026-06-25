import { useMemo, useState } from 'react'
import type { DailyEntry, NumericField } from '../types'
import { useData } from '../context/DataContext'
import { todayIso } from '../lib/format'

interface FieldDef {
  key: NumericField
  label: string
  unit?: string
  step?: string
}

interface Group {
  title: string
  fields: FieldDef[]
}

const GROUPS: Group[] = [
  {
    title: 'Körpermessung',
    fields: [
      { key: 'weight', label: 'Gewicht', unit: 'kg', step: '0.1' },
      { key: 'fatMass', label: 'Fettmasse', unit: 'kg', step: '0.1' },
      { key: 'muscleMass', label: 'Muskelmasse', unit: 'kg', step: '0.1' },
      { key: 'waterMass', label: 'Wassermasse', unit: 'kg', step: '0.1' },
      { key: 'boneMass', label: 'Knochenmasse', unit: 'kg', step: '0.1' },
      { key: 'visceralFat', label: 'Viszeralfett', step: '0.1' },
    ],
  },
  {
    title: 'Ernährung',
    fields: [
      { key: 'calorieIntake', label: 'Kalorienaufnahme', unit: 'kcal' },
      { key: 'protein', label: 'Protein', unit: 'g' },
      { key: 'carbs', label: 'Kohlenhydrate', unit: 'g' },
      { key: 'fat', label: 'Fett', unit: 'g' },
    ],
  },
  {
    title: 'Bewegung',
    fields: [
      { key: 'steps', label: 'Schritte' },
      { key: 'activeCalories', label: 'Aktive Kalorien', unit: 'kcal' },
      { key: 'trainingMinutes', label: 'Trainingsminuten', unit: 'min' },
    ],
  },
  {
    title: 'Erholung',
    fields: [
      { key: 'sleepHours', label: 'Schlafdauer', unit: 'h', step: '0.1' },
      { key: 'restingHeartRate', label: 'Ruhepuls', unit: 'bpm' },
      { key: 'hrv', label: 'HRV (optional)', unit: 'ms' },
    ],
  },
  {
    title: 'Vitalwerte (optional)',
    fields: [
      { key: 'bloodPressureSys', label: 'Blutdruck systolisch', unit: 'mmHg' },
      { key: 'bloodPressureDia', label: 'Blutdruck diastolisch', unit: 'mmHg' },
      { key: 'bloodGlucose', label: 'Blutzucker', unit: 'mg/dl' },
    ],
  },
]

type FormState = Record<string, string>

export default function DataEntryForm() {
  const { entries, upsertEntry } = useData()
  const [date, setDate] = useState<string>(todayIso())
  const [values, setValues] = useState<FormState>({})
  const [saved, setSaved] = useState(false)

  // Vorhandenen Eintrag des gewählten Datums laden (zum Bearbeiten).
  const existing = useMemo(
    () => entries.find((e) => e.date === date),
    [entries, date],
  )

  function selectDate(newDate: string) {
    setDate(newDate)
    const match = entries.find((e) => e.date === newDate)
    if (match) {
      const next: FormState = {}
      for (const group of GROUPS) {
        for (const f of group.fields) {
          const v = match[f.key]
          if (typeof v === 'number') next[f.key] = String(v)
        }
      }
      setValues(next)
    } else {
      setValues({})
    }
    setSaved(false)
  }

  function setField(key: string, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }))
    setSaved(false)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const entry: DailyEntry = { id: existing?.id ?? '', date }
    for (const group of GROUPS) {
      for (const f of group.fields) {
        const raw = values[f.key]
        if (raw !== undefined && raw !== '') {
          const num = Number(raw.replace(',', '.'))
          if (!Number.isNaN(num)) entry[f.key] = num
        }
      }
    }
    upsertEntry(entry)
    setSaved(true)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="card p-4 sm:p-5">
        <label className="label" htmlFor="entry-date">
          Datum
        </label>
        <input
          id="entry-date"
          type="date"
          value={date}
          max={todayIso()}
          onChange={(e) => selectDate(e.target.value)}
          className="input max-w-xs"
        />
        {existing && (
          <p className="mt-2 text-xs text-amber-300">
            Für dieses Datum existiert bereits ein Eintrag – Speichern überschreibt ihn.
          </p>
        )}
      </div>

      {GROUPS.map((group) => (
        <div key={group.title} className="card p-4 sm:p-5">
          <h3 className="mb-3 text-sm font-semibold text-ink-100">{group.title}</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {group.fields.map((f) => (
              <div key={f.key}>
                <label className="label" htmlFor={`f-${f.key}`}>
                  {f.label}
                  {f.unit ? ` (${f.unit})` : ''}
                </label>
                <input
                  id={`f-${f.key}`}
                  type="number"
                  inputMode="decimal"
                  step={f.step ?? '1'}
                  value={values[f.key] ?? ''}
                  onChange={(e) => setField(f.key, e.target.value)}
                  className="input"
                  placeholder="–"
                />
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="flex items-center gap-3">
        <button type="submit" className="btn-primary">
          {existing ? 'Eintrag aktualisieren' : 'Eintrag speichern'}
        </button>
        {saved && <span className="text-sm text-accent-soft">✓ Gespeichert</span>}
      </div>
    </form>
  )
}
