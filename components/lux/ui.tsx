import Image from 'next/image'
import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { initials, type Tone } from '@/lib/preview/mock-data'

const toneClasses: Record<Tone, string> = {
  green: 'bg-lux-green-soft text-lux-green',
  amber: 'bg-lux-amber-soft text-lux-amber',
  rose: 'bg-lux-rose-soft text-lux-rose',
  violet: 'bg-lux-violet-soft text-lux-violet',
  gold: 'bg-lux-gold-soft text-lux-gold',
  neutral: 'bg-stone-100 text-stone-600',
}

const dotClasses: Record<Tone, string> = {
  green: 'bg-lux-green', amber: 'bg-lux-amber', rose: 'bg-lux-rose', violet: 'bg-lux-violet', gold: 'bg-lux-gold-bright', neutral: 'bg-stone-400',
}

export function Pill({ tone, children, icon: Icon, className }: { tone: Tone; children: ReactNode; icon?: LucideIcon; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[13px] font-semibold', toneClasses[tone], className)}>
      {Icon ? <Icon className="size-3.5" aria-hidden="true" /> : <span className={cn('size-1.5 rounded-full', dotClasses[tone])} aria-hidden="true" />}
      {children}
    </span>
  )
}

export function IconBadge({ icon: Icon, tone, size = 'md' }: { icon: LucideIcon; tone: Tone; size?: 'md' | 'lg' }) {
  return (
    <span className={cn('inline-flex shrink-0 items-center justify-center rounded-2xl', toneClasses[tone], size === 'lg' ? 'size-14' : 'size-11')}>
      <Icon className={size === 'lg' ? 'size-7' : 'size-5'} aria-hidden="true" />
    </span>
  )
}

export function Avatar({ name, photo, size = 44, ring = false }: { name: string; photo?: string; size?: number; ring?: boolean }) {
  const inner = photo ? (
    <Image src={photo} alt="" width={size} height={size} className="size-full rounded-full object-cover" />
  ) : (
    <span className="flex size-full items-center justify-center rounded-full bg-lux-gold-soft text-sm font-bold text-lux-gold">{initials(name)}</span>
  )
  return (
    <span
      className={cn('inline-flex shrink-0 rounded-full', ring ? 'bg-gradient-to-tr from-lux-gold-bright via-amber-400 to-lux-violet p-[2.5px]' : '')}
      style={{ width: size + (ring ? 5 : 0), height: size + (ring ? 5 : 0) }}
    >
      <span className={cn('size-full rounded-full', ring && 'bg-lux-card p-[2px]')}>{inner}</span>
    </span>
  )
}

export function Card({ title, icon: Icon, action, children, className }: { title?: string; icon?: LucideIcon; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn('rounded-3xl border border-lux-line bg-lux-card p-5 shadow-[0_1px_2px_rgba(24,24,27,0.04),0_8px_24px_-12px_rgba(24,24,27,0.08)] sm:p-6', className)}>
      {title ? (
        <header className="mb-4 flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2.5 text-[17px] font-bold text-lux-ink">
            {Icon ? <Icon className="size-5 text-lux-gold" aria-hidden="true" /> : null}
            {title}
          </h2>
          {action}
        </header>
      ) : null}
      {children}
    </section>
  )
}

export function StatTile({ label, value, icon, tone, hint }: { label: string; value: string; icon: LucideIcon; tone: Tone; hint?: string }) {
  return (
    <div className="flex items-center gap-4 rounded-3xl border border-lux-line bg-lux-card p-5 shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
      <IconBadge icon={icon} tone={tone} size="lg" />
      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-lux-muted">{label}</p>
        <p className="text-2xl font-extrabold tabular-nums tracking-tight text-lux-ink sm:text-[28px]">{value}</p>
        {hint ? <p className="text-[12px] text-lux-muted">{hint}</p> : null}
      </div>
    </div>
  )
}

export function PageTitle({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-balance text-3xl font-extrabold tracking-tight text-lux-ink">{title}</h1>
        {subtitle ? <p className="mt-1 text-[15px] text-lux-muted">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  )
}

const buttonVariants = {
  primary: 'bg-lux-violet text-white hover:bg-lux-violet-strong shadow-[0_8px_20px_-8px_rgba(91,61,245,0.6)]',
  gold: 'bg-lux-ink text-lux-gold-soft hover:bg-black',
  outline: 'border border-lux-line bg-lux-card text-lux-ink hover:bg-lux-canvas',
  danger: 'border border-lux-rose/20 bg-lux-rose-soft text-lux-rose hover:bg-lux-rose hover:text-white',
  amber: 'border border-lux-amber/20 bg-lux-amber-soft text-lux-amber hover:bg-lux-amber hover:text-white',
}

type BtnProps = { variant?: keyof typeof buttonVariants; icon?: LucideIcon; children: ReactNode; className?: string }

export function LuxButton({ variant = 'primary', icon: Icon, children, className, href, ...rest }: BtnProps & { href?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls = cn('inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-violet focus-visible:ring-offset-2 disabled:opacity-50', buttonVariants[variant], className)
  const content = (
    <>
      {Icon ? <Icon className="size-[18px]" aria-hidden="true" /> : null}
      {children}
    </>
  )
  if (href) return <Link href={href} className={cls}>{content}</Link>
  return <button type="button" className={cls} {...rest}>{content}</button>
}

export function EmptyState({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-lux-line bg-lux-canvas px-4 py-8 text-center">
      <IconBadge icon={Icon} tone="gold" />
      <p className="mt-1 text-[15px] font-bold text-lux-ink">{title}</p>
      <p className="max-w-xs text-[13px] text-lux-muted">{text}</p>
    </div>
  )
}

export function PointsPill({ amount, kind }: { amount: number; kind: 'added' | 'redeemed' | 'deducted' | 'token' }) {
  const map = {
    added: { tone: 'green' as Tone, sign: '+', unit: 'pts' },
    redeemed: { tone: 'amber' as Tone, sign: '−', unit: 'pts' },
    deducted: { tone: 'rose' as Tone, sign: '−', unit: 'pts' },
    token: { tone: 'violet' as Tone, sign: '+', unit: 'tokens' },
  }[kind]
  return (
    <span className={cn('inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-[14px] font-extrabold tabular-nums', toneClasses[map.tone])}>
      {map.sign}{amount.toLocaleString('en-IN')} <span className="ml-1 text-[11px] font-semibold opacity-80">{map.unit}</span>
    </span>
  )
}
