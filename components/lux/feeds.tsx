import Image from 'next/image'
import Link from 'next/link'
import { CheckCircle2, Clock, ThumbsUp } from 'lucide-react'
import { activity, claims, contractorById, contractors, num, inr, transactions, type Tone } from '@/lib/preview/mock-data'
import { Avatar, Pill, PointsPill } from './ui'
import { BASE } from '@/lib/preview/nav'

export function TransactionFeed({ limit = 6 }: { limit?: number }) {
  return (
    <ul className="flex flex-col divide-y divide-lux-line">
      {transactions.slice(0, limit).map((t) => {
        const c = contractorById(t.contractorId)!
        return (
          <li key={t.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            <Avatar name={c.name} photo={c.photo} size={44} />
            <div className="min-w-0 flex-1">
              <Link href={`${BASE}/contractors/${c.id}`} className="block truncate text-[15px] font-bold text-lux-ink hover:text-lux-violet">{c.name}</Link>
              <p className="truncate text-[13px] text-lux-muted">{t.label} · {t.when}</p>
            </div>
            <PointsPill amount={t.amount} kind={t.kind} />
          </li>
        )
      })}
    </ul>
  )
}

const rankStyles = ['bg-lux-gold-bright text-lux-ink', 'bg-stone-300 text-lux-ink', 'bg-amber-700 text-white']

export function Leaderboard({ limit = 5, showSales = true }: { limit?: number; showSales?: boolean }) {
  const top = [...contractors].sort((a, b) => b.earned - a.earned).slice(0, limit)
  return (
    <ol className="flex flex-col gap-2">
      {top.map((c, i) => (
        <li key={c.id}>
          <Link href={`${BASE}/contractors/${c.id}`} className="flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-lux-canvas">
            <span className={`flex size-8 shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold ${rankStyles[i] ?? 'bg-lux-canvas text-lux-muted'}`}>#{i + 1}</span>
            <Avatar name={c.name} photo={c.photo} size={44} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-bold text-lux-ink">{c.name}</p>
              <p className="truncate text-[13px] text-lux-muted">{c.phone}</p>
            </div>
            <div className="text-right">
              <p className="text-[15px] font-extrabold tabular-nums text-lux-ink">{num(c.earned)} <span className="text-[11px] font-semibold text-lux-muted">pts</span></p>
              {showSales ? <p className="text-[12px] tabular-nums text-lux-muted">{inr(c.sales30)} sales</p> : null}
            </div>
          </Link>
        </li>
      ))}
    </ol>
  )
}

export function Registrations() {
  const recent = [...contractors].reverse().slice(0, 4)
  return (
    <ul className="flex flex-col gap-2">
      {recent.map((c) => (
        <li key={c.id} className="flex items-center gap-3 rounded-2xl p-2">
          <Avatar name={c.name} photo={c.photo} size={44} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-bold text-lux-ink">{c.name}</p>
            <p className="truncate text-[13px] text-lux-muted">{c.city} · Joined {c.joined}</p>
          </div>
          {c.status === 'pending' ? <Pill tone="amber">Pending</Pill> : <Pill tone="green">Active</Pill>}
        </li>
      ))}
    </ul>
  )
}

const activityTone: Record<string, { tone: Tone; icon: typeof Clock }> = {
  Completed: { tone: 'green', icon: CheckCircle2 },
  Requested: { tone: 'amber', icon: Clock },
  Approved: { tone: 'violet', icon: ThumbsUp },
}

export function ActivityFeed() {
  return (
    <ul className="flex flex-col gap-3">
      {activity.map((a) => {
        const meta = activityTone[a.status]
        return (
          <li key={a.id} className="flex items-start gap-3">
            <span className="mt-2 size-2.5 shrink-0 rounded-full bg-lux-gold-bright" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold text-lux-ink">{a.text}</p>
              <p className="text-[12px] text-lux-muted">{a.when}</p>
            </div>
            <Pill tone={meta.tone} icon={meta.icon}>{a.status}</Pill>
          </li>
        )
      })}
    </ul>
  )
}

export function ClaimCards({ onlyOpen = true, contractorId }: { onlyOpen?: boolean; contractorId?: number }) {
  const list = claims.filter((c) => (!onlyOpen || c.status !== 'delivered') && (!contractorId || c.contractorId === contractorId))
  return (
    <ul className="flex flex-col gap-3">
      {list.map((cl) => {
        const c = contractorById(cl.contractorId)!
        return (
          <li key={cl.id} className="flex items-center gap-3 rounded-2xl border border-lux-line p-3">
            <Image src={cl.image} alt={cl.gift} width={64} height={64} className="size-16 shrink-0 rounded-2xl bg-lux-canvas object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-bold text-lux-ink">{cl.gift}</p>
              <p className="truncate text-[13px] text-lux-muted">{cl.id} · {contractorId ? cl.date : c.name}</p>
              <p className="text-[13px] font-bold tabular-nums text-lux-gold">{num(cl.points)} pts</p>
            </div>
            {cl.status === 'delivered' ? <Pill tone="green" icon={CheckCircle2}>Delivered</Pill> : <Pill tone="amber" icon={Clock}>Requested</Pill>}
          </li>
        )
      })}
    </ul>
  )
}
