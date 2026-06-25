import type { ReactNode } from 'react'

interface ChartCardProps {
  title: string
  subtitle?: string
  children: ReactNode
}

export default function ChartCard({ title, subtitle, children }: ChartCardProps) {
  return (
    <div className="card p-4 sm:p-5">
      <div className="mb-3">
        <h2 className="text-sm font-semibold text-ink-100">{title}</h2>
        {subtitle && <p className="text-xs text-ink-500">{subtitle}</p>}
      </div>
      <div className="h-64 w-full">{children}</div>
    </div>
  )
}
