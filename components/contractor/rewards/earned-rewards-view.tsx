'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronRight, Clock, Gift, History, Sparkles, Trophy } from 'lucide-react'
import { formatNumber } from '@/lib/format'
import type { RewardSummary, RewardTransaction } from '@/lib/types'
import { useContractor } from '@/components/contractor/contractor-store'
import { StatCard } from '@/components/contractor/shared/stat-card'
import { FilterChips } from '@/components/contractor/shared/filter-chips'
import { EmptyState } from '@/components/contractor/shared/empty-state'
import { RewardHistoryCard } from './reward-history-card'

type Filter = 'all' | RewardTransaction['status']

const options: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'credited', label: 'Credited' },
  { value: 'pending', label: 'Pending' },
  { value: 'redeemed', label: 'Redeemed' },
]

export function EarnedRewardsView({ summary, transactions }: { summary: RewardSummary; transactions: RewardTransaction[] }) {
  const { availablePoints, claims, formatPts } = useContractor()
  const [filter, setFilter] = useState<Filter>('all')
  const items = transactions.filter((t) => filter === 'all' || t.status === filter)

  return (
    <main className="flex flex-col gap-6 p-4">
      <section aria-label="Available balance" className="animate-fade-up relative overflow-hidden rounded-3xl bg-navy p-5 text-white">
        <div className="pointer-events-none absolute -right-14 -bottom-20 size-52 rounded-full bg-gold/15" aria-hidden="true" />
        <div className="pointer-events-none absolute -top-10 -left-10 size-32 rounded-full bg-brand/30 blur-2xl" aria-hidden="true" />
        <p className="relative flex items-center gap-1.5 text-[14px] font-medium text-white/70">
          <Sparkles className="size-4 text-gold" aria-hidden="true" />
          Available Balance
        </p>
        <p className="relative mt-1 text-[44px] leading-none font-extrabold tracking-tight tabular-nums max-[360px]:text-[36px]">
          {formatPts(availablePoints)}
        </p>
        <p className="relative mt-2 text-[13px] text-white/60">1 point = ₹1 reward value</p>
        <Link
          href="/contractor/rewards/catalogue"
          className="press relative mt-5 flex h-14 items-center justify-center gap-2 rounded-2xl bg-gold text-[16px] font-bold text-navy transition-colors hover:bg-[#e0b464] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <Gift className="size-5" aria-hidden="true" />
          Redeem Gifts
          <ChevronRight className="size-5" aria-hidden="true" />
        </Link>
      </section>

      <div className="grid grid-cols-3 gap-2.5 max-[360px]:grid-cols-1">
        <StatCard label="Total Earned" value={formatPts(summary.totalEarned)} icon={Trophy} tone="gold" />
        <StatCard label="Pending" value={formatPts(summary.pending)} icon={Clock} tone="warn" />
        <StatCard label="Redeemed" value={formatPts(summary.redeemed)} icon={Gift} tone="brand" />
      </div>

      <Link
        href="/contractor/rewards/claims"
        className="press flex min-h-14 items-center gap-3 rounded-2xl bg-white px-4 shadow-soft ring-1 ring-border hover:ring-brand/25"
      >
        <span className="flex size-10 items-center justify-center rounded-xl bg-lavender text-brand" aria-hidden="true">
          <History className="size-5" />
        </span>
        <span className="flex-1 text-[15px] font-semibold text-ink">My gift requests</span>
        <span className="rounded-full bg-muted px-2.5 py-1 text-[13px] font-semibold text-ink tabular-nums">{formatNumber(claims.length)}</span>
        <ChevronRight className="size-5 text-ink-muted" aria-hidden="true" />
      </Link>

      <section aria-labelledby="txn-title" className="flex flex-col gap-3">
        <h2 id="txn-title" className="px-1 text-[17px] font-bold tracking-tight text-navy">
          Transaction history
        </h2>
        <FilterChips label="Filter rewards" value={filter} options={options} onChange={setFilter} />
        {items.length === 0 ? (
          <EmptyState title="No transactions" description="Nothing matches this filter yet." />
        ) : (
          <ul className="flex flex-col gap-2.5">
            {items.map((t) => (
              <li key={t.id}>
                <RewardHistoryCard transaction={t} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
