import Link from 'next/link'
import { ChevronRight, type LucideIcon } from 'lucide-react'

export interface QuickAction {
  href: string
  title: string
  subtitle?: string
  icon: LucideIcon
  /** Tailwind classes for the icon tile background and color. */
  tone: string
}

export function QuickActionCard({ href, title, subtitle, icon: Icon, tone }: QuickAction) {
  return (
    <Link
      href={href}
      className="press group flex min-h-[124px] flex-col justify-between rounded-3xl bg-white p-4 shadow-soft ring-1 ring-border transition-shadow hover:ring-brand/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <div className="flex items-start justify-between">
        <span className={`flex size-12 items-center justify-center rounded-2xl ${tone}`} aria-hidden="true">
          <Icon className="size-6" strokeWidth={1.9} />
        </span>
        <ChevronRight className="size-5 text-ink-muted/60 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </div>
      <div className="mt-3">
        <span className="block text-[15px] leading-tight font-semibold whitespace-pre-line text-ink">{title.replace(/\n/g, ' ')}</span>
        {subtitle && <span className="mt-0.5 block text-[12px] leading-tight text-ink-muted">{subtitle}</span>}
      </div>
    </Link>
  )
}
