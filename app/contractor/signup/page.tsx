import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { contractorHomePath, getContractorSession } from '@/lib/server/auth'
import { AuthShell } from '@/components/contractor/auth/auth-shell'
import { SignupForm } from '@/components/contractor/auth/signup-form'

export const metadata: Metadata = { title: 'Sign Up – Rajdhani Connects' }
export const dynamic = 'force-dynamic'

export default async function ContractorSignupPage() {
  const session = await getContractorSession()
  if (session) redirect(contractorHomePath(session))

  return (
    <AuthShell title="Contractor Sign Up" description="Create your account. The store admin will approve it before you can see your rewards.">
      <SignupForm />
    </AuthShell>
  )
}
