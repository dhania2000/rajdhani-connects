import type { ReactNode } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, Inbox, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export function PageHeader({ title, description, actions, eyebrow }: { title: string; description?: string; actions?: ReactNode; eyebrow?: string }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-strong">
            <span className="h-px w-4 bg-gold" aria-hidden="true" />
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-balance text-2xl font-semibold leading-tight tracking-tight text-ink">{title}</h1>
        {description ? <p className="mt-1.5 max-w-2xl text-pretty text-sm leading-relaxed text-ink-muted">{description}</p> : null}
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
    <section className={cn('min-w-0 rounded-2xl border border-border bg-card p-4 shadow-soft sm:p-6', className)}>
      {title ? (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            {Icon ? (
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-lavender text-brand">
                <Icon className="size-[18px]" aria-hidden="true" />
              </span>
            ) : null}
            <div className="min-w-0">
              <h2 className="text-[15px] font-semibold tracking-tight text-ink">{title}</h2>
              {description ? <p className="mt-0.5 text-pretty text-[13px] leading-relaxed text-ink-muted">{description}</p> : null}
            </div>
          </div>
          {actions}
        </div>
      ) : null}
      {children}
    </section>
  )
}

const STAT_TONES = {
  brand: 'bg-lavender text-brand',
  green: 'bg-success/10 text-success',
  amber: 'bg-warn/12 text-warn',
  red: 'bg-danger/10 text-danger',
  gold: 'bg-gold-soft text-gold-strong',
  navy: 'bg-navy/[0.06] text-navy',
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
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium leading-snug text-ink-muted">{label}</p>
        <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-xl', STAT_TONES[tone])}>
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>
      </div>
      <div className="min-w-0">
        <p className="truncate text-[28px] font-semibold leading-none tracking-tight tabular-nums text-ink">{value}</p>
        {hint ? <p className="mt-2 truncate text-xs text-ink-muted">{hint}</p> : null}
      </div>
    </>
  )
  const cls =
    'group flex min-h-[132px] flex-col justify-between gap-5 rounded-2xl border border-border bg-card p-5 shadow-soft transition-all duration-200 animate-fade-up'
  return href ? (
    <Link href={href} className={cn(cls, 'hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-[0_10px_30px_-12px_rgba(81,56,217,0.25)] focus-visible:outline-2 focus-visible:outline-brand')}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  )
}

const GREEN = 'bg-success/10 text-success ring-success/20'
const AMBER = 'bg-amber-50 text-amber-800 ring-amber-600/20'
const RED = 'bg-red-50 text-red-700 ring-red-600/20'
const NEUTRAL = 'bg-slate-100 text-slate-700 ring-slate-500/15'
const BRAND = 'bg-lavender text-brand ring-brand/20'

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

const DOT_TONES: Record<string, string> = { [GREEN]: 'bg-success', [AMBER]: 'bg-amber-500', [RED]: 'bg-red-500', [NEUTRAL]: 'bg-slate-400', [BRAND]: 'bg-brand' }

export function StatusBadge({ status }: { status: string }) {
  const tone = STATUS_TONES[status] ?? NEUTRAL
  return (
    <span className={cn('inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset', tone)}>
      <span className={cn('size-1.5 rounded-full', DOT_TONES[tone])} aria-hidden="true" />
      {status.replace(/_/g, ' ')}
    </span>
  )
}

export function EmptyState({ title, description, icon: Icon = Inbox, action }: { title: string; description?: string; icon?: LucideIcon; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-app-bg/60 px-6 py-12 text-center">
      <span className="mb-3 flex size-11 items-center justify-center rounded-full border border-border bg-card text-ink-muted shadow-soft">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <p className="text-sm font-semibold text-ink">{title}</p>
      {description ? <p className="mt-1 max-w-sm text-pretty text-sm text-ink-muted">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}

export function DataTable({ head, children, minWidth = 640 }: { head: ReactNode[]; children: ReactNode; minWidth?: number }) {
  return (
    <div className="max-w-full overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-left text-[13px]" style={{ minWidth }}>
        <thead className="border-b border-border bg-app-bg text-[11px] uppercase tracking-[0.08em] text-ink-muted">
          <tr>
            {head.map((h, i) => (
              <th key={typeof h === 'string' ? h : i} scope="col" className="whitespace-nowrap px-4 py-3 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border bg-card [&>tr]:transition-colors [&>tr:hover]:bg-app-bg/70">{children}</tbody>
      </table>
    </div>
  )
}

export function Td({ children, className }: { children: ReactNode; className?: string }) {
  return <td className={cn('h-14 px-4 py-3 align-middle text-ink', className)}>{children}</td>
}

/** Pill tabs that filter a list through the URL (server-rendered, keeps back/forward working). */
export function FilterTabs({ label, tabs, current }: { label: string; tabs: { value: string; label: string; href: string }[]; current: string }) {
  return (
    <nav aria-label={label} className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1">
      <div className="flex gap-1 rounded-xl border border-border bg-app-bg p-1">
        {tabs.map((t) => (
          <Link
            key={t.value}
            href={t.href}
            aria-current={current === t.value ? 'page' : undefined}
            className={cn(
              'whitespace-nowrap rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors',
              current === t.value ? 'bg-card text-ink shadow-soft ring-1 ring-border' : 'text-ink-muted hover:text-ink',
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
  const btn = 'inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-card px-3 text-sm font-medium text-ink transition-colors hover:bg-app-bg'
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
  if (src) return <img src={src} alt="" className={cn('size-10 shrink-0 rounded-full border border-border object-cover', className)} />
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
  return (
    <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-full bg-lavender text-sm font-semibold text-brand', className)} aria-hidden="true">
      {initials || '?'}
    </span>
  )
}

export const fmtNumber = (n: number | string | null | undefined) => Number(n ?? 0).toLocaleString('en-IN')
export const fmtCurrency = (n: number | string | null | undefined) => `\u20B9${Number(n ?? 0).toLocaleString('en-IN')}`
export const fmtDate = (d: string | Date | null | undefined) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '\u2014'
export const toInputDate = (d: string | Date | null | undefined) => (d ? new Date(d).toISOString().slice(0, 10) : '')
