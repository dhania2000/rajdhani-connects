import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Inter, Noto_Sans_Devanagari } from 'next/font/google'
import { getLogoUrl, logoVersion } from '@/lib/server/branding'
import { AppUpdateChecker } from '@/components/app-update-checker'
import { TranslatorLoader } from '@/components/shared/translator-loader'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const devanagari = Noto_Sans_Devanagari({ subsets: ['devanagari'], variable: '--font-devanagari', weight: ['400', '500', '600', '700'] })

const baseMetadata: Metadata = {
  title: 'Rajdhani Connects – Contractor Rewards',
  description:
    'Contractor rewards app for Rajdhani Connects partners: track referred sales, earn rewards, redeem gifts and view offers.',
  applicationName: 'Rajdhani Contractor Rewards',
  // Home-screen behaviour on iPhone (Share > Add to Home Screen).
  appleWebApp: { capable: true, title: 'Rajdhani Connects', statusBarStyle: 'black-translucent' },
  // Contractor app; admin pages point to /admin-manifest.webmanifest instead.
  manifest: '/manifest.webmanifest',
}

/** Favicon and iPhone home-screen icon follow the logo uploaded in App Content Control. */
export async function generateMetadata(): Promise<Metadata> {
  const v = logoVersion(await getLogoUrl())
  return {
    ...baseMetadata,
    icons: {
      icon: [{ url: `/brand-icon/favicon?v=${v}`, type: 'image/png', sizes: '64x64' }],
      apple: [{ url: `/brand-icon/apple?v=${v}`, type: 'image/png', sizes: '180x180' }],
    },
  }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  colorScheme: 'light',
  themeColor: '#182343',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${devanagari.variable} bg-app-bg`}>
      <body className="antialiased">
        {children}
        <AppUpdateChecker />
        <TranslatorLoader />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
