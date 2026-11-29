'use client'

import { useState } from 'react'
import { Check, Copy, Gift, Share2, Users } from 'lucide-react'
import type { ContractorReferralData, ReferralStatus } from '@/lib/server/referrals'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'

const STATUS: Record<ReferralStatus, { label: string; className: string }> = {
  pending: { label: 'Awaiting approval', className: 'bg-amber-50 text-amber-700' },
  joined: { label: 'Joined', className: 'bg-emerald-50 text-emerald-700' },
  not_approved: { label: 'Not approved', className: 'bg-red-50 text-red-700' },
}

export function ReferralCard({ data }: { data: ContractorReferralData }) {
  const [copied, setCopied] = useState(false)
  if (!data.enabled || !data.code) return null

  const link = () => `${window.location.origin}/contractor/signup?ref=${encodeURIComponent(data.code)}`
  const message = () =>
    `Join Rajdhani Connects and earn rewards on every purchase. Sign up with my referral code ${data.code}: ${link()}`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link())
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy your referral link', link())
    }
  }

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Join Rajdhani Connects', text: message(), url: link() })
        return
      } catch (e) {
        if ((e as Error).name === 'AbortError') return
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(message())}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <section className="overflow-hidden rounded-xl bg-white shadow-[0_1px_4px_rgba(28,35,64,0.08)]" aria-labelledby="refer-title">
      <div className="flex items-start gap-3 p-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
          <Gift className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="refer-title" className="text-[15px] font-bold text-ink">
            Refer & Earn
          </h2>
          <p className="mt-0.5 text-pretty text-[13px] leading-relaxed text-ink-muted">
            {data.referrerPoints > 0 ? (
              <>
                Get <strong className="text-ink">{data.referrerPoints.toLocaleString('en-IN')} points</strong> when a contractor you invite is approved.
              </>
            ) : (
              'Invite other contractors to join the programme.'
            )}
            {data.newMemberPoints > 0 ? ` They get ${data.newMemberPoints.toLocaleString('en-IN')} points too.` : ''}
          </p>
        </div>
      </div>

      <div className="mx-4 flex items-center justify-between gap-3 rounded-lg border border-dashed border-brand/40 bg-brand/5 px-3 py-2.5">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-wide text-ink-muted">Your referral code</p>
          <p className="truncate font-mono text-base font-bold text-ink">{data.code}</p>
        </div>
        <button
          type="button"
          onClick={copy}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-border bg-white px-3 text-[13px] font-semibold text-ink active:scale-95"
        >
          {copied ? <Check className="size-4 text-emerald-600" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy link'}
        </button>
      </div>

      <div className="p-4">
        <button
          type="button"
          onClick={share}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand text-[15px] font-semibold text-white active:scale-[0.98]"
        >
          <Share2 className="size-4" aria-hidden="true" />
          Invite a contractor
        </button>
      </div>

      <div className="border-t border-border px-4 py-3">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
            <Users className="size-4 text-ink-muted" aria-hidden="true" />
            My referrals ({data.referrals.length})
          </p>
          {data.totalEarned > 0 ? (
            <p className="text-[13px] font-semibold text-emerald-700">+{data.totalEarned.toLocaleString('en-IN')} pts earned</p>
          ) : null}
        </div>
        {data.referrals.length === 0 ? (
          <p className="mt-2 text-[13px] text-ink-muted">No one has joined with your code yet.</p>
        ) : (
          <ul className="mt-2 divide-y divide-border">
            {data.referrals.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-medium text-ink">{r.name}</p>
                  <p className="text-[12px] text-ink-muted">Signed up {formatDate(r.joinedOn)}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-semibold', STATUS[r.status].className)}>{STATUS[r.status].label}</span>
                  {r.pointsEarned > 0 ? <span className="text-[12px] font-semibold text-emerald-700">+{r.pointsEarned.toLocaleString('en-IN')} pts</span> : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
