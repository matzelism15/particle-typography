import { useState } from 'react'
import { useData } from '../context/DataContext'
import type { AiProviderKind, Settings } from '../types'

const PROVIDERS: { kind: AiProviderKind; label: string; cloud: boolean; hint: string }[] = [
  { kind: 'local', label: 'Lokal (offline)', cloud: false, hint: 'Deterministischer Coach, keine Netzwerkverbindung. Empfohlen.' },
  { kind: 'ollama', label: 'Ollama (lokal)', cloud: false, hint: 'Lokaler LLM-Server, Standard http://localhost:11434/v1.' },
  { kind: 'lmstudio', label: 'LM Studio (lokal)', cloud: false, hint: 'Lokaler LLM-Server, Standard http://localhost:1234/v1.' },
  { kind: 'claude', label: 'Claude (Cloud)', cloud: true, hint: 'Anthropic API. Sendet Tagesfakten an einen externen Dienst.' },
  { kind: 'openai', label: 'OpenAI GPT (Cloud)', cloud: true, hint: 'OpenAI API. Sendet Tagesfakten an einen externen Dienst.' },
  { kind: 'gemini', label: 'Google Gemini (Cloud)', cloud: true, hint: 'Google API. Sendet Tagesfakten an einen externen Dienst.' },
]

export default function SettingsPage() {
  const { settings, updateSettings, resetSample, clearEntries } = useData()
  const [draft, setDraft] = useState<Settings>(settings)
  const [saved, setSaved] = useState(false)

  const selected = PROVIDERS.find((p) => p.kind === draft.coachProvider.kind)!
  const isCloud = selected.cloud

  function setKind(kind: AiProviderKind) {
    setDraft((prev) => ({ ...prev, coachProvider: { ...prev.coachProvider, kind } }))
    setSaved(false)
  }
  function setField(field: 'baseUrl' | 'model' | 'apiKey', value: string) {
    setDraft((prev) => ({ ...prev, coachProvider: { ...prev.coachProvider, [field]: value } }))
    setSaved(false)
  }

  function save() {
    updateSettings(draft)
    setSaved(true)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-ink-50">Einstellungen</h2>
        <p className="text-sm text-ink-400">KI-Provider und Datenschutz. Standard: alles lokal.</p>
      </div>

      {/* Provider-Auswahl */}
      <div className="card p-5">
        <h3 className="mb-3 text-sm font-semibold text-ink-100">KI-Coach-Provider</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {PROVIDERS.map((p) => (
            <button
              key={p.kind}
              onClick={() => setKind(p.kind)}
              className={`rounded-xl border p-3 text-left transition ${
                draft.coachProvider.kind === p.kind
                  ? 'border-accent bg-accent/5'
                  : 'border-ink-800 hover:border-ink-600'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-ink-100">{p.label}</span>
                {p.cloud ? (
                  <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] text-amber-300">
                    Cloud
                  </span>
                ) : (
                  <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] text-accent-soft">
                    lokal
                  </span>
                )}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-ink-500">{p.hint}</p>
            </button>
          ))}
        </div>

        {/* Provider-Konfiguration */}
        {draft.coachProvider.kind !== 'local' && (
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div>
              <label className="label">Basis-URL</label>
              <input
                className="input"
                placeholder="optional"
                value={draft.coachProvider.baseUrl ?? ''}
                onChange={(e) => setField('baseUrl', e.target.value)}
              />
            </div>
            <div>
              <label className="label">Modell</label>
              <input
                className="input"
                placeholder="optional"
                value={draft.coachProvider.model ?? ''}
                onChange={(e) => setField('model', e.target.value)}
              />
            </div>
            {isCloud && (
              <div>
                <label className="label">API-Key</label>
                <input
                  className="input"
                  type="password"
                  placeholder="sk-…"
                  value={draft.coachProvider.apiKey ?? ''}
                  onChange={(e) => setField('apiKey', e.target.value)}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Privacy */}
      <div className="card p-5">
        <h3 className="mb-3 text-sm font-semibold text-ink-100">Datenschutz</h3>
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            checked={draft.cloudAllowed}
            onChange={(e) => {
              setDraft((prev) => ({ ...prev, cloudAllowed: e.target.checked }))
              setSaved(false)
            }}
            className="mt-1 h-4 w-4 accent-accent"
          />
          <span className="text-sm text-ink-300">
            Cloud-KI erlauben. <span className="text-ink-500">Nur dann dürfen Tagesfakten an einen
            externen Dienst (Claude/OpenAI/Gemini) gesendet werden. Standard: aus.</span>
          </span>
        </label>
        {isCloud && !draft.cloudAllowed && (
          <p className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-300">
            Du hast einen Cloud-Provider gewählt, aber Cloud-KI nicht freigegeben. Es wird weiterhin
            der lokale Coach verwendet, bis du die Freigabe aktivierst.
          </p>
        )}
        <p className="mt-3 text-[11px] text-ink-600">
          Alle Mess- und Modelldaten liegen ausschließlich lokal in deinem Browser. API-Keys werden
          nur lokal gespeichert und niemals an Dritte außer den gewählten Provider übertragen.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={save} className="btn-primary">
          Einstellungen speichern
        </button>
        {saved && <span className="text-sm text-accent-soft">✓ Gespeichert</span>}
      </div>

      {/* Datenverwaltung */}
      <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-ink-500">Beispieldaten neu laden oder alle Einträge entfernen.</p>
        <div className="flex gap-2">
          <button
            onClick={() => confirm('Beispieldaten neu laden? Bestehende Einträge werden ersetzt.') && resetSample()}
            className="btn-ghost"
          >
            Beispieldaten laden
          </button>
          <button
            onClick={() => confirm('Wirklich alle Einträge löschen?') && clearEntries()}
            className="btn-ghost text-rose-300 hover:border-rose-500/50 hover:text-rose-200"
          >
            Alle löschen
          </button>
        </div>
      </div>
    </div>
  )
}
