import { AppHeader } from '@/components/contractor/layout/app-header'
import { ContractorWelcomeCard } from '@/components/contractor/dashboard/contractor-welcome-card'
import { RewardBalanceCard } from '@/components/contractor/dashboard/reward-balance-card'
import { QuickActionsGrid } from '@/components/contractor/dashboard/quick-actions-grid'
import { PerformanceCard } from '@/components/contractor/dashboard/performance-card'
import { RecentActivity } from '@/components/contractor/dashboard/recent-activity'
import { requireContractor } from '@/lib/server/auth'
import { getGifts, getRewardTransactions } from '@/lib/server/contractor-app'

export default async function ContractorHomePage() {
  const session = await requireContractor()
  const [allGifts, transactions] = await Promise.all([
    getGifts().catch(() => []),
    getRewardTransactions(session.contractorId).catch(() => []),
  ])
  // Gifts that can be claimed right now (in stock), for the "X pts to go" carousel.
  const gifts = allGifts
    .filter((g) => g.availability !== 'out-of-stock' && g.points > 0)
    .map(({ id, name, points, image }) => ({ id, name, points, image }))
  const recent = [...transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4)

  return (
    <>
      <AppHeader />
      <main className="flex flex-col">
        <ContractorWelcomeCard />
        <div className="-mt-3 flex flex-col gap-7 rounded-t-[28px] bg-app-bg px-4 pt-5 pb-6">
          <RewardBalanceCard gifts={gifts} />
          <QuickActionsGrid />
          <RecentActivity transactions={recent} />
          <PerformanceCard />
        </div>
      </main>
    </>
  )
}
