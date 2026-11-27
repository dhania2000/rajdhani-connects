import Link from 'next/link'
import { cn } from '@/lib/utils'
import { fmtDate, fmtNumber, InitialsAvatar } from '@/components/admin/ui'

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
    <ul className="flex flex-col divide-y divide-lux-line">
      {items.map((t) => {
        const credit = CREDIT_TYPES.has(t.entry_type)
        const tone = t.currency === 'tokens' ? 'bg-lux-violet-soft text-lux-violet' : credit ? 'bg-lux-green-soft text-lux-green' : 'bg-lux-amber-soft text-lux-amber'
        return (
          <li key={t.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            <InitialsAvatar name={t.contractor_name} className="size-11" />
            <div className="min-w-0 flex-1">
              <Link href={`/admin/contractors/${t.contractor_id}`} className="block truncate text-[15px] font-bold text-lux-ink hover:text-lux-violet">
                {t.contractor_name}
              </Link>
              <p className="truncate text-[13px] capitalize text-lux-muted">
                {t.entry_type.replace(/_/g, ' ')} &middot; {fmtDate(t.created_at)}
              </p>
            </div>
            <span className={cn('inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-3 py-1 text-[14px] font-extrabold tabular-nums', tone)}>
              {credit ? '+' : '\u2212'}
              {fmtNumber(Math.abs(Number(t.amount)))}
              <span className="ml-1 text-[11px] font-semibold opacity-80">{t.currency === 'points' ? 'pts' : 'tokens'}</span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}
