import { cn } from '@/lib/utils'

const tones = {
  brand: 'bg-lavender text-brand',
  success: 'bg-success/10 text-success',
  warn: 'bg-warn/12 text-[#8a5a0c]',
  info: 'bg-info/10 text-info',
  danger: 'bg-danger/10 text-danger',
  gold: 'bg-gold-soft text-gold-strong',
} as const

export type StatTone = keyof typeof tones

interface StatCardProps {
  label: string
  value: string
  icon: React.ComponentType<{ className?: string }>
  tone?: StatTone
}

export function StatCard({ label, value, icon: Icon, tone = 'brand' }: StatCardProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-soft ring-1 ring-border">
      <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl', tones[tone])} aria-hidden="true">
        <Icon className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-[18px] leading-tight font-bold text-navy tabular-nums">{value}</p>
        <p className="mt-0.5 truncate text-[12px] text-ink-muted">{label}</p>
      </div>
    </div>
  )
}
