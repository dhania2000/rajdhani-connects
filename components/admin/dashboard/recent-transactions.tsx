import Link from 'next/link'
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { fmtDate, fmtNumber } from '@/components/admin/ui'

type Txn = {
  id: number
  contractor_id: number
  contractor_name: string
  currency: 'points' | 'tokens'
  entry_type: string
  amount: number
  reason: string | null
  created_at: string
}

const CREDIT_TYPES = new Set(['earn', 'manual_credit', 'release', 'reversal_credit'])

export function RecentTransactions({ items }: { items: Txn[] }) {
  return (
    <ul className="flex flex-col divide-y divide-border">
      {items.map((t) => {
        const credit = CREDIT_TYPES.has(t.entry_type)
        const Icon = credit ? ArrowDownLeft : ArrowUpRight
        return (
          <li key={t.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            <span
              className={cn(
                'flex size-9 shrink-0 items-center justify-center rounded-xl',
                credit ? 'bg-success/10 text-success' : 'bg-gold-soft text-gold-strong',
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <Link href={`/admin/contractors/${t.contractor_id}`} className="block truncate text-sm font-medium text-ink hover:text-brand">
                {t.contractor_name}
              </Link>
              <p className="truncate text-xs capitalize text-ink-muted">
                {t.entry_type.replace(/_/g, ' ')} &middot; {fmtDate(t.created_at)}
              </p>
            </div>
            <p className={cn('shrink-0 text-sm font-semibold tabular-nums', credit ? 'text-success' : 'text-ink')}>
              {credit ? '+' : '\u2212'}
              {fmtNumber(Math.abs(Number(t.amount)))}
              <span className="ml-1 text-xs font-normal text-ink-muted">{t.currency === 'points' ? 'pts' : 'tokens'}</span>
            </p>
          </li>
        )
      })}
    </ul>
  )
}
