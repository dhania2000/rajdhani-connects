'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, type ReactNode } from 'react'
import {
  Bell, BookOpen, ChevronDown, Crown, FileBarChart, Gift, HardHat, LayoutDashboard, Megaphone, Menu, MonitorSmartphone,
  Package, Percent, Ruler, Search, Settings, ShoppingCart, Sparkles, Tag, TrendingUp, Trophy, X, Coins, Ticket,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { BASE } from '@/lib/preview/nav'

const rewardsLinks = [
  { slug: 'overview', label: 'Overview', icon: Sparkles },
  { slug: 'reward-rules', label: 'Reward Rules', icon: Ruler },
  { slug: 'sales', label: 'Sales', icon: TrendingUp },
  { slug: 'points-tokens', label: 'Points & Tokens', icon: Coins },
  { slug: 'product-catalogue', label: 'Product Catalogue', icon: Package },
  { slug: 'cart-requests', label: 'Cart Requests', icon: ShoppingCart },
  { slug: 'gift-catalogue', label: 'Gift Catalogue', icon: Gift },
  { slug: 'redemption-requests', label: 'Redemption Requests', icon: Ticket },
  { slug: 'offers-schemes', label: 'Offers & Schemes', icon: Percent },
  { slug: 'app-content', label: 'App Content Control', icon: MonitorSmartphone },
  { slug: 'notifications', label: 'Notifications', icon: Megaphone },
  { slug: 'reports', label: 'Reports & History', icon: FileBarChart },
  { slug: 'configuration', label: 'Configuration', icon: Settings },
]


function NavLink({ href, icon: Icon, label, active, badge, small, onNavigate }: { href: string; icon: typeof Tag; label: string; active: boolean; badge?: number; small?: boolean; onNavigate?: () => void }) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'group flex items-center gap-3 rounded-2xl px-3 font-semibold transition-colors',
        small ? 'min-h-10 text-[14px]' : 'min-h-12 text-[15px]',
        active ? 'bg-lux-ink text-white' : 'text-lux-ink/80 hover:bg-lux-gold-soft hover:text-lux-ink',
      )}
    >
      <span className={cn('flex shrink-0 items-center justify-center rounded-xl', small ? 'size-8' : 'size-9', active ? 'bg-white/10 text-lux-gold-bright' : 'bg-lux-canvas text-lux-gold group-hover:bg-white')}>
        <Icon className={small ? 'size-4' : 'size-[18px]'} aria-hidden="true" />
      </span>
      <span className="flex-1 truncate">{label}</span>
      {badge ? <span className="rounded-full bg-lux-rose px-2 py-0.5 text-[11px] font-bold text-white">{badge}</span> : null}
    </Link>
  )
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const inRewards = pathname.startsWith(`${BASE}/rewards-engine`)
  const [open, setOpen] = useState(true)

  return (
    <nav aria-label="Admin" className="flex h-full flex-col gap-1 overflow-y-auto px-4 pb-4 pt-2">
      <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-[0.14em] text-lux-muted">Main</p>
      <NavLink href={`${BASE}/dashboard`} icon={LayoutDashboard} label="Dashboard" active={pathname === `${BASE}/dashboard`} onNavigate={onNavigate} />

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={cn('flex min-h-12 items-center gap-3 rounded-2xl px-3 text-[15px] font-semibold transition-colors', inRewards ? 'text-lux-ink' : 'text-lux-ink/80 hover:bg-lux-gold-soft')}
      >
        <span className="flex size-9 items-center justify-center rounded-xl bg-lux-gold-soft text-lux-gold">
          <Trophy className="size-[18px]" aria-hidden="true" />
        </span>
        <span className="flex-1 text-left">Rewards Engine</span>
        <ChevronDown className={cn('size-4 text-lux-muted transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>
      {open ? (
        <div className="ml-5 flex flex-col gap-0.5 border-l border-lux-line pl-3">
          {rewardsLinks.map((l) => (
            <NavLink
              key={l.slug}
              href={`${BASE}/rewards-engine/${l.slug}`}
              icon={l.icon}
              label={l.label}
              small
              active={pathname === `${BASE}/rewards-engine/${l.slug}`}
              badge={l.slug === 'redemption-requests' ? 2 : l.slug === 'cart-requests' ? 1 : undefined}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      ) : null}

      <NavLink href={`${BASE}/contractors`} icon={HardHat} label="Contractor" active={pathname.startsWith(`${BASE}/contractors`)} badge={2} onNavigate={onNavigate} />

      <div className="mt-auto pt-6">
        <div className="relative overflow-hidden rounded-3xl bg-lux-ink p-5 text-white">
          <div className="absolute -right-6 -top-6 size-24 rounded-full bg-lux-gold-bright/25 blur-2xl" aria-hidden="true" />
          <Crown className="size-6 text-lux-gold-bright" aria-hidden="true" />
          <p className="mt-3 text-[15px] font-bold">Contractor Rewards Programme</p>
          <p className="mt-1 text-[13px] text-white/70">9 contractors · 63,240 pts live</p>
          <Link href={`${BASE}/rewards-engine/overview`} onClick={onNavigate} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-full bg-lux-gold-bright px-4 text-[13px] font-bold text-lux-ink hover:bg-amber-300">
            <BookOpen className="size-4" aria-hidden="true" />
            Open programme
          </Link>
        </div>
      </div>
    </nav>
  )
}

function Brand() {
  return (
    <Link href={`${BASE}/dashboard`} className="flex items-center gap-2.5">
      <span className="flex size-10 items-center justify-center rounded-2xl bg-lux-ink text-lg font-black text-lux-gold-bright">R</span>
      <span className="leading-tight">
        <span className="block text-[16px] font-extrabold tracking-tight text-lux-ink">Rajdhani</span>
        <span className="block text-[11px] font-bold uppercase tracking-[0.2em] text-lux-gold">Connects</span>
      </span>
    </Link>
  )
}

export function LuxShell({ children }: { children: ReactNode }) {
  const [drawer, setDrawer] = useState(false)

  return (
    <div className="min-h-dvh bg-lux-canvas text-lux-ink">
      <header className="sticky top-0 z-30 border-b border-lux-line bg-lux-canvas/85 backdrop-blur-xl">
        <div className="flex h-[72px] items-center gap-3 px-4 lg:px-6">
          <button type="button" onClick={() => setDrawer(true)} className="flex size-11 items-center justify-center rounded-full border border-lux-line bg-lux-card lg:hidden" aria-label="Open menu">
            <Menu className="size-5" aria-hidden="true" />
          </button>
          <div className="lg:w-[264px]">
            <Brand />
          </div>
          <form role="search" className="hidden flex-1 md:block" onSubmit={(e) => e.preventDefault()}>
            <label htmlFor="global-search" className="sr-only">Search contractors</label>
            <div className="relative max-w-xl">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-lux-muted" aria-hidden="true" />
              <input
                id="global-search"
                type="search"
                placeholder="Search contractor name, phone, or code..."
                className="h-12 w-full rounded-full border border-lux-line bg-lux-card pl-12 pr-4 text-[15px] text-lux-ink placeholder:text-lux-muted focus:border-lux-violet focus:outline-none focus:ring-4 focus:ring-lux-violet/15"
              />
            </div>
          </form>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" className="relative flex size-11 items-center justify-center rounded-full border border-lux-line bg-lux-card hover:bg-lux-gold-soft" aria-label="Notifications, 3 new">
              <Bell className="size-5" aria-hidden="true" />
              <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-lux-rose text-[11px] font-bold text-white">3</span>
            </button>
            <div className="flex items-center gap-2 rounded-full border border-lux-line bg-lux-card py-1 pl-1 pr-3 sm:pr-4">
              <span className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-lux-gold-bright to-lux-gold text-sm font-bold text-white">SA</span>
              <span className="hidden leading-tight sm:block">
                <span className="block text-[14px] font-bold">Super Admin</span>
                <span className="block text-[11px] text-lux-muted">Owner</span>
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        <aside className="sticky top-[72px] hidden h-[calc(100dvh-72px)] w-[288px] shrink-0 border-r border-lux-line lg:block">
          <Sidebar />
        </aside>
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>

      {drawer ? (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" className="absolute inset-0 bg-lux-ink/40" onClick={() => setDrawer(false)} aria-label="Close menu" />
          <div className="absolute inset-y-0 left-0 flex w-[300px] max-w-[85vw] flex-col bg-lux-canvas shadow-2xl">
            <div className="flex h-[72px] items-center justify-between px-4">
              <Brand />
              <button type="button" onClick={() => setDrawer(false)} className="flex size-11 items-center justify-center rounded-full border border-lux-line bg-lux-card" aria-label="Close menu">
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <Sidebar onNavigate={() => setDrawer(false)} />
          </div>
        </div>
      ) : null}
    </div>
  )
}
