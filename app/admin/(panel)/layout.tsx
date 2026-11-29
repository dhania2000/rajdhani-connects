import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { requireAdmin } from '@/lib/server/auth'
import { getAdminAlerts, getAppContent } from '@/lib/server/admin-rewards'
import { AdminShell } from '@/components/admin/shell/admin-shell'
import { adminLogoutAction } from '../actions'

export const metadata: Metadata = {
  title: 'Admin – Rajdhani Connects',
  robots: { index: false, follow: false },
  // "Add shortcut" installs the admin panel as its own app.
  manifest: '/admin-manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Rajdhani Admin', statusBarStyle: 'black-translucent' },
}
export const dynamic = 'force-dynamic'

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin()
  const [alerts, content] = await Promise.all([
    getAdminAlerts().catch(() => ({ sales: 0, redemptions: 0, cartRequests: 0 })),
    getAppContent().catch(() => null),
  ])
  return (
    <AdminShell brand={content?.brandName ?? 'Rajdhani Connects'} logoUrl={content?.logoUrl ?? ''} adminName={admin.name} adminRole={admin.role} alerts={alerts} logoutAction={adminLogoutAction}>
      {children}
    </AdminShell>
  )
}
