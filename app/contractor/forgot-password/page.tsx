import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { contractorHomePath, getContractorSession } from '@/lib/server/auth'
import { getPublicBranding } from '@/lib/server/contractor-app'
import { AuthShell } from '@/components/contractor/auth/auth-shell'
import { ForgotPasswordForm } from '@/components/contractor/auth/forgot-password-form'

export const metadata: Metadata = { title: 'Forgot password – Rajdhani Connects' }
export const dynamic = 'force-dynamic'

export default async function ContractorForgotPasswordPage() {
  const session = await getContractorSession()
  if (session) redirect(contractorHomePath(session))
  const { storePhone } = await getPublicBranding()

  return (
    <AuthShell
      title="Forgot password"
      description="Send a reset request to the admin. Your password will be reset to your registered mobile number."
    >
      <ForgotPasswordForm storePhone={storePhone} />
    </AuthShell>
  )
}
