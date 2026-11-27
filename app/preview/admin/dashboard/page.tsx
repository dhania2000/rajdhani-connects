import { Activity, ArrowRight, BarChart3, Coins, Gift, IndianRupee, ListChecks, Trophy, UserPlus, Wallet, ArrowDownLeft, Plus } from 'lucide-react'
import Link from 'next/link'
import { claims, contractors, dashboardStats, inr, num } from '@/lib/preview/mock-data'
import { LuxPointsChart } from '@/components/lux/points-chart'
import { ActivityFeed, Leaderboard, Registrations, TransactionFeed } from '@/components/lux/feeds'
import { StoriesStrip, type Story } from '@/components/lux/stories'
import { Card, LuxButton, PageTitle, StatTile } from '@/components/lux/ui'
import { BASE } from '@/lib/preview/nav'

function ViewAll({ href }: { href: string }) {
  return (
    <Link href={href} className="inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-[13px] font-bold text-lux-violet hover:bg-lux-violet-soft">
      View all <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  )
}

export default function PreviewDashboard() {
  const top = [...contractors].sort((a, b) => b.earned - a.earned).slice(0, 4)
  const stories: Story[] = [
    { id: 'new', kind: 'icon', icon: Plus, label: 'Add sale', sub: 'Quick', href: `${BASE}/rewards-engine/sales` },
    ...claims.filter((c) => c.status === 'requested').map((c): Story => ({ id: c.id, kind: 'image', image: c.image, label: c.gift, sub: 'Claim waiting', href: `${BASE}/rewards-engine/redemption-requests` })),
    ...top.map((c): Story => ({ id: `c${c.id}`, kind: 'person', name: c.name, photo: c.photo, label: c.name.split(' ')[0], sub: `${num(c.points)} pts`, href: `${BASE}/contractors/${c.id}` })),
    { id: 'pending', kind: 'icon', icon: UserPlus, label: 'Approvals', sub: '2 new', href: `${BASE}/contractors?status=pending` },
  ]

  return (
    <>
      <PageTitle
        title="Namaste, Super Admin"
        subtitle="Here is how your rewards programme is doing today."
        actions={<LuxButton icon={Coins} href={`${BASE}/contractors/1`}>Assign points</LuxButton>}
      />
      <StoriesStrip title="Quick spotlight" stories={stories} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Available points" value={num(dashboardStats.available)} icon={Wallet} tone="violet" hint="Live with contractors" />
        <StatTile label="Points issued" value={num(dashboardStats.issued)} icon={Coins} tone="gold" hint="All time" />
        <StatTile label="Points redeemed" value={num(dashboardStats.redeemed)} icon={ArrowDownLeft} tone="amber" hint="Gifts claimed" />
        <StatTile label="Approved sales" value={inr(dashboardStats.sales)} icon={IndianRupee} tone="green" hint="Last 30 days" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-5">
        <Card title="Points issued vs redeemed" icon={BarChart3} className="xl:col-span-3">
          <LuxPointsChart />
        </Card>
        <Card title="Recent reward transactions" icon={ListChecks} className="xl:col-span-2" action={<ViewAll href={`${BASE}/rewards-engine/points-tokens`} />}>
          <TransactionFeed limit={5} />
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <Card title="Top contractors" icon={Trophy} action={<ViewAll href={`${BASE}/contractors`} />}>
          <Leaderboard limit={5} />
        </Card>
        <Card title="New registrations" icon={UserPlus} action={<ViewAll href={`${BASE}/contractors?status=pending`} />}>
          <Registrations />
        </Card>
        <Card title="Recent activity" icon={Activity} className="lg:col-span-2 xl:col-span-1">
          <ActivityFeed />
        </Card>
      </div>

      <div className="mt-6 flex items-center gap-4 rounded-3xl bg-lux-amber-soft p-5">
        <Gift className="size-8 shrink-0 text-lux-amber" aria-hidden="true" />
        <p className="flex-1 text-[15px] font-semibold text-lux-ink">
          {dashboardStats.pendingClaims} gift claims are waiting for you.
        </p>
        <LuxButton variant="amber" href={`${BASE}/rewards-engine/redemption-requests`}>Review now</LuxButton>
      </div>
    </>
  )
}
