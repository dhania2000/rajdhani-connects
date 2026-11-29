'use client'

import Image from 'next/image'
import Link from 'next/link'
import { CheckCircle2, Lock } from 'lucide-react'
import { useContractor } from '@/components/contractor/contractor-store'
import type { Gift, GiftAvailability } from '@/lib/types'
import { cn } from '@/lib/utils'

export const availabilityLabel: Record<GiftAvailability, { label: string; className: string }> = {
  'in-stock': { label: 'In stock', className: 'text-[#0c7a57]' },
  limited: { label: 'Limited stock', className: 'text-[#8a5a0c]' },
  'out-of-stock': { label: 'Out of stock', className: 'text-danger' },
}

export function GiftCard({ gift, availablePoints }: { gift: Gift; availablePoints: number }) {
  const { formatPts } = useContractor()
  const affordable = availablePoints >= gift.points
  const inStock = gift.availability !== 'out-of-stock'
  const avail = availabilityLabel[gift.availability]
  const pct = affordable ? 100 : Math.max(3, Math.round((availablePoints / Math.max(gift.points, 1)) * 100))

  return (
    <article className="animate-fade-up flex flex-col overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-border">
      <Link href={`/contractor/rewards/catalogue/${gift.id}`} className="relative aspect-square bg-[#f6f4ef]" tabIndex={-1} aria-hidden="true">
        <Image src={gift.image} alt="" fill sizes="(max-width: 480px) 50vw, 240px" className="object-contain p-4" />
        {affordable && inStock && (
          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-success px-2 py-1 text-[11px] font-semibold text-white">
            <CheckCircle2 className="size-3" />
            Ready
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <div>
          <h3 className="line-clamp-2 text-[15px] leading-snug font-semibold text-ink">{gift.name}</h3>
          <p className={cn('mt-0.5 text-[12px] font-medium', avail.className)}>{avail.label}</p>
        </div>
        <p className="text-[16px] font-bold text-brand tabular-nums">{formatPts(gift.points)}</p>
        {inStock && (
          <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="presentation">
            <div className={affordable ? 'h-full rounded-full bg-success' : 'h-full rounded-full bg-brand'} style={{ width: `${pct}%` }} />
          </div>
        )}
        {affordable && inStock ? (
          <Link
            href={`/contractor/rewards/catalogue/${gift.id}`}
            className="press mt-auto flex h-12 items-center justify-center rounded-xl bg-brand text-[14px] font-semibold text-white transition-colors hover:bg-brand-strong"
            aria-label={`Claim ${gift.name} now`}
          >
            Claim Now
          </Link>
        ) : (
          <p className="mt-auto flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-muted px-2 py-1.5 text-center text-[12px] font-medium text-ink-muted">
            {inStock ? (
              <>
                <Lock className="size-3.5 shrink-0" aria-hidden="true" />
                <span>
                  <span className="font-bold text-brand tabular-nums">{formatPts(gift.points - availablePoints)}</span> more required
                </span>
              </>
            ) : (
              'Currently out of stock'
            )}
          </p>
        )}
      </div>
    </article>
  )
}
