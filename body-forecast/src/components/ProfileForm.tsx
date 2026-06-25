import { useEffect, useState } from 'react'
import type { Profile } from '../types'
import { useData } from '../context/DataContext'

interface FieldDef {
  key: keyof Omit<Profile, 'sex'>
  label: string
  unit?: string
  step?: string
}

const FIELDS: FieldDef[] = [
  { key: 'age', label: 'Alter', unit: 'J.' },
  { key: 'heightCm', label: 'Größe', unit: 'cm' },
  { key: 'startWeight', label: 'Startgewicht', unit: 'kg', step: '0.1' },
  { key: 'targetWeight', label: 'Zielgewicht', unit: 'kg', step: '0.1' },
  { key: 'bmr', label: 'Grundumsatz', unit: 'kcal' },
]

/** Bearbeitung der Stammdaten/Zielwerte. */
export default function ProfileForm() {
  const { profile, updateProfile } = useData()
  const [draft, setDraft] = useState<Profile>(profile)
  const [saved, setSaved] = useState(false)

  useEffect(() => setDraft(profile), [profile])

  function setField(key: FieldDef['key'], value: string) {
    const num = Number(value.replace(',', '.'))
    setDraft((prev) => ({ ...prev, [key]: Number.isNaN(num) ? 0 : num }))
    setSaved(false)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    updateProfile(draft)
    setSaved(true)
  }

  return (
    <form onSubmit={handleSubmit} className="card p-4 sm:p-5">
      <h3 className="mb-3 text-sm font-semibold text-ink-100">Profil &amp; Zielwerte</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {FIELDS.map((f) => (
          <div key={f.key}>
            <label className="label" htmlFor={`p-${f.key}`}>
              {f.label}
              {f.unit ? ` (${f.unit})` : ''}
            </label>
            <input
              id={`p-${f.key}`}
              type="number"
              inputMode="decimal"
              step={f.step ?? '1'}
              value={String(draft[f.key])}
              onChange={(e) => setField(f.key, e.target.value)}
              className="input"
            />
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-3">
        <button type="submit" className="btn-primary">
          Profil speichern
        </button>
        {saved && <span className="text-sm text-accent-soft">✓ Gespeichert</span>}
      </div>
    </form>
  )
}
