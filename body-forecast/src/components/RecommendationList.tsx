import type { Recommendation, RecommendationTone } from '../lib/forecast'

const TONE_STYLE: Record<RecommendationTone, { ring: string; icon: string; text: string }> = {
  positiv: { ring: 'border-accent/40 bg-accent/5', icon: '✓', text: 'text-accent-soft' },
  hinweis: { ring: 'border-sky-500/30 bg-sky-500/5', icon: '→', text: 'text-sky-300' },
  warnung: { ring: 'border-amber-500/30 bg-amber-500/5', icon: '!', text: 'text-amber-300' },
}

export default function RecommendationList({ items }: { items: Recommendation[] }) {
  if (items.length === 0) return null

  return (
    <div className="card p-5">
      <h2 className="mb-3 text-sm font-semibold text-ink-100">Handlungsempfehlungen</h2>
      <ul className="space-y-2.5">
        {items.map((rec, i) => {
          const s = TONE_STYLE[rec.tone]
          return (
            <li key={i} className={`flex gap-3 rounded-xl border p-3 ${s.ring}`}>
              <span
                className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-current text-[11px] font-bold ${s.text}`}
              >
                {s.icon}
              </span>
              <div>
                <p className="text-sm font-medium text-ink-100">{rec.title}</p>
                <p className="text-xs leading-relaxed text-ink-400">{rec.detail}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
