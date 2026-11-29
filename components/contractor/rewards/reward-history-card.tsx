import { ArrowDownLeft, ArrowUpRight, Clock } from 'lucide-react'
import { formatDate, formatNumber } from '@/lib/format'
import type { RewardTransaction } from '@/lib/types'
import { StatusPill } from '@/components/contractor/shared/status-pill'
import { cn } from '@/lib/utils'

export function RewardHistoryCard({ transaction: t }: { transaction: RewardTransaction }) {
  const isRedeem = t.status === 'redeemed'
  const isPending = t.status === 'pending'
  const Icon = isRedeem ? ArrowUpRight : isPending ? Clock : ArrowDownLeft
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-soft ring-1 ring-border">
      <span
        className={cn(
          'flex size-11 shrink-0 items-center justify-center rounded-xl',
          isRedeem ? 'bg-lavender text-brand' : isPending ? 'bg-warn/12 text-[#8a5a0c]' : 'bg-success/10 text-success',
        )}
        aria-hidden="true"
      >
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold text-ink">{t.product}</p>
        <p className="truncate text-[12px] text-ink-muted">
          {t.invoiceRef} · {formatDate(t.date)}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <p className={cn('text-[15px] font-bold tabular-nums', isRedeem ? 'text-navy' : isPending ? 'text-[#8a5a0c]' : 'text-success')}>
          {isRedeem ? '−' : '+'}
          {formatNumber(t.points)} pts
        </p>
        <StatusPill status={t.status} />
      </div>
    </div>
  )
}
