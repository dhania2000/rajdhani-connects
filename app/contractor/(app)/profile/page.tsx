import type { Metadata } from 'next'
import { PageHeader } from '@/components/contractor/layout/page-header'
import { ProfileView } from '@/components/contractor/profile/profile-view'
import { ReferralCard } from '@/components/contractor/profile/referral-card'
import { requireContractor } from '@/lib/server/auth'
import { getContractorReferrals } from '@/lib/server/referrals'

export const metadata: Metadata = { title: 'Profile – Rajdhani Connects' }

export default async function ProfilePage() {
  const session = await requireContractor()
  const referral = await getContractorReferrals(session.contractorId).catch(() => null)

  return (
    <>
      <PageHeader title="My Profile" />
      <ProfileView referralSlot={referral ? <ReferralCard data={referral} /> : null} />
    </>
  )
}
