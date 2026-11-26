import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Clock, Phone } from 'lucide-react'
import { requireContractor } from '@/lib/server/auth'
import { getPublicBranding } from '@/lib/server/contractor-app'
import { contractorLogoutAction } from '@/app/contractor/actions'
import { AuthShell } from '@/components/contractor/auth/auth-shell'

export const metadata: Metadata = { title: 'Approval Pending – Rajdhani Connects' }
export const dynamic = 'force-dynamic'

export default async function ContractorPendingPage() {
  const session = await requireContractor({ allowPending: true })
  if (session.isApproved) redirect('/contractor')
  const { storePhone } = await getPublicBranding()

  return (
    <AuthShell title={`Hi, ${session.name}`} description={`Logged in as ${session.username}`}>
      <div role="status" className="flex flex-col items-center gap-3 rounded-xl bg-amber-50 p-5 text-center ring-1 ring-amber-600/20">
        <span className="flex size-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <Clock className="size-6" aria-hidden="true" />
        </span>
        <p className="text-base font-semibold text-amber-900">Admin Not Approved</p>
        <p className="text-sm text-amber-800">
          Your account is waiting for admin approval. Please contact the admin. Once approved, your rewards and data will appear here.
        </p>
      </div>
      {storePhone ? (
        <a
          href={`tel:+${storePhone.replace(/\D/g, '')}`}
          className="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand text-[15px] font-semibold text-white transition-opacity hover:opacity-90"
        >
          <Phone className="size-4" aria-hidden="true" />
          Contact admin
        </a>
      ) : null}
      <form action={contractorLogoutAction}>
        <button
          type="submit"
          className="h-11 w-full rounded-lg border border-border text-[15px] font-semibold text-ink transition-colors hover:bg-muted"
        >
          Log out
        </button>
      </form>
    </AuthShell>
  )
}
