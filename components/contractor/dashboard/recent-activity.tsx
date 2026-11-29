import Link from 'next/link'
import { ChevronRight, Clock } from 'lucide-react'
import type { RewardTransaction } from '@/lib/types'
import { RewardHistoryCard } from '@/components/contractor/rewards/reward-history-card'

export function RecentActivity({ transactions }: { transactions: RewardTransaction[] }) {
  return (
    <section aria-labelledby="recent-activity-title" className="animate-fade-up">
      <div className="mb-3 flex items-center justify-between px-1">
        <h2 id="recent-activity-title" className="text-[17px] font-bold tracking-tight text-navy">
          Recent activity
        </h2>
        {transactions.length > 0 && (
          <Link
            href="/contractor/rewards"
            className="-mr-2 inline-flex h-11 items-center gap-0.5 rounded-full px-3 text-[14px] font-semibold text-brand hover:bg-lavender"
          >
            See all
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        )}
      </div>
      {transactions.length === 0 ? (
        <div className="flex items-center gap-3 rounded-3xl bg-white p-4 shadow-soft ring-1 ring-border">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-lavender text-brand" aria-hidden="true">
            <Clock className="size-6" />
          </span>
          <div>
            <p className="text-[15px] font-semibold text-ink">No activity yet</p>
            <p className="text-[13px] text-ink-muted">Your points will show here.</p>
          </div>
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {transactions.map((t) => (
            <li key={t.id}>
              <RewardHistoryCard transaction={t} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
