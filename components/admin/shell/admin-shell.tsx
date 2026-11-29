'use client'

import { useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Bell, BookOpen, ChevronDown, ClipboardList, Crown, Gift, HardHat, LayoutDashboard, LogOut, Menu, PackageCheck, PanelLeftClose, PanelLeftOpen, Search,
  ShoppingCart, Smartphone, Trophy, UserCog, UserRound,
} from 'lucide-react'
import { Toaster } from '@/components/ui/sonner'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { REWARD_SECTIONS, REWARDS_BASE, rewardHref } from '@/lib/admin-nav'
import { cn } from '@/lib/utils'
import { useIosStatusBarFix } from '@/components/shared/ios-status-bar-fix'
import { BrandLogo } from '@/components/contractor/layout/brand-logo'
import { InstallPromptCard, SHOW_INSTALL_EVENT } from '@/components/contractor/layout/install-prompt'

const COLLAPSE_KEY = 'rts-admin-sidebar-collapsed'

type Alerts = { sales: number; redemptions: number; cartRequests: number }

const isUnder = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`)

function NavLink({
  href, icon: Icon, label, active, badge, small, collapsed, onNavigate,
}: { href: string; icon: typeof Gift; label: string; active: boolean; badge?: number; small?: boolean; collapsed?: boolean; onNavigate?: () => void }) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      title={collapsed ? label : undefined}
      className={cn(
        'group relative flex items-center gap-3 rounded-2xl px-3 font-semibold transition-colors',
        small ? 'min-h-10 text-[14px]' : 'min-h-12 text-[15px]',
        collapsed && 'justify-center px-0',
        active ? 'bg-lux-ink text-white' : 'text-lux-ink/80 hover:bg-lux-gold-soft hover:text-lux-ink',
      )}
    >
      <span className={cn('flex shrink-0 items-center justify-center rounded-xl', small ? 'size-8' : 'size-9', active ? 'bg-white/10 text-lux-gold-bright' : 'bg-lux-canvas text-lux-gold group-hover:bg-white')}>
        <Icon className={small ? 'size-4' : 'size-[18px]'} aria-hidden="true" />
      </span>
      <span className={cn('flex-1 truncate', collapsed && 'sr-only')}>{label}</span>
      {badge ? (
        <span className={cn('rounded-full bg-lux-rose px-2 py-0.5 text-[11px] font-bold tabular-nums text-white', collapsed && 'absolute -right-1 -top-1 px-1.5')}>
          {badge}
          <span className="sr-only"> waiting</span>
        </span>
      ) : null}
    </Link>
  )
}

function RewardsGroup({ alerts, collapsed, onExpandSidebar, onNavigate }: { alerts: Alerts; collapsed?: boolean; onExpandSidebar?: () => void; onNavigate?: () => void }) {
  const pathname = usePathname()
  const inRewards = isUnder(pathname, REWARDS_BASE)
  const [open, setOpen] = useState(false)

  const badgeFor = (slug: string) =>
    slug === 'activities' ? alerts.sales : slug === 'redemptions' ? alerts.redemptions : slug === 'cart-requests' ? alerts.cartRequests : undefined
  const total = alerts.sales + alerts.redemptions + alerts.cartRequests

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          if (collapsed) {
            onExpandSidebar?.()
            setOpen(true)
          } else setOpen((v) => !v)
        }}
        aria-expanded={collapsed ? false : open}
        aria-controls="rewards-engine-submenu"
        title={collapsed ? 'Rewards Engine' : undefined}
        className={cn(
          'relative flex min-h-12 w-full items-center gap-3 rounded-2xl px-3 text-left text-[15px] font-semibold transition-colors',
          collapsed && 'justify-center px-0',
          inRewards ? 'text-lux-ink' : 'text-lux-ink/80 hover:bg-lux-gold-soft',
        )}
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-lux-gold-soft text-lux-gold">
          <Trophy className="size-[18px]" aria-hidden="true" />
        </span>
        <span className={cn('flex-1', collapsed && 'sr-only')}>Rewards Engine</span>
        {collapsed ? (
          total > 0 ? <span className="absolute -right-1 -top-1 rounded-full bg-lux-rose px-1.5 py-0.5 text-[11px] font-bold text-white">{total}</span> : null
        ) : (
          <ChevronDown className={cn('size-4 text-lux-muted transition-transform', open && 'rotate-180')} aria-hidden="true" />
        )}
      </button>
      <div className={cn('grid transition-[grid-template-rows] duration-200 ease-out', open && !collapsed ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
        <div className="overflow-hidden">
          <div id="rewards-engine-submenu" className="ml-5 mt-0.5 flex flex-col gap-0.5 border-l border-lux-line pl-3">
            {REWARD_SECTIONS.map((s) => {
              const href = rewardHref(s.slug)
              return (
                <NavLink
                  key={s.slug}
                  href={href}
                  icon={s.icon}
                  label={s.label}
                  small
                  active={isUnder(pathname, href)}
                  badge={badgeFor(s.slug) || undefined}
                  onNavigate={onNavigate}
                />
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

function Sidebar({ alerts, collapsed, onExpand, onNavigate }: { alerts: Alerts; collapsed?: boolean; onExpand?: () => void; onNavigate?: () => void }) {
  const pathname = usePathname()
  return (
    <nav aria-label="Admin modules" className={cn('flex h-full flex-col gap-1 overflow-y-auto pb-4 pt-2 [scrollbar-width:thin]', collapsed ? 'px-3' : 'px-4')}>
      <p className={cn('px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-[0.14em] text-lux-muted', collapsed && 'sr-only')}>Main</p>
      <NavLink href="/admin/dashboard" icon={LayoutDashboard} label="Dashboard" active={isUnder(pathname, '/admin/dashboard')} collapsed={collapsed} onNavigate={onNavigate} />
      <RewardsGroup alerts={alerts} collapsed={collapsed} onExpandSidebar={onExpand} onNavigate={onNavigate} />
      <NavLink href="/admin/contractors" icon={HardHat} label="Contractor" active={isUnder(pathname, '/admin/contractors')} collapsed={collapsed} onNavigate={onNavigate} />

      {collapsed ? null : (
        <div className="mt-auto pt-6">
          <div className="relative overflow-hidden rounded-3xl bg-lux-ink p-5 text-white">
            <div className="absolute -right-6 -top-6 size-24 rounded-full bg-lux-gold-bright/25 blur-2xl" aria-hidden="true" />
            <Crown className="size-6 text-lux-gold-bright" aria-hidden="true" />
            <p className="mt-3 text-[15px] font-bold">Contractor Rewards Programme</p>
            <p className="mt-1 text-[13px] text-white/70">Rewards, contractors and claims in one place.</p>
            <Link
              href={rewardHref('overview')}
              onClick={onNavigate}
              className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-full bg-lux-gold-bright px-4 text-[13px] font-bold text-lux-ink hover:bg-amber-300"
            >
              <BookOpen className="size-4" aria-hidden="true" />
              Open programme
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}

function Brand({ brand, logoUrl }: { brand: string; logoUrl?: string }) {
  const [first, ...rest] = brand.split(' ')
  return (
    <Link href="/admin/contractors" className="flex min-w-0 items-center gap-2.5">
      {logoUrl ? (
        <BrandLogo className="size-10 shrink-0" src={logoUrl} />
      ) : (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-lux-ink text-lg font-black text-lux-gold-bright" aria-hidden="true">
          {first?.[0]?.toUpperCase() ?? 'R'}
        </span>
      )}
      <span className="min-w-0 leading-tight">
        <span className="block truncate text-[16px] font-extrabold tracking-tight text-lux-ink">{first}</span>
        <span className="block truncate text-[11px] font-bold uppercase tracking-[0.2em] text-lux-gold">{rest.join(' ') || 'Admin'}</span>
      </span>
    </Link>
  )
}

export function AdminShell({
  brand,
  logoUrl,
  adminName,
  adminRole,
  alerts = { sales: 0, redemptions: 0, cartRequests: 0 },
  logoutAction,
  children,
}: {
  brand: string
  /** Logo uploaded in App Content Control ('' = built-in). */
  logoUrl?: string
  adminName: string
  adminRole: string
  alerts?: Alerts
  logoutAction: () => Promise<void>
  children: ReactNode
}) {
  useIosStatusBarFix()
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    setCollapsed(window.localStorage.getItem(COLLAPSE_KEY) === '1')
  }, [])

  const updateCollapsed = (value: boolean) => {
    setCollapsed(value)
    window.localStorage.setItem(COLLAPSE_KEY, value ? '1' : '0')
  }
  const alertCount = alerts.sales + alerts.redemptions + alerts.cartRequests
  const alertItems = [
    { label: 'Sales to approve', count: alerts.sales, href: rewardHref('activities', { status: 'submitted' }), icon: ClipboardList },
    { label: 'Gift redemption requests', count: alerts.redemptions, href: rewardHref('redemptions', { status: 'new' }), icon: PackageCheck },
    { label: 'New cart requests', count: alerts.cartRequests, href: rewardHref('cart-requests'), icon: ShoppingCart },
  ]
  const initials = adminName
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
  const roleLabel = adminRole.replace(/_/g, ' ')

  return (
    <div className="admin-lux min-h-dvh bg-lux-canvas text-lux-ink">
      {/* On the iPhone home-screen app the page runs under the status bar, so the header leaves that space free (--sa-top, see globals.css). */}
      <header
        className="sticky top-0 z-30 border-b border-lux-line bg-lux-canvas/85 pt-[var(--sa-top)] backdrop-blur-xl"
        style={{ boxShadow: 'inset 0 env(safe-area-inset-top) 0 0 #18181b' }}
      >
        <div className="flex h-[72px] items-center gap-2 px-3 sm:gap-3 sm:px-4 lg:px-6">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-lux-line bg-lux-card lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
          <div className={cn('flex min-w-0 items-center gap-2 transition-[width] duration-200', collapsed ? 'lg:w-[180px]' : 'lg:w-[264px]')}>
            <button
              type="button"
              onClick={() => updateCollapsed(!collapsed)}
              className="hidden size-10 shrink-0 items-center justify-center rounded-full text-lux-muted hover:bg-lux-gold-soft hover:text-lux-ink lg:flex"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-pressed={collapsed}
            >
              {collapsed ? <PanelLeftOpen className="size-[18px]" aria-hidden="true" /> : <PanelLeftClose className="size-[18px]" aria-hidden="true" />}
            </button>
            <Brand brand={brand} logoUrl={logoUrl} />
          </div>

          <form action="/admin/contractors" role="search" className="hidden flex-1 md:block">
            <label htmlFor="admin-search" className="sr-only">Search contractors</label>
            <div className="relative max-w-xl">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-lux-muted" aria-hidden="true" />
              <input
                id="admin-search"
                name="q"
                type="search"
                placeholder="Search contractor name, phone, or code..."
                className="h-12 w-full rounded-full border border-lux-line bg-lux-card pl-12 pr-4 text-[15px] text-lux-ink placeholder:text-lux-muted focus:border-lux-violet focus:outline-none focus:ring-4 focus:ring-lux-violet/15"
              />
            </div>
          </form>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            <Link
              href="/admin/contractors"
              className="flex size-11 items-center justify-center rounded-full border border-lux-line bg-lux-card md:hidden"
              aria-label="Search contractors"
            >
              <Search className="size-5" aria-hidden="true" />
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger
                className="relative flex size-11 items-center justify-center rounded-full border border-lux-line bg-lux-card outline-none hover:bg-lux-gold-soft focus-visible:ring-2 focus-visible:ring-lux-violet"
                aria-label={alertCount > 0 ? `Notifications, ${alertCount} awaiting review` : 'Notifications, nothing awaiting review'}
              >
                <Bell className="size-5" aria-hidden="true" />
                {alertCount > 0 ? (
                  <span className="absolute -right-0.5 -top-0.5 flex min-w-5 items-center justify-center rounded-full bg-lux-rose px-1 text-[11px] font-bold tabular-nums text-white" aria-hidden="true">
                    {alertCount > 99 ? '99+' : alertCount}
                  </span>
                ) : null}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-72 rounded-2xl">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="py-2 text-sm font-bold text-lux-ink">Awaiting review</DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                {alertItems.map((item) => (
                  <DropdownMenuItem key={item.label} render={<Link href={item.href} />} className="min-h-10 justify-between gap-3">
                    <span className="flex items-center gap-2">
                      <item.icon className="size-4" aria-hidden="true" />
                      {item.label}
                    </span>
                    <span className={cn('min-w-6 rounded-full px-2 py-0.5 text-center text-xs font-bold tabular-nums', item.count > 0 ? 'bg-lux-rose-soft text-lux-rose' : 'bg-lux-canvas text-lux-muted')}>
                      {item.count}
                    </span>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link href={rewardHref('notifications')} />}>
                  <Bell className="size-4" aria-hidden="true" />
                  Contractor notifications
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2 rounded-full border border-lux-line bg-lux-card py-1 pl-1 pr-1 outline-none hover:bg-lux-gold-soft focus-visible:ring-2 focus-visible:ring-lux-violet sm:pr-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-lux-gold-bright to-lux-gold text-sm font-bold text-white" aria-hidden="true">
                  {initials}
                </span>
                <span className="hidden text-left leading-tight sm:block">
                  <span className="block max-w-32 truncate text-[14px] font-bold">{adminName}</span>
                  <span className="block text-[11px] capitalize text-lux-muted">{roleLabel}</span>
                </span>
                <ChevronDown className="hidden size-4 text-lux-muted sm:block" aria-hidden="true" />
                <span className="sr-only">Open profile menu</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-2xl">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="flex flex-col gap-0.5 py-2">
                    <span className="text-sm font-bold text-lux-ink">{adminName}</span>
                    <span className="text-xs capitalize text-lux-muted">{roleLabel}</span>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link href="/admin/profile" />}>
                  <UserRound className="size-4" aria-hidden="true" />
                  My profile
                </DropdownMenuItem>
                {adminRole === 'super_admin' ? (
                  <DropdownMenuItem render={<Link href="/admin/admins" />}>
                    <UserCog className="size-4" aria-hidden="true" />
                    Admin management
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem render={<Link href="/admin/dashboard" />}>
                  <LayoutDashboard className="size-4" aria-hidden="true" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link href={rewardHref('configuration')} />}>
                  <Gift className="size-4" aria-hidden="true" />
                  Rewards configuration
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => window.dispatchEvent(new Event(SHOW_INSTALL_EVENT))}>
                  <Smartphone className="size-4" aria-hidden="true" />
                  Add app to home screen
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <form action={logoutAction}>
                  <DropdownMenuItem render={<button type="submit" className="w-full" />} variant="destructive">
                    <LogOut className="size-4" aria-hidden="true" />
                    Log out
                  </DropdownMenuItem>
                </form>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="flex">
        <aside
          className={cn(
            'sticky top-[calc(72px+var(--sa-top))] hidden h-[calc(100dvh-72px-var(--sa-top))] shrink-0 border-r border-lux-line transition-[width] duration-200 ease-out lg:block',
            collapsed ? 'w-[88px]' : 'w-[288px]',
          )}
        >
          <Sidebar alerts={alerts} collapsed={collapsed} onExpand={() => updateCollapsed(false)} />
        </aside>
        <main className="min-w-0 flex-1 px-3 py-5 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-6">{children}</div>
        </main>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-[300px] max-w-[85vw] border-0 bg-lux-canvas p-0" showCloseButton={false}>
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <div className="flex h-full flex-col pt-[var(--sa-top)]">
            <div className="flex h-[72px] shrink-0 items-center px-4">
              <Brand brand={brand} logoUrl={logoUrl} />
            </div>
            <div className="min-h-0 flex-1">
              <Sidebar alerts={alerts} onNavigate={() => setOpen(false)} />
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <Toaster position="top-right" theme="light" richColors closeButton />
      {/* Admin has no bottom tab bar, so the popup sits at the bottom (bottom-right on desktop). */}
      <InstallPromptCard
        appName={`${brand} Admin`}
        logoUrl={logoUrl}
        description="Open the admin panel in one tap from the home screen, like an app."
        storageKey="rc_admin_install_dismissed_until"
        className="bottom-[calc(1rem+env(safe-area-inset-bottom))] sm:right-6 sm:left-auto sm:mx-0"
      />
    </div>
  )
}
