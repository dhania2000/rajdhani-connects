'use client'

import Link from 'next/link'
import { Bell } from 'lucide-react'
import { useContractor } from '@/components/contractor/contractor-store'
import { BrandLogo } from './brand-logo'

export function AppHeader() {
  const { unreadCount, content } = useContractor()

  return (
    <header className="sticky top-0 z-30 bg-navy pt-[env(safe-area-inset-top)]">
      <div className="flex h-16 items-center justify-between gap-3 px-4">
        <div className="flex min-w-0 items-center gap-3">
          <BrandLogo className="size-10 rounded-xl" src={content.logoUrl} />
          <div className="min-w-0">
            <p className="truncate text-[17px] leading-tight font-bold tracking-tight text-white">{content.brandName}</p>
            <p className="text-[11px] font-medium tracking-[0.14em] text-gold uppercase">Partner Rewards</p>
          </div>
        </div>
        <Link
          href="/contractor/notifications"
          className="press relative flex size-12 items-center justify-center rounded-full bg-white/8 text-white ring-1 ring-white/10 transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        >
          <Bell className="size-[22px]" strokeWidth={1.9} />
          {unreadCount > 0 && (
            <span
              className="absolute -top-0.5 -right-0.5 flex min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[11px] leading-5 font-bold text-navy ring-2 ring-navy"
              aria-hidden="true"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  )
}
