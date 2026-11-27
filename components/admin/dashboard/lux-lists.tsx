import Link from 'next/link'
import { fmtCurrency, fmtDate, fmtNumber, InitialsAvatar, StatusBadge } from '@/components/admin/ui'

const rankStyles = ['bg-lux-gold-bright text-lux-ink', 'bg-stone-300 text-lux-ink', 'bg-amber-700 text-white']

export function TopContractors({ items }: { items: { id: number; name: string; contractor_code: string; earned: number; sales: number }[] }) {
  return (
    <ol className="flex flex-col gap-1">
      {items.map((c, i) => (
        <li key={c.id}>
          <Link href={`/admin/contractors/${c.id}`} className="flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-lux-canvas">
            <span className={`flex size-8 shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold ${rankStyles[i] ?? 'bg-lux-canvas text-lux-muted'}`}>
              <span className="sr-only">Rank </span>#{i + 1}
            </span>
            <InitialsAvatar name={c.name} className="size-11" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-bold text-lux-ink">{c.name}</p>
              <p className="truncate font-mono text-[12px] text-lux-muted">{c.contractor_code}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-[15px] font-extrabold tabular-nums text-lux-ink">
                {fmtNumber(c.earned)} <span className="text-[11px] font-semibold text-lux-muted">pts</span>
              </p>
              <p className="text-[12px] tabular-nums text-lux-muted">{fmtCurrency(c.sales)} sales</p>
            </div>
          </Link>
        </li>
      ))}
    </ol>
  )
}

export function RegistrationList({
  items,
}: {
  items: { id: number; name: string; contractor_code: string; mobile: string; city: string | null; account_status: string; created_at: string }[]
}) {
  return (
    <ul className="flex flex-col gap-1">
      {items.map((c) => (
        <li key={c.id}>
          <Link href={`/admin/contractors/${c.id}`} className="flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-lux-canvas">
            <InitialsAvatar name={c.name} className="size-11" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-bold text-lux-ink">{c.name}</p>
              <p className="truncate text-[13px] text-lux-muted">
                {c.city ? `${c.city} · ` : ''}Joined {fmtDate(c.created_at)}
              </p>
            </div>
            <StatusBadge status={c.account_status} />
          </Link>
        </li>
      ))}
    </ul>
  )
}
