import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { LuxShell } from '@/components/lux/shell'

export const metadata: Metadata = {
  title: 'Admin Console Preview – Rajdhani Connects',
  description: 'Design preview of the redesigned Rajdhani Connects admin console with sample data.',
  robots: { index: false, follow: false },
}

export default function PreviewAdminLayout({ children }: { children: ReactNode }) {
  return <LuxShell>{children}</LuxShell>
}
