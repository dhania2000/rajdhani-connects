'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Gift, House, Images, Phone, User, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

const STORE_PHONE = '+916378743129'

type Tab = { href: string; label: string; icon: LucideIcon; match?: (p: string) => boolean; external?: boolean; ariaLabel?: string }

const tabs: Tab[] = [
  { href: '/contractor', label: 'Home', icon: House, match: (p) => !/^\/contractor\/(sales|rewards|gallery|profile)/.test(p) },
  { href: `tel:${STORE_PHONE}`, label: 'Call', icon: Phone, external: true, ariaLabel: 'Call store at +91 63787 43129' },
  { href: '/contractor/rewards', label: 'Rewards', icon: Gift, match: (p) => p.startsWith('/contractor/rewards') },
  { href: '/contractor/gallery', label: 'Gallery', icon: Images, match: (p) => p.startsWith('/contractor/gallery') },
  { href: '/contractor/profile', label: 'Profile', icon: User, match: (p) => p.startsWith('/contractor/profile') },
]

const itemClass =
  'flex h-full flex-col items-center justify-center gap-1 text-[12px] font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand'

export function BottomNavigation() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[420px] border-t border-border bg-white pb-safe"
    >
      <ul className="grid h-16 grid-cols-5">
        {tabs.map(({ href, label, icon: Icon, match, external, ariaLabel }) => {
          const active = match ? match(pathname) : false
          const content = (
            <>
              <Icon
                className="size-[22px]"
                strokeWidth={2}
                fill={active ? 'currentColor' : 'none'}
                fillOpacity={active ? 0.9 : 0}
              />
              <span className={cn(active && 'font-semibold')}>{label}</span>
            </>
          )
          return (
            <li key={href}>
              {external ? (
                <a href={href} aria-label={ariaLabel} className={cn(itemClass, 'text-[#7a8199] hover:text-ink')}>
                  {content}
                </a>
              ) : (
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(itemClass, active ? 'text-brand' : 'text-[#7a8199] hover:text-ink')}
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
