import Image from 'next/image'
import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || '?'
}

function Avatar({ name, photo, size = 44, ring = false }: { name: string; photo?: string; size?: number; ring?: boolean }) {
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

export type Story =
  | { id: string; label: string; sub?: string; href?: string; onClick?: () => void; kind: 'person'; name: string; photo?: string; active?: boolean }
  | { id: string; label: string; sub?: string; href?: string; onClick?: () => void; kind: 'image'; image: string; active?: boolean }
  | { id: string; label: string; sub?: string; href?: string; onClick?: () => void; kind: 'icon'; icon: LucideIcon; active?: boolean }

function Bubble({ story }: { story: Story }) {
  if (story.kind === 'person') return <Avatar name={story.name} photo={story.photo} size={64} ring />
  return (
    <span className="inline-flex size-[69px] rounded-full bg-gradient-to-tr from-lux-gold-bright via-amber-400 to-lux-violet p-[2.5px]">
      <span className="flex size-full items-center justify-center overflow-hidden rounded-full bg-lux-card p-[2px]">
        {story.kind === 'image' ? (
          <Image src={story.image} alt="" width={64} height={64} className="size-full rounded-full object-cover" />
        ) : (
          <span className="flex size-full items-center justify-center rounded-full bg-lux-ink text-lux-gold-bright">
            <story.icon className="size-7" aria-hidden="true" />
          </span>
        )}
      </span>
    </span>
  )
}

export function StoriesStrip({ title, stories, className = 'mb-6' }: { title: string; stories: Story[]; className?: string }) {
  return (
    <section aria-label={title} className={cn('rounded-3xl border border-lux-line bg-lux-card px-4 py-4 sm:px-6', className)}>
      <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.14em] text-lux-muted">{title}</p>
      <ul className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
        {stories.map((s) => {
          const inner = (
            <>
              <Bubble story={s} />
              <span className="mt-1.5 block max-w-[84px] truncate text-[13px] font-semibold text-lux-ink">{s.label}</span>
              {s.sub ? <span className="block max-w-[84px] truncate text-[11px] font-medium text-lux-muted">{s.sub}</span> : null}
            </>
          )
          const cls = cn('flex w-[84px] flex-col items-center rounded-2xl p-1 text-center transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lux-violet', s.active && 'bg-lux-violet-soft')
          return (
            <li key={s.id} className="shrink-0">
              {s.href ? (
                <Link href={s.href} className={cls}>{inner}</Link>
              ) : (
                <button type="button" onClick={s.onClick} aria-pressed={s.active} className={cls}>{inner}</button>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
