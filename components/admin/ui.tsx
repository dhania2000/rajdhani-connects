import type { ReactNode } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Inbox, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export function PageHeader({ title, description, actions, eyebrow }: { title: string; description?: string; actions?: ReactNode; eyebrow?: string }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? <p className="mb-1.5 text-[12px] font-bold uppercase tracking-[0.14em] text-lux-gold">{eyebrow}</p> : null}
        <h1 className="text-balance text-3xl font-extrabold tracking-tight text-lux-ink">{title}</h1>
        {description ? <p className="mt-1 max-w-2xl text-pretty text-[15px] leading-relaxed text-lux-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}

export function Panel({
  title,
  description,
  actions,
  children,
  className,
  icon: Icon,
}: {
  title?: string
  description?: string
  actions?: ReactNode
  children: ReactNode
  className?: string
  icon?: LucideIcon
}) {
  return (
    <section className={cn('min-w-0 rounded-3xl border border-lux-line bg-lux-card p-4 shadow-[0_1px_2px_rgba(24,24,27,0.04),0_8px_24px_-12px_rgba(24,24,27,0.08)] sm:p-6', className)}>
      {title ? (
        <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="flex items-center gap-2.5 text-[17px] font-bold leading-snug text-lux-ink">
              {Icon ? <Icon className="size-5 shrink-0 text-lux-gold" aria-hidden="true" /> : null}
              <span className="min-w-0 text-balance">{title}</span>
            </h2>
            {description ? <p className={cn('mt-0.5 text-pretty text-[13px] leading-relaxed text-lux-muted', Icon && 'pl-[30px]')}>{description}</p> : null}
          </div>
          {actions ? <div className="shrink-0 whitespace-nowrap">{actions}</div> : null}
        </header>
      ) : null}
      {children}
    </section>
  )
}

const STAT_TONES = {
  brand: 'bg-lux-violet-soft text-lux-violet',
  green: 'bg-lux-green-soft text-lux-green',
  amber: 'bg-lux-amber-soft text-lux-amber',
  red: 'bg-lux-rose-soft text-lux-rose',
  gold: 'bg-lux-gold-soft text-lux-gold',
  navy: 'bg-stone-100 text-lux-ink',
}

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = 'brand',
  hint,
  href,
}: {
  label: string
  value: string | number
  icon: LucideIcon
  tone?: keyof typeof STAT_TONES
  hint?: string
  href?: string
}) {
  const body = (
    <>
      <span className={cn('inline-flex size-12 shrink-0 items-center justify-center rounded-2xl', STAT_TONES[tone])}>
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold leading-snug text-lux-muted">{label}</p>
        <p className="[overflow-wrap:anywhere] text-[22px] font-extrabold leading-tight tabular-nums tracking-tight text-lux-ink 2xl:text-[26px]">{value}</p>
        {hint ? <p className="line-clamp-2 text-[12px] leading-snug text-lux-muted">{hint}</p> : null}
      </div>
    </>
  )
  const cls = 'group flex min-w-0 items-center gap-3.5 overflow-hidden rounded-3xl border border-lux-line bg-lux-card p-5 shadow-[0_1px_2px_rgba(24,24,27,0.04)] transition-all duration-200 animate-fade-up'
  return href ? (
    <Link href={href} className={cn(cls, 'hover:-translate-y-0.5 hover:border-lux-violet/30 hover:shadow-[0_10px_30px_-12px_rgba(91,61,245,0.25)] focus-visible:outline-2 focus-visible:outline-lux-violet')}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  )
}

const GREEN = 'bg-lux-green-soft text-lux-green'
const AMBER = 'bg-lux-amber-soft text-lux-amber'
const RED = 'bg-lux-rose-soft text-lux-rose'
const NEUTRAL = 'bg-stone-100 text-stone-600'
const BRAND = 'bg-lux-violet-soft text-lux-violet'

const STATUS_TONES: Record<string, string> = {
  active: GREEN,
  approved: GREEN,
  verified: GREEN,
  published: GREEN,
  delivered: GREEN,
  completed: GREEN,
  pending: AMBER,
  pending_approval: AMBER,
  submitted: AMBER,
  requested: AMBER,
  under_review: AMBER,
  draft: NEUTRAL,
  ready_for_handover: BRAND,
  suspended: RED,
  rejected: RED,
  reversed: RED,
  cancelled: NEUTRAL,
  inactive: NEUTRAL,
  archived: NEUTRAL,
}

const DOT_TONES: Record<string, string> = { [GREEN]: 'bg-lux-green', [AMBER]: 'bg-lux-amber', [RED]: 'bg-lux-rose', [NEUTRAL]: 'bg-stone-400', [BRAND]: 'bg-lux-violet' }

export function StatusBadge({ status }: { status: string }) {
  const tone = STATUS_TONES[status] ?? NEUTRAL
  return (
    <span className={cn('inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[12.5px] font-semibold capitalize', tone)}>
      <span className={cn('size-1.5 rounded-full', DOT_TONES[tone])} aria-hidden="true" />
      {status.replace(/_/g, ' ')}
    </span>
  )
}

export function EmptyState({ title, description, icon: Icon = Inbox, action }: { title: string; description?: string; icon?: LucideIcon; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-lux-line bg-lux-canvas px-6 py-10 text-center">
      <span className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-lux-gold-soft text-lux-gold">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <p className="text-[15px] font-bold text-lux-ink">{title}</p>
      {description ? <p className="mt-1 max-w-sm text-pretty text-[13px] text-lux-muted">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}

export function DataTable({ head, children, minWidth = 640 }: { head: ReactNode[]; children: ReactNode; minWidth?: number }) {
  return (
    <div className="max-w-full overflow-x-auto rounded-2xl border border-lux-line">
      <table className="w-full text-left text-[14px]" style={{ minWidth }}>
        <thead className="border-b border-lux-line bg-lux-canvas text-[11px] uppercase tracking-[0.1em] text-lux-muted">
          <tr>
            {head.map((h, i) => (
              <th key={typeof h === 'string' ? h : i} scope="col" className="whitespace-nowrap px-4 py-3 font-bold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-lux-line bg-lux-card [&>tr]:transition-colors [&>tr:hover]:bg-lux-gold-soft/40">{children}</tbody>
      </table>
    </div>
  )
}

export function Td({ children, className }: { children: ReactNode; className?: string }) {
  return <td className={cn('h-14 px-4 py-3 align-middle text-lux-ink', className)}>{children}</td>
}

/** Pill tabs that filter a list through the URL (server-rendered, keeps back/forward working). */
export function FilterTabs({ label, tabs, current }: { label: string; tabs: { value: string; label: string; href: string }[]; current: string }) {
  return (
    <nav aria-label={label} className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1">
      <div className="flex gap-1 rounded-full border border-lux-line bg-lux-card p-1">
        {tabs.map((t) => (
          <Link
            key={t.value}
            href={t.href}
            aria-current={current === t.value ? 'page' : undefined}
            className={cn(
              'inline-flex min-h-9 items-center whitespace-nowrap rounded-full px-4 text-[14px] font-semibold transition-colors',
              current === t.value ? 'bg-lux-ink text-white' : 'text-lux-muted hover:bg-lux-gold-soft hover:text-lux-ink',
            )}
          >
            {t.label}
          </Link>
        ))}
      </div>
    </nav>
  )
}

export function Pagination({ page, pages, total, noun, href }: { page: number; pages: number; total: number; noun: string; href: (page: number) => string }) {
  if (pages <= 1) return null
  const btn = 'inline-flex min-h-10 items-center gap-1 rounded-full border border-lux-line bg-lux-card px-4 text-sm font-semibold text-lux-ink transition-colors hover:bg-lux-gold-soft'
  return (
    <div className="mt-5 flex flex-col items-center justify-between gap-3 text-sm text-ink-muted sm:flex-row">
      <p>
        Page <span className="font-medium text-ink">{page}</span> of <span className="font-medium text-ink">{pages}</span> &middot; {fmtNumber(total)} {noun}
      </p>
      <nav aria-label="Pagination" className="flex gap-2">
        {page > 1 ? (
          <Link href={href(page - 1)} className={btn}>
            <ChevronLeft className="size-4" aria-hidden="true" />
            Previous
          </Link>
        ) : (
          <span className={cn(btn, 'pointer-events-none opacity-50')} aria-disabled="true">
            <ChevronLeft className="size-4" aria-hidden="true" />
            Previous
          </span>
        )}
        {page < pages ? (
          <Link href={href(page + 1)} className={btn}>
            Next
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        ) : (
          <span className={cn(btn, 'pointer-events-none opacity-50')} aria-disabled="true">
            Next
            <ChevronRight className="size-4" aria-hidden="true" />
          </span>
        )}
      </nav>
    </div>
  )
}

export function InitialsAvatar({ name, src, className }: { name: string; src?: string | null; className?: string }) {
  if (src) return <img src={src} alt="" className={cn('size-10 shrink-0 rounded-full border border-lux-line object-cover', className)} />
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
  return (
    <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-full bg-lux-gold-soft text-sm font-bold text-lux-gold', className)} aria-hidden="true">
      {initials || '?'}
    </span>
  )
}

export const fmtNumber = (n: number | string | null | undefined) => Number(n ?? 0).toLocaleString('en-IN')
export const fmtCurrency = (n: number | string | null | undefined) => `\u20B9${Number(n ?? 0).toLocaleString('en-IN')}`
export const fmtDate = (d: string | Date | null | undefined) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '\u2014'
export const toInputDate = (d: string | Date | null | undefined) => (d ? new Date(d).toISOString().slice(0, 10) : '')
