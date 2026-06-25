import type { BodyModel } from '../lib/bodyModel'
import type { Confidence } from '../types'
import { fmtKcal, fmtNumber } from '../lib/format'

const CONF_STYLE: Record<Confidence, string> = {
  hoch: 'bg-accent/15 text-accent-soft',
  mittel: 'bg-sky-500/15 text-sky-300',
  niedrig: 'bg-amber-500/15 text-amber-300',
}

function Badge({ c }: { c: Confidence }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${CONF_STYLE[c]}`}>
      Konfidenz: {c}
    </span>
  )
}

/** Zeigt das gelernte Körpermodell transparent inkl. Erklärungen & Konfidenz. */
export default function BodyModelCard({ model }: { model: BodyModel }) {
  return (
    <div className="card p-5">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-ink-100">Digital Twin · gelerntes Körpermodell</h2>
          <p className="text-xs text-ink-500">
            Täglich neu trainiert aus {model.sampleSize} Tagen · Fenster {model.windowDays} Tage
          </p>
        </div>
        <Badge c={model.confidence} />
      </div>

      {/* TDEE mit Konfidenzband */}
      <div className="rounded-xl border border-ink-800 bg-ink-900/60 p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-xs uppercase tracking-wide text-ink-500">
            Personalisierter Verbrauch (TDEE)
          </span>
          <span className="text-xs text-ink-500">
            {fmtKcal(model.tdeeLow)} – {fmtKcal(model.tdeeHigh)}
          </span>
        </div>
        <p className="mt-1 text-2xl font-semibold text-accent-soft">{fmtKcal(model.tdee)}</p>
        <p className="mt-1 text-xs leading-relaxed text-ink-400">{model.tdeeExplanation}</p>
      </div>

      {/* Gelernte Faktoren */}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Insight
          title="Fettanteil am Verlust"
          value={`${Math.round(model.fatFractionOfChange * 100)} %`}
          text={`Vom geschätzten Gewichtsverlust stammen ~${Math.round(
            model.fatFractionOfChange * 100,
          )} % aus Fett, der Rest aus Magermasse (proteinsensitiv).`}
        />
        <Insight
          title="Trendrate"
          value={`${fmtNumber(model.weeklyRateKg, 2)} kg/Woche`}
          text="Aktuelle Veränderung des geglätteten Trendgewichts."
        />
        {model.waterPerCarb && (
          <Insight
            title="Wasserreaktion auf Carbs"
            value={`${model.waterPerCarb.value >= 0 ? '+' : ''}${fmtNumber(
              model.waterPerCarb.value,
              2,
            )} kg / 100 g`}
            text={model.waterPerCarb.explanation}
            conf={model.waterPerCarb.confidence}
          />
        )}
        {model.sleepEffect && (
          <Insight
            title="Schlafeffekt"
            value={`${fmtNumber(model.sleepEffect.value, 2)} kg/Wo · h`}
            text={model.sleepEffect.explanation}
            conf={model.sleepEffect.confidence}
          />
        )}
      </div>
    </div>
  )
}

function Insight({
  title,
  value,
  text,
  conf,
}: {
  title: string
  value: string
  text: string
  conf?: Confidence
}) {
  return (
    <div className="rounded-xl border border-ink-800 bg-ink-900/40 p-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-ink-300">{title}</span>
        {conf && <Badge c={conf} />}
      </div>
      <p className="mt-1 text-lg font-semibold text-ink-50">{value}</p>
      <p className="mt-1 text-[11px] leading-relaxed text-ink-500">{text}</p>
    </div>
  )
}
