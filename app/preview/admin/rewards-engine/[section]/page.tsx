import { notFound } from 'next/navigation'
import {
  ArrowDownLeft, CalendarClock, ClipboardCheck, Coins, Gift, Hourglass, ListChecks, Percent, Plus, Ruler, Sparkles, Ticket, Trophy, Wallet, PenLine, Construction,
} from 'lucide-react'
import { num, overviewStats as s } from '@/lib/preview/mock-data'
import { ClaimCards, Leaderboard, TransactionFeed } from '@/components/lux/feeds'
import { BASE, rewardsLabel } from '@/lib/preview/nav'
import { Card, EmptyState, LuxButton, PageTitle, StatTile } from '@/components/lux/ui'

function Overview() {
  return (
    <>
      <PageTitle title="Rewards Engine" subtitle="Everything about points, gifts and offers in one place." />

      <section aria-label="Quick actions" className="mb-6 rounded-3xl bg-lux-ink p-4 sm:p-5">
        <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.14em] text-lux-gold-bright">Quick actions</p>
        <div className="flex flex-wrap gap-2">
          <LuxButton icon={Plus} href={`${BASE}/rewards-engine/reward-rules`}>Create reward rule</LuxButton>
          <LuxButton variant="outline" icon={PenLine} href={`${BASE}/rewards-engine/sales`}>Record activity</LuxButton>
          <LuxButton variant="outline" icon={Coins} href={`${BASE}/contractors/1`}>Assign points / tokens</LuxButton>
          <LuxButton variant="outline" icon={Gift} href={`${BASE}/rewards-engine/gift-catalogue`}>Add gift</LuxButton>
          <LuxButton variant="outline" icon={ClipboardCheck} href={`${BASE}/rewards-engine/redemption-requests`}>Review claims</LuxButton>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatTile label="Active reward rules" value={num(s.rules)} icon={Ruler} tone="violet" />
        <StatTile label="Total points issued" value={num(s.pointsIssued)} icon={Coins} tone="gold" />
        <StatTile label="Total tokens issued" value={num(s.tokensIssued)} icon={Ticket} tone="violet" />
        <StatTile label="Available balances" value={num(s.available)} icon={Wallet} tone="green" />
        <StatTile label="Pending reward entries" value={num(s.pendingEntries)} icon={Hourglass} tone="amber" />
        <StatTile label="Points redeemed" value={num(s.redeemed)} icon={ArrowDownLeft} tone="amber" />
        <StatTile label="Pending claims" value={num(s.pendingClaims)} icon={ClipboardCheck} tone="rose" />
        <StatTile label="Active gifts" value={num(s.activeGifts)} icon={Gift} tone="gold" />
        <StatTile label="Active offers" value={num(s.activeOffers)} icon={Percent} tone="green" />
        <StatTile label="Expiring in 14 days" value={num(s.expiring)} icon={CalendarClock} tone="rose" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <Card title="Recent transactions" icon={ListChecks}>
          <TransactionFeed limit={5} />
        </Card>
        <Card title="Pending claims" icon={Gift}>
          <ClaimCards />
        </Card>
        <Card title="Top earning contractors" icon={Trophy} className="lg:col-span-2 xl:col-span-1">
          <Leaderboard limit={5} showSales={false} />
        </Card>
      </div>
    </>
  )
}

export default async function RewardsSection({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params
  if (section === 'overview') return <Overview />
  const meta = rewardsLabel(section)
  if (!meta) notFound()
  return (
    <>
      <PageTitle title={meta.label} subtitle="Part of the Rewards Engine." actions={<LuxButton variant="outline" icon={Sparkles} href={`${BASE}/rewards-engine/overview`}>Back to overview</LuxButton>} />
      <Card>
        <EmptyState icon={Construction} title="This screen is in the next design pass" text="Dashboard, Rewards Overview, Contractors and Contractor Profile are ready to preview." />
      </Card>
    </>
  )
}
