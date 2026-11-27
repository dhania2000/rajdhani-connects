import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AlertTriangle, ArrowLeft, BookOpen, Clock, Coins, Gift, IndianRupee, KeyRound, Pencil, ShieldCheck, TrendingUp, Wallet } from 'lucide-react'
import { contractorById, inr, ledger, num, statusMeta } from '@/lib/preview/mock-data'
import { ClaimCards } from '@/components/lux/feeds'
import { AccountActions, AdjustPoints, AssignGift, EmptyListCard } from '@/components/lux/profile-actions'
import { BASE } from '@/lib/preview/nav'
import { Avatar, Card, EmptyState, LuxButton, Pill, PointsPill, StatTile } from '@/components/lux/ui'

export default async function PreviewContractorProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const c = contractorById(Number(id))
  if (!c) notFound()
  const meta = statusMeta[c.status]
  const hasHistory = c.id === 1

  return (
    <>
      <Link href={`${BASE}/contractors`} className="mb-4 inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-[14px] font-bold text-lux-ink hover:bg-lux-gold-soft">
        <ArrowLeft className="size-4" aria-hidden="true" /> All contractors
      </Link>

      <section className="mb-6 flex flex-col gap-5 rounded-3xl border border-lux-line bg-lux-card p-5 sm:flex-row sm:items-center sm:p-6">
        <Avatar name={c.name} photo={c.photo} size={88} ring />
        <div className="min-w-0 flex-1">
          <h1 className="text-balance text-2xl font-extrabold tracking-tight text-lux-ink sm:text-3xl">{c.name}</h1>
          <p className="mt-0.5 text-[14px] font-semibold text-lux-muted">{c.code} · {c.phone} · {c.city}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Pill tone={meta.tone}>{meta.label}</Pill>
            {c.verified ? <Pill tone="green" icon={ShieldCheck}>Verified</Pill> : <Pill tone="amber" icon={Clock}>Not verified</Pill>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <LuxButton variant="outline" icon={Pencil}>Edit details</LuxButton>
          <LuxButton icon={Coins} href="#adjust">Assign points</LuxButton>
        </div>
      </section>

      {c.resetRequested ? (
        <div role="alert" className="mb-6 flex flex-col gap-3 rounded-3xl border border-lux-amber/25 bg-lux-amber-soft p-4 sm:flex-row sm:items-center">
          <AlertTriangle className="size-7 shrink-0 text-lux-amber" aria-hidden="true" />
          <p className="flex-1 text-[15px] font-semibold text-lux-ink">{c.name.split(' ')[0]} asked for a new password.</p>
          <LuxButton variant="amber" icon={KeyRound}>Reset password</LuxButton>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Available points" value={num(c.points)} icon={Wallet} tone="violet" />
        <StatTile label="Total earned" value={num(c.earned)} icon={TrendingUp} tone="gold" />
        <StatTile label="Sales (30 days)" value={inr(c.sales30)} icon={IndianRupee} tone="green" />
        <StatTile label="Awaiting review" value={num(c.awaiting)} icon={Clock} tone="amber" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <AccountActions c={c} />
        <AdjustPoints />
        <AssignGift />
        <EmptyListCard title="Targets" kind="target" />
        <EmptyListCard title="Account ledger (Udhar / Advance)" kind="ledger" />

        <Card title="Ledger" icon={BookOpen}>
          {hasHistory ? (
            <ul className="flex flex-col divide-y divide-lux-line">
              {ledger.map((l) => (
                <li key={l.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] font-semibold text-lux-ink">{l.text}</p>
                    <p className="text-[12px] text-lux-muted">{l.date}</p>
                  </div>
                  <PointsPill amount={Math.abs(l.points)} kind={l.points > 0 ? 'added' : 'redeemed'} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={BookOpen} title="No points history" text="Points earned and used will appear here." />
          )}
        </Card>

        <Card title="Gift claims" icon={Gift} className="lg:col-span-2">
          {hasHistory ? <ClaimCards onlyOpen={false} contractorId={c.id} /> : <EmptyState icon={Gift} title="No gift claims" text="Gifts this contractor claims will show here." />}
        </Card>
      </div>
    </>
  )
}
