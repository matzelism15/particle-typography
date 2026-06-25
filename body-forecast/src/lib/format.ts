/** Formatierungshelfer mit deutscher Lokalisierung. */

export function fmtNumber(value: number | null | undefined, decimals = 1): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '–'
  return value.toLocaleString('de-DE', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export function fmtKg(value: number | null | undefined, decimals = 1): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '–'
  return `${fmtNumber(value, decimals)} kg`
}

export function fmtKcal(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '–'
  return `${Math.round(value).toLocaleString('de-DE')} kcal`
}

export function fmtPercent(value: number | null | undefined, decimals = 1): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '–'
  return `${fmtNumber(value, decimals)} %`
}

export function fmtSignedKcal(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '–'
  const sign = value > 0 ? '+' : ''
  return `${sign}${Math.round(value).toLocaleString('de-DE')} kcal`
}

/** Stunden als Dezimalzahl -> "6h27" */
export function fmtHours(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '–'
  const h = Math.floor(value)
  const m = Math.round((value - h) * 60)
  return `${h}h${m.toString().padStart(2, '0')}`
}

export function fmtDate(iso: string | Date, opts?: Intl.DateTimeFormatOptions): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso
  return d.toLocaleDateString('de-DE', opts ?? { day: '2-digit', month: 'short' })
}

export function fmtLongDate(iso: string | Date): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso
  return d.toLocaleDateString('de-DE', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

export function daysBetween(from: string | Date, to: string | Date): number {
  const a = typeof from === 'string' ? new Date(from) : from
  const b = typeof to === 'string' ? new Date(to) : to
  const ms = b.getTime() - a.getTime()
  return Math.round(ms / (1000 * 60 * 60 * 24))
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}
