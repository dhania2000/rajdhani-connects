'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Coins, Gift, House, Images, Phone, User, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

const STORE_PHONE = '+916378743129'

type Tab = { href: string; label: string; icon: LucideIcon; match?: (p: string) => boolean; external?: boolean; ariaLabel?: string }

const tabs: Tab[] = [
  { href: '/contractor', label: 'Home', icon: House, match: (p) => !/^\/contractor\/(sales|points|rewards|gallery|profile)/.test(p) },
  { href: `tel:${STORE_PHONE}`, label: 'Call', icon: Phone, external: true, ariaLabel: 'Call store at +91 63787 43129' },
  { href: '/contractor/points', label: 'Points', icon: Coins, match: (p) => p.startsWith('/contractor/points') },
  { href: '/contractor/rewards', label: 'Rewards', icon: Gift, match: (p) => p.startsWith('/contractor/rewards') },
  { href: '/contractor/gallery', label: 'Gallery', icon: Images, match: (p) => p.startsWith('/contractor/gallery') },
  { href: '/contractor/profile', label: 'Profile', icon: User, match: (p) => p.startsWith('/contractor/profile') },
]

const itemClass =
  'group flex h-full min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-brand rounded-xl'

export function BottomNavigation() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[480px] border-t border-border bg-white/95 pb-safe backdrop-blur-md"
    >
      <ul className="grid h-[4.75rem] grid-cols-6 px-1">
        {tabs.map(({ href, label, icon: Icon, match, external, ariaLabel }) => {
          const active = match ? match(pathname) : false
          const isCall = external
          const content = (
            <>
              <span
                className={cn(
                  'flex h-8 w-12 items-center justify-center rounded-full transition-all duration-200',
                  active && 'bg-lavender',
                  isCall && 'bg-success/10 text-success',
                )}
              >
                <Icon className="size-[22px]" strokeWidth={active ? 2.2 : 1.8} />
              </span>
              <span className={cn(active ? 'font-semibold text-brand' : isCall ? 'font-semibold text-success' : '')}>{label}</span>
            </>
          )
          return (
            <li key={href} className="flex items-center">
              {external ? (
                <a href={href} aria-label={ariaLabel} className={cn(itemClass, 'press w-full text-ink-muted')}>
                  {content}
                </a>
              ) : (
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(itemClass, 'press w-full', active ? 'text-brand' : 'text-ink-muted hover:text-ink')}
                >
                  {content}
                </Link>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
