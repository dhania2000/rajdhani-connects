import Link from 'next/link'
import {
  Activity, ArrowDownLeft, ArrowRight, BarChart3, ClipboardCheck, Coins, Gift, ListChecks, Plus, Trophy, UserCheck, UserPlus, Users, Wallet,
} from 'lucide-react'
import { requireAdmin } from '@/lib/server/auth'
import { getDashboardMetrics, listRecentTransactions } from '@/lib/server/admin-rewards'
import { rewardHref } from '@/lib/admin-nav'
import { PointsChart } from '@/components/admin/dashboard/points-chart'
import { RecentActivity } from '@/components/admin/dashboard/recent-activity'
import { RecentTransactions } from '@/components/admin/dashboard/recent-transactions'
import { RegistrationList, TopContractors } from '@/components/admin/dashboard/lux-lists'
import { StoriesStrip, type Story } from '@/components/admin/dashboard/stories'
import { EmptyState, fmtNumber, PageHeader, Panel, StatCard } from '@/components/admin/ui'

function ViewAll({ href }: { href: string }) {
  return (
    <Link href={href} className="inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-[13px] font-bold text-lux-violet hover:bg-lux-violet-soft">
      View all <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  )
}

export default async function AdminDashboardPage() {
  const [admin, { counts, monthly, top, recent, registrations }, transactions] = await Promise.all([requireAdmin(), getDashboardMetrics(), listRecentTransactions(6)])
  const issued = Number(counts.points_issued)
  const redeemed = Number(counts.points_redeemed)
  const redemptionRate = issued > 0 ? Math.round((redeemed / issued) * 100) : 0
  const pendingContractors = Number(counts.contractors_pending)
  const pendingSales = Number(counts.activities_pending)
  const openClaims = Number(counts.redemptions_open)
  const firstName = admin.name.split(' ')[0] || admin.name

  const stories: Story[] = [
    { id: 'add-sale', kind: 'icon', icon: Plus, label: 'Add sale', sub: 'Quick', href: rewardHref('activities') },
    { id: 'sales', kind: 'icon', icon: ClipboardCheck, label: 'Sales', sub: `${fmtNumber(pendingSales)} to review`, href: rewardHref('activities', { status: 'submitted' }) },
    { id: 'claims', kind: 'icon', icon: Gift, label: 'Gift claims', sub: `${fmtNumber(openClaims)} open`, href: rewardHref('redemptions') },
    ...top.slice(0, 4).map((c): Story => ({ id: `c${c.id}`, kind: 'person', name: c.name, label: c.name.split(' ')[0] ?? c.name, sub: `${fmtNumber(c.earned)} pts`, href: `/admin/contractors/${c.id}` })),
    { id: 'approvals', kind: 'icon', icon: UserPlus, label: 'Approvals', sub: `${fmtNumber(pendingContractors)} new`, href: '/admin/contractors?status=pending_approval' },
  ]

  return (
    <>
      <PageHeader title={`Namaste, ${firstName}`} description="Here is how your rewards programme is doing today." />

      <StoriesStrip title="Quick spotlight" stories={stories} className="" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total contractors" value={fmtNumber(counts.contractors_total)} icon={Users} tone="navy" hint={`${fmtNumber(pendingContractors)} pending approval`} href="/admin/contractors" />
        <StatCard label="Active contractors" value={fmtNumber(counts.contractors_active)} icon={UserCheck} tone="green" hint="Accounts currently active" href="/admin/contractors?status=active" />
        <StatCard label="Points issued" value={fmtNumber(issued)} icon={Coins} tone="gold" hint="Earned + manual credits" />
        <StatCard label="Points redeemed" value={fmtNumber(redeemed)} icon={ArrowDownLeft} tone="amber" hint={`${redemptionRate}% of issued points`} />
        <StatCard label="Available points" value={fmtNumber(counts.points_available)} icon={Wallet} tone="brand" hint={`${fmtNumber(counts.points_reserved)} reserved for open claims`} />
        <StatCard label="Rewards distributed" value={fmtNumber(counts.rewards_distributed)} icon={Gift} tone="green" hint={`${fmtNumber(openClaims)} claims in progress`} />
      </div>

      {pendingContractors > 0 || pendingSales > 0 || openClaims > 0 ? (
        <div className="flex flex-col gap-4 rounded-3xl bg-lux-amber-soft p-5 sm:flex-row sm:items-center">
          <Gift className="size-8 shrink-0 text-lux-amber" aria-hidden="true" />
          <p className="flex-1 text-[15px] font-semibold text-lux-ink">
            Waiting for you: {fmtNumber(pendingContractors)} contractor approvals, {fmtNumber(pendingSales)} sales to review, {fmtNumber(openClaims)} open gift claims.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/contractors?status=pending_approval" className="inline-flex min-h-11 items-center rounded-full border border-lux-amber/25 bg-lux-card px-5 text-[15px] font-semibold text-lux-ink hover:bg-white">
              Review contractors
            </Link>
            <Link href={rewardHref('redemptions')} className="inline-flex min-h-11 items-center rounded-full bg-lux-amber px-5 text-[15px] font-semibold text-white hover:bg-amber-800">
              Open claims
            </Link>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <Panel title="Points issued vs redeemed" description="Monthly movement over the last 6 months" icon={BarChart3} className="xl:col-span-3">
          {monthly.length === 0 ? <EmptyState icon={BarChart3} title="No reward transactions yet" description="Points appear here once sales are approved." /> : <PointsChart data={monthly} />}
        </Panel>
        <Panel title="Recent reward transactions" icon={ListChecks} className="xl:col-span-2" actions={<ViewAll href={rewardHref('points-tokens')} />}>
          {transactions.length === 0 ? (
            <EmptyState icon={ListChecks} title="No transactions yet" description="Point credits and redemptions will be listed here." />
          ) : (
            <RecentTransactions items={transactions} />
          )}
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <Panel title="Top contractors" icon={Trophy} actions={<ViewAll href="/admin/contractors" />}>
          {top.length === 0 ? <EmptyState icon={Trophy} title="No contractors yet" description="Add your first contractor from Contractor Management." /> : <TopContractors items={top} />}
        </Panel>
        <Panel title="New registrations" icon={UserPlus} actions={<ViewAll href="/admin/contractors" />}>
          {registrations.length === 0 ? <EmptyState icon={UserPlus} title="No contractors yet" description="New registrations will appear here." /> : <RegistrationList items={registrations} />}
        </Panel>
        <Panel title="Recent activity" icon={Activity} className="lg:col-span-2 xl:col-span-1">
          {recent.length === 0 ? <EmptyState icon={Activity} title="No activity yet" /> : <RecentActivity items={recent} />}
        </Panel>
      </div>
    </>
  )
}
