import type { AiProviderConfig } from '../../types'
import type { CoachFacts, CoachProvider } from './types'

/**
 * LLM-Adapter (austauschbar). Sie formulieren NUR den Fließtext aus den vorgegebenen Fakten –
 * Zahlen kommen ausschließlich aus dem lokalen Modell. Cloud-Provider senden diese Fakten an
 * einen externen Dienst und sind deshalb ausschließlich nach expliziter Nutzer-Freigabe aktiv.
 */

const SYSTEM_PROMPT =
  'Du bist BodyMind AI, ein sachlicher, motivierender Gesundheits-Coach. ' +
  'Schreibe einen kurzen, warmen Morgenbericht auf Deutsch (3–5 Sätze). ' +
  'Verwende AUSSCHLIESSLICH die übergebenen Fakten und erfinde keine Zahlen. ' +
  'Keine medizinischen Diagnosen.'

function userPrompt(facts: CoachFacts): string {
  return `Fakten (JSON):\n${JSON.stringify(facts, null, 2)}\n\nSchreibe den Morgenbericht.`
}

const LABELS: Record<AiProviderConfig['kind'], string> = {
  local: 'Lokal (offline)',
  ollama: 'Ollama (lokal)',
  lmstudio: 'LM Studio (lokal)',
  claude: 'Claude (Cloud)',
  openai: 'OpenAI GPT (Cloud)',
  gemini: 'Google Gemini (Cloud)',
}

const CLOUD_KINDS: AiProviderConfig['kind'][] = ['claude', 'openai', 'gemini']

/** OpenAI-kompatibler Chat (OpenAI, Ollama, LM Studio). */
async function openAiCompatible(
  cfg: AiProviderConfig,
  facts: CoachFacts,
  defaultBase: string,
  defaultModel: string,
): Promise<string> {
  const base = (cfg.baseUrl || defaultBase).replace(/\/$/, '')
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (cfg.apiKey) headers.Authorization = `Bearer ${cfg.apiKey}`
  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: cfg.model || defaultModel,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt(facts) },
      ],
      temperature: 0.6,
    }),
  })
  if (!res.ok) throw new Error(`${cfg.kind}: HTTP ${res.status}`)
  const data = await res.json()
  return data?.choices?.[0]?.message?.content?.trim() ?? ''
}

async function claude(cfg: AiProviderConfig, facts: CoachFacts): Promise<string> {
  if (!cfg.apiKey) throw new Error('Claude: API-Key fehlt')
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': cfg.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: cfg.model || 'claude-sonnet-4-6',
      max_tokens: 400,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userPrompt(facts) }],
    }),
  })
  if (!res.ok) throw new Error(`Claude: HTTP ${res.status}`)
  const data = await res.json()
  return data?.content?.[0]?.text?.trim() ?? ''
}

async function gemini(cfg: AiProviderConfig, facts: CoachFacts): Promise<string> {
  if (!cfg.apiKey) throw new Error('Gemini: API-Key fehlt')
  const model = cfg.model || 'gemini-1.5-flash'
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${cfg.apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ parts: [{ text: userPrompt(facts) }] }],
      }),
    },
  )
  if (!res.ok) throw new Error(`Gemini: HTTP ${res.status}`)
  const data = await res.json()
  return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? ''
}

/** Erzeugt einen CoachProvider aus der Konfiguration. */
export function createLlmProvider(cfg: AiProviderConfig): CoachProvider {
  return {
    id: cfg.kind,
    label: LABELS[cfg.kind] ?? cfg.kind,
    cloud: CLOUD_KINDS.includes(cfg.kind),
    async generateProse(facts: CoachFacts): Promise<string> {
      switch (cfg.kind) {
        case 'ollama':
          return openAiCompatible(cfg, facts, 'http://localhost:11434/v1', 'llama3.1')
        case 'lmstudio':
          return openAiCompatible(cfg, facts, 'http://localhost:1234/v1', 'local-model')
        case 'openai':
          return openAiCompatible(cfg, facts, 'https://api.openai.com/v1', 'gpt-4o-mini')
        case 'claude':
          return claude(cfg, facts)
        case 'gemini':
          return gemini(cfg, facts)
        default:
          throw new Error(`Unbekannter Provider: ${cfg.kind}`)
      }
    },
  }
}

export const PROVIDER_LABELS = LABELS
export const CLOUD_PROVIDER_KINDS = CLOUD_KINDS
