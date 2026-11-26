import Link from 'next/link'
import { Activity, ArrowRight, ArrowRightLeft, BarChart3, Coins, Gift, Trophy, UserCheck, UserPlus, Users, Wallet } from 'lucide-react'
import { getDashboardMetrics, listRecentTransactions } from '@/lib/server/admin-rewards'
import { PointsChart } from '@/components/admin/dashboard/points-chart'
import { RecentActivity } from '@/components/admin/dashboard/recent-activity'
import { RecentTransactions } from '@/components/admin/dashboard/recent-transactions'
import { DataTable, EmptyState, fmtCurrency, fmtDate, fmtNumber, InitialsAvatar, PageHeader, Panel, StatCard, StatusBadge, Td } from '@/components/admin/ui'

function ViewAll({ href }: { href: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 text-[13px] font-medium text-brand hover:text-brand-strong">
      View all
      <ArrowRight className="size-3.5" aria-hidden="true" />
    </Link>
  )
}

export default async function AdminDashboardPage() {
  const [{ counts, monthly, top, recent, registrations }, transactions] = await Promise.all([getDashboardMetrics(), listRecentTransactions(6)])
  const issued = Number(counts.points_issued)
  const redeemed = Number(counts.points_redeemed)
  const redemptionRate = issued > 0 ? Math.round((redeemed / issued) * 100) : 0

  return (
    <>
      <PageHeader eyebrow="Executive overview" title="Dashboard" description="Contractors, reward issuance and outstanding points liability at a glance." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total contractors" value={fmtNumber(counts.contractors_total)} icon={Users} tone="navy" hint={`${fmtNumber(counts.contractors_pending)} pending approval`} href="/admin/contractors" />
        <StatCard label="Active contractors" value={fmtNumber(counts.contractors_active)} icon={UserCheck} tone="green" hint="Accounts currently active" href="/admin/contractors?status=active" />
        <StatCard label="Total points issued" value={fmtNumber(issued)} icon={Coins} tone="brand" hint="Earned + manual credits" />
        <StatCard label="Total points redeemed" value={fmtNumber(redeemed)} icon={ArrowRightLeft} tone="gold" hint={`${redemptionRate}% of issued points`} />
        <StatCard label="Outstanding points liability" value={fmtNumber(counts.points_available)} icon={Wallet} tone="amber" hint={`${fmtNumber(counts.points_reserved)} reserved for open claims`} />
        <StatCard label="Total rewards distributed" value={fmtNumber(counts.rewards_distributed)} icon={Gift} tone="green" hint={`${fmtNumber(counts.redemptions_open)} claims in progress`} />
      </div>

      {(Number(counts.contractors_pending) > 0 || Number(counts.activities_pending) > 0 || Number(counts.redemptions_open) > 0) && (
        <div className="flex flex-col gap-3 rounded-2xl border border-gold/30 bg-gold-soft/50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-navy">
            <span className="font-semibold">Needs attention:</span> {fmtNumber(counts.contractors_pending)} contractor approvals, {fmtNumber(counts.activities_pending)} sales to review,{' '}
            {fmtNumber(counts.redemptions_open)} open gift claims.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/contractors?status=pending_approval" className="rounded-lg border border-gold/40 bg-card px-3 py-1.5 text-[13px] font-medium text-navy hover:bg-white">
              Review contractors
            </Link>
            <Link href="/admin/rewards-engine/redemptions" className="rounded-lg bg-navy px-3 py-1.5 text-[13px] font-medium text-white hover:bg-navy/90">
              Open claims
            </Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <Panel title="Points issued vs redeemed" description="Monthly movement over the last 6 months" icon={BarChart3} className="xl:col-span-3">
          {monthly.length === 0 ? (
            <EmptyState icon={BarChart3} title="No reward transactions yet" description="Points appear here once sales are approved." />
          ) : (
            <PointsChart data={monthly} />
          )}
        </Panel>

        <Panel title="Recent reward transactions" description="Latest ledger entries" icon={ArrowRightLeft} className="xl:col-span-2">
          {transactions.length === 0 ? (
            <EmptyState icon={ArrowRightLeft} title="No transactions yet" description="Point credits and redemptions will be listed here." />
          ) : (
            <RecentTransactions items={transactions} />
          )}
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <Panel title="Recent contractor registrations" icon={UserPlus} className="xl:col-span-3" actions={<ViewAll href="/admin/contractors" />}>
          {registrations.length === 0 ? (
            <EmptyState icon={UserPlus} title="No contractors yet" description="New registrations will appear here." />
          ) : (
            <DataTable head={['Contractor', 'Mobile', 'Status', 'Verification', 'Registered']} minWidth={620}>
              {registrations.map((c) => (
                <tr key={c.id}>
                  <Td>
                    <Link href={`/admin/contractors/${c.id}`} className="flex items-center gap-3">
                      <InitialsAvatar name={c.name} className="size-8 text-xs" />
                      <span className="min-w-0">
                        <span className="block truncate font-medium hover:text-brand">{c.name}</span>
                        <span className="block font-mono text-[11px] text-ink-muted">{c.contractor_code}</span>
                      </span>
                    </Link>
                  </Td>
                  <Td className="tabular-nums text-ink-muted">{c.mobile}</Td>
                  <Td>
                    <StatusBadge status={c.account_status} />
                  </Td>
                  <Td>
                    <StatusBadge status={c.verification_status} />
                  </Td>
                  <Td className="whitespace-nowrap text-ink-muted">{fmtDate(c.created_at)}</Td>
                </tr>
              ))}
            </DataTable>
          )}
        </Panel>

        <Panel title="Recent activity" description="Audit trail across the programme" icon={Activity} className="xl:col-span-2">
          {recent.length === 0 ? <EmptyState icon={Activity} title="No activity yet" /> : <RecentActivity items={recent} />}
        </Panel>
      </div>

      <Panel title="Top contractors" description="Ranked by points earned" icon={Trophy} actions={<ViewAll href="/admin/contractors" />}>
        {top.length === 0 ? (
          <EmptyState icon={Trophy} title="No contractors yet" description="Add your first contractor from Contractor Management." />
        ) : (
          <DataTable head={['Rank', 'Contractor', 'Code', 'Points earned', 'Approved sales']}>
            {top.map((c, i) => (
              <tr key={c.id}>
                <Td className="w-16">
                  <span className={i === 0 ? 'inline-flex size-7 items-center justify-center rounded-full bg-gold-soft text-xs font-semibold text-gold-strong' : 'inline-flex size-7 items-center justify-center rounded-full bg-app-bg text-xs font-semibold text-ink-muted'}>
                    {i + 1}
                  </span>
                </Td>
                <Td>
                  <Link href={`/admin/contractors/${c.id}`} className="font-medium hover:text-brand">
                    {c.name}
                  </Link>
                </Td>
                <Td className="font-mono text-xs text-ink-muted">{c.contractor_code}</Td>
                <Td className="font-medium tabular-nums">{fmtNumber(c.earned)}</Td>
                <Td className="tabular-nums">{fmtCurrency(c.sales)}</Td>
              </tr>
            ))}
          </DataTable>
        )}
      </Panel>
    </>
  )
}
