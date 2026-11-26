'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { AlertCircle, CheckCircle2 } from 'lucide-react'
import type { Gift, RewardClaim } from '@/lib/types'
import { useContractor } from '@/components/contractor/contractor-store'
import { ConfirmationDialog } from '@/components/contractor/shared/confirmation-dialog'
import { ConfettiBurst } from '@/components/contractor/shared/confetti-burst'
import { availabilityLabel } from './gift-card'
import { cn } from '@/lib/utils'

export function ClaimRewardView({ gift }: { gift: Gift }) {
  const { availablePoints, claims, claimGift, formatPts } = useContractor()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<RewardClaim | null>(null)
  const submitting = useRef(false)

  const shortfall = gift.points - availablePoints
  const outOfStock = gift.availability === 'out-of-stock'
  const hasPending = claims.some((c) => c.giftId === gift.id && c.status === 'requested')
  const eligible = shortfall <= 0 && !outOfStock && !hasPending
  const avail = availabilityLabel[gift.availability]

  const idempotencyKey = useRef<string | null>(null)

  const confirm = async () => {
    if (submitting.current) return
    submitting.current = true
    setBusy(true)
    idempotencyKey.current ??= crypto.randomUUID()
    try {
      const result = await claimGift(gift, idempotencyKey.current)
      if (result.ok) setSuccess(result.claim)
      else {
        setError(result.reason)
        idempotencyKey.current = null
      }
    } catch {
      setError('Could not submit your request. Please check your connection and try again.')
    } finally {
      setBusy(false)
      setOpen(false)
      submitting.current = false
    }
  }

  if (success) {
    return (
      <main className="relative flex flex-col items-center gap-3 overflow-hidden p-6 text-center" role="status">
        <ConfettiBurst />
        <span className="animate-pop mt-8 flex size-20 items-center justify-center rounded-full bg-success text-white shadow-[0_12px_30px_-10px_rgba(20,155,112,0.7)]">
          <CheckCircle2 className="size-10" aria-hidden="true" />
        </span>
        <h2 className="mt-2 text-[22px] font-bold tracking-tight text-navy">Gift request sent!</h2>
        <p className="text-[15px] leading-relaxed text-ink-muted">
          Your request <span className="font-semibold text-ink">{success.id}</span> for {gift.name} has been recorded.{' '}
          {formatPts(gift.points)} were reserved from your balance. The store will review it and contact you for handover.
        </p>
        <div className="mt-4 grid w-full grid-cols-2 gap-3">
          <Link href="/contractor/rewards/catalogue" className="press flex h-14 items-center justify-center rounded-2xl bg-white text-[15px] font-semibold text-ink ring-1 ring-border">
            More Gifts
          </Link>
          <Link href="/contractor/rewards/claims" className="press flex h-14 items-center justify-center rounded-2xl bg-brand text-[15px] font-semibold text-white">
            Track Claim
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="flex flex-col gap-4 p-4">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-white shadow-[0_1px_4px_rgba(28,35,64,0.08)]">
        <Image src={gift.image} alt={gift.name} fill sizes="420px" className="object-contain p-6" priority />
      </div>

      <section className="rounded-xl bg-white p-4 shadow-[0_1px_4px_rgba(28,35,64,0.08)]">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-lg font-bold text-ink">{gift.name}</h2>
          <span className={cn('shrink-0 text-xs font-semibold', avail.className)}>{avail.label}</span>
        </div>
        <p className="mt-1 text-sm leading-relaxed text-ink-muted">{gift.description}</p>

        <dl className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-lg bg-lavender p-3">
            <dt className="text-[11px] text-ink-muted">Points Required</dt>
            <dd className="text-[15px] font-bold text-brand">{formatPts(gift.points)}</dd>
          </div>
          <div className="rounded-lg bg-app-bg p-3">
            <dt className="text-[11px] text-ink-muted">Available Balance</dt>
            <dd className="text-[15px] font-bold text-ink">{formatPts(availablePoints)}</dd>
          </div>
        </dl>

        <div
          className={cn(
            'mt-3 flex items-start gap-2 rounded-lg p-3 text-[13px]',
            eligible ? 'bg-success/10 text-[#047857]' : 'bg-warn/10 text-[#92400e]',
          )}
          role="status"
        >
          {eligible ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" /> : <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />}
          <span>
            {eligible
              ? 'You are eligible to redeem this gift.'
              : outOfStock
                ? 'This gift is currently out of stock.'
                : hasPending
                  ? 'You already have a pending request for this gift.'
                  : `Insufficient balance — you need ${formatPts(shortfall)} more.`}
          </span>
        </div>

        {error && (
          <p className="mt-3 text-[13px] font-medium text-danger" role="alert">
            {error}
          </p>
        )}
      </section>

      <button
        type="button"
        disabled={!eligible}
        onClick={() => {
          setError(null)
          setOpen(true)
        }}
        className="press h-14 rounded-2xl bg-brand text-[16px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(81,56,217,0.7)] transition-colors hover:bg-brand-strong disabled:cursor-not-allowed disabled:bg-[#cbc5ea] disabled:shadow-none"
      >
        Confirm Redemption
      </button>

      <ConfirmationDialog
        open={open}
        busy={busy}
        title="Confirm redemption?"
        description={
          <>
            Redeem <strong className="text-ink">{gift.name}</strong> for {formatPts(gift.points)}. Your balance after
            this request will be {formatPts(availablePoints - gift.points)}.
          </>
        }
        confirmLabel="Yes, Redeem"
        onConfirm={confirm}
        onCancel={() => setOpen(false)}
      />
    </main>
  )
}
