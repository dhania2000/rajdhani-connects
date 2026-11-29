'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { CheckCircle2, ChevronRight, Gift, Sparkles } from 'lucide-react'
import { useContractor } from '@/components/contractor/contractor-store'

export interface GoalGift {
  id: string
  name: string
  points: number
  image: string
}

export function RewardBalanceCard({ gifts = [] }: { gifts?: GoalGift[] }) {
  const { availablePoints, content, formatPts } = useContractor()

  return (
    <section aria-label={content.rewardCardTitle} className="animate-fade-up flex flex-col gap-4">
      <div className="relative overflow-hidden rounded-3xl bg-white p-5 shadow-soft ring-1 ring-border">
        <div
          className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full bg-gradient-to-br from-gold/25 to-transparent"
          aria-hidden="true"
        />
        <div className="relative flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[14px] font-semibold text-ink-muted">
              <Sparkles className="size-4 text-gold" aria-hidden="true" />
              {content.rewardCardTitle}
            </p>
            <p className="mt-1 text-[40px] leading-none font-extrabold tracking-tight text-navy tabular-nums max-[360px]:text-[34px]">
              {formatPts(availablePoints)}
            </p>
            <p className="mt-1.5 text-[13px] text-ink-muted">Available to spend on gifts</p>
          </div>
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gold-soft text-gold-strong" aria-hidden="true">
            <Gift className="size-7" strokeWidth={1.8} />
          </span>
        </div>
        <Link
          href="/contractor/rewards/catalogue"
          className="press relative mt-5 flex h-14 items-center justify-center gap-2 rounded-2xl bg-brand text-[16px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(81,56,217,0.7)] transition-colors hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <Gift className="size-5" aria-hidden="true" />
          {content.redeemButtonText}
          <ChevronRight className="size-5" aria-hidden="true" />
        </Link>
      </div>
      {gifts.length > 0 ? <GiftGoals gifts={gifts} available={availablePoints} formatPts={formatPts} /> : null}
    </section>
  )
}

const SPEED_PX_PER_SEC = 28
const RESUME_AFTER_MS = 2500

/**
 * Every in-stock gift (cheapest first) with how many points are still needed, in a strip that
 * keeps scrolling to the left. The contractor can also swipe it; auto-scroll pauses while they do.
 */
function GiftGoals({ gifts, available, formatPts }: { gifts: GoalGift[]; available: number; formatPts: (n: number) => string }) {
  const sorted = [...gifts].sort((a, b) => a.points - b.points)
  const ready = sorted.filter((g) => g.points <= available).length
  const scroller = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const loop = sorted.length > 1

  useEffect(() => {
    const el = scroller.current
    if (!el || !loop) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    let last = performance.now()
    let pausedUntil = 0
    let pos = el.scrollLeft
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100)
      last = now
      const half = listRef.current ? listRef.current.scrollWidth / 2 : 0
      if (now >= pausedUntil && half > el.clientWidth / 2) {
        pos += (SPEED_PX_PER_SEC * dt) / 1000
        // The list is rendered twice; jumping back by one copy makes the loop seamless.
        if (pos >= half) pos -= half
        el.scrollLeft = pos
      } else {
        pos = el.scrollLeft
        if (half > 0 && pos >= half) {
          pos -= half
          el.scrollLeft = pos
        }
      }
      raf = requestAnimationFrame(tick)
    }
    const pause = () => {
      pausedUntil = performance.now() + RESUME_AFTER_MS
    }
    raf = requestAnimationFrame(tick)
    el.addEventListener('pointerdown', pause)
    el.addEventListener('touchstart', pause, { passive: true })
    el.addEventListener('wheel', pause, { passive: true })
    el.addEventListener('focusin', pause)
    const onScroll = () => {
      if (performance.now() < pausedUntil) pause()
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointerdown', pause)
      el.removeEventListener('touchstart', pause)
      el.removeEventListener('wheel', pause)
      el.removeEventListener('focusin', pause)
      el.removeEventListener('scroll', onScroll)
    }
  }, [loop])

  const copies = loop ? [0, 1] : [0]

  return (
    <div>
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="text-[17px] font-bold tracking-tight text-navy">Gifts you can win</h2>
          {ready > 0 ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">
              <CheckCircle2 className="size-3" aria-hidden="true" />
              {ready} ready
            </span>
          ) : null}
        </div>
        <Link
          href="/contractor/rewards/catalogue"
          className="press inline-flex shrink-0 items-center gap-0.5 rounded-full bg-lavender px-3 py-1.5 text-[13px] font-semibold text-brand transition-colors hover:bg-brand hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          View All
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      <div
        ref={scroller}
        className="-mx-4 mt-3 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Gifts and the points still needed"
        role="region"
      >
        <ul ref={listRef} className="flex w-max gap-3 pb-1">
          {copies.map((copy) =>
            sorted.map((g) => (
              <GiftGoalCard key={`${copy}-${g.id}`} gift={g} available={available} formatPts={formatPts} hidden={copy === 1} />
            )),
          )}
        </ul>
      </div>
    </div>
  )
}

function GiftGoalCard({
  gift,
  available,
  formatPts,
  hidden,
}: {
  gift: GoalGift
  available: number
  formatPts: (n: number) => string
  /** Second copy used only for the endless scroll; hidden from screen readers. */
  hidden: boolean
}) {
  const away = gift.points - available
  const ready = away <= 0
  const pct = ready ? 100 : Math.max(3, Math.round((available / gift.points) * 100))
  return (
    <li aria-hidden={hidden || undefined}>
      <Link
        href={`/contractor/rewards/catalogue/${encodeURIComponent(gift.id)}`}
        tabIndex={hidden ? -1 : undefined}
        className="press flex w-[164px] flex-col overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-border transition-shadow hover:ring-brand/30"
        aria-label={ready ? `${gift.name}: ready to redeem` : `${gift.name}: ${formatPts(away)} more needed`}
      >
        <div className="relative flex aspect-[4/3] items-center justify-center bg-[#f6f4ef]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={gift.image} alt="" loading="lazy" className="size-full object-contain p-3" />
          {ready && (
            <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-success px-2 py-0.5 text-[11px] font-semibold text-white">
              <CheckCircle2 className="size-3" aria-hidden="true" />
              Ready
            </span>
          )}
        </div>
        <div className="flex flex-col gap-1.5 p-3">
          <p className="truncate text-[14px] font-semibold text-ink" title={gift.name}>
            {gift.name}
          </p>
          {ready ? (
            <p className="text-[12px] font-semibold text-success">Claim now</p>
          ) : (
            <p className="text-[12px] text-ink-muted">
              <strong className="font-bold text-brand tabular-nums">{formatPts(away)}</strong> to go
            </p>
          )}
          <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="presentation">
            <div className={ready ? 'h-full rounded-full bg-success' : 'h-full rounded-full bg-brand'} style={{ width: `${pct}%` }} />
          </div>
        </div>
      </Link>
    </li>
  )
}
