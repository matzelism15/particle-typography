/** Kleine, framework-freie Statistik-Helfer (Domänen-Logik, voll testbar). */

export interface Point {
  x: number
  y: number
}

export interface Regression {
  slope: number
  intercept: number
  /** Standardfehler der Steigung (für Konfidenzintervalle). */
  seSlope: number
  /** Pearson-Korrelationskoeffizient. */
  r: number
  n: number
}

export function mean(values: number[]): number {
  if (values.length === 0) return 0
  return values.reduce((s, v) => s + v, 0) / values.length
}

export function median(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

export function stdDev(values: number[]): number {
  if (values.length < 2) return 0
  const m = mean(values)
  const variance = values.reduce((s, v) => s + (v - m) ** 2, 0) / (values.length - 1)
  return Math.sqrt(variance)
}

/**
 * Einfache lineare Regression (OLS) mit Standardfehler der Steigung.
 * Gibt null zurück, wenn zu wenige Punkte oder keine x-Varianz vorhanden sind.
 */
export function linearRegression(points: Point[]): Regression | null {
  const n = points.length
  if (n < 3) return null

  const mx = mean(points.map((p) => p.x))
  const my = mean(points.map((p) => p.y))

  let sxx = 0
  let sxy = 0
  let syy = 0
  for (const p of points) {
    const dx = p.x - mx
    const dy = p.y - my
    sxx += dx * dx
    sxy += dx * dy
    syy += dy * dy
  }
  if (sxx === 0) return null

  const slope = sxy / sxx
  const intercept = my - slope * mx

  // Residualvarianz → Standardfehler der Steigung
  const ssRes = Math.max(0, syy - slope * sxy)
  const seSlope = Math.sqrt(ssRes / (n - 2) / sxx)
  const r = syy === 0 ? 0 : sxy / Math.sqrt(sxx * syy)

  return { slope, intercept, seSlope, r, n }
}

/** Konfidenzlabel aus Stichprobengröße und Korrelationsstärke. */
export function confidenceFrom(n: number, absR: number): 'hoch' | 'mittel' | 'niedrig' {
  if (n >= 21 && absR >= 0.4) return 'hoch'
  if (n >= 12 && absR >= 0.2) return 'mittel'
  return 'niedrig'
}
