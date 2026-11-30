'use client'

import { useCallback, useEffect, useState } from 'react'
import { EllipsisVertical, ExternalLink, PlusSquare, Share, X } from 'lucide-react'
import { toast } from 'sonner'
import { useContractor } from '@/components/contractor/contractor-store'
import { cn } from '@/lib/utils'
import { BrandLogo } from './brand-logo'

/** Chrome/Edge/Samsung Internet event that lets the page trigger "Add to Home screen". */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

/** Fire this event (e.g. from the Profile screen) to show the popup again after "Not now". */
export const SHOW_INSTALL_EVENT = 'rc:show-install'

const SNOOZE_DAYS = 7

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
}

function isIos() {
  const ua = navigator.userAgent
  return /iphone|ipad|ipod/i.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1)
}

type BrowserKind = 'inapp' | 'samsung' | 'firefox' | 'opera' | 'edge' | 'chrome' | 'other'

function isMobile() {
  return /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent) || isIos()
}

function browserKind(): BrowserKind {
  const ua = navigator.userAgent
  // Links opened inside WhatsApp, Instagram, Facebook etc. run in a built-in viewer that cannot add shortcuts.
  if (/; wv\)|FBAN|FBAV|Instagram|WhatsApp|Line\/|Snapchat|GSA\//i.test(ua) && !/SamsungBrowser/i.test(ua)) return 'inapp'
  if (/SamsungBrowser/i.test(ua) || hasBrand('Samsung Internet')) return 'samsung'
  if (/Firefox|FxiOS/i.test(ua)) return 'firefox'
  if (/OPR|Opera/i.test(ua)) return 'opera'
  if (/EdgA|Edg\//i.test(ua)) return 'edge'
  if (/CriOS/i.test(ua)) return 'chrome'
  if (/Chrome/i.test(ua)) return isGoogleChrome() ? 'chrome' : 'other'
  return 'other'
}

/**
 * Phone makers' own browsers ("Internet" on Vivo, Oppo/Realme, Mi and others) are built on Chrome
 * and call themselves Chrome, but most have no "Add to Home screen". Real Google Chrome lists
 * "Google Chrome" in its brands and adds no extra browser name to the user agent.
 */
function hasBrand(name: string) {
  const brands = (navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } }).userAgentData?.brands
  return Boolean(brands?.some((b) => b.brand === name))
}

function isGoogleChrome() {
  const ua = navigator.userAgent
  if (/HeyTapBrowser|VivoBrowser|MiuiBrowser|XiaoMi\/|MiBrowser|OppoBrowser|RealmeBrowser|HuaweiBrowser|HonorBrowser|UCBrowser|YaBrowser|Puffin|Silk\/|DuckDuckGo|PHX\/|PhxBrowser|coc_coc|Veera|Kiwi|QQBrowser|Quark|AlohaBrowser|JioPages|Brave/i.test(ua)) return false
  const brands = (navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } }).userAgentData?.brands
  return brands ? brands.some((b) => b.brand === 'Google Chrome') : true
}

/** Android link that opens this same page in Google Chrome (or stays here if Chrome isn't installed). */
function openInChromeUrl() {
  const { host, pathname, search, href } = window.location
  return `intent://${host}${pathname}${search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(href)};end`
}

function isAndroid() {
  return /android/i.test(navigator.userAgent)
}

/** Menu steps for browsers that don't offer a one-tap install button. */
const manualSteps: Record<BrowserKind, [string, string]> = {
  inapp: ['This page is open inside another app (like WhatsApp). Tap the menu (three dots) at the top right.', 'Choose "Open in Chrome" (or your browser), then add it to the Home screen from there.'],
  samsung: [
    'Tap the menu button (three lines) at the bottom of Samsung Internet, then "Add page to" > "Home screen".',
    'If no icon appears on the Home screen, your phone is blocking shortcuts from Samsung Internet: tap "Open in Chrome" below and add it from Chrome.',
  ],
  chrome: ['Tap the menu button (three dots) at the top right of Chrome.', 'Choose "Add to Home screen" or "Install app".'],
  edge: ['Tap the menu button (three dots) at the bottom of Edge.', 'Choose "Add to phone" or "Add to Home screen".'],
  firefox: ['Tap the menu button (three dots) in Firefox.', 'Choose "Install" or "Add to Home screen".'],
  opera: ['Tap the menu button in Opera.', 'Choose "Add to" then "Home screen".'],
  other: [
    `Open your browser's menu and choose "Add to Home screen" if it is there.`,
    `Many phone browsers (like "Internet") don't have it: tap "Open in Chrome" below and add the shortcut from Chrome.`,
  ],
}

/** The same steps on a computer, where the app is installed to the desktop / taskbar instead. */
const desktopSteps: Record<BrowserKind, [string, string]> = {
  inapp: ["Open this page in Chrome or Edge.", 'Then use the browser menu to install it as an app.'],
  samsung: ["Open your browser's menu.", 'Choose "Install app".'],
  chrome: ['Click the install icon at the right end of the address bar, or the menu (three dots) at the top right.', 'Choose "Cast, save and share", then "Install page as app".'],
  edge: ['Click the menu (three dots) at the top right of Edge.', 'Choose "Apps", then "Install this site as an app".'],
  firefox: ['Firefox on a computer cannot install sites as apps.', 'Press Ctrl+D to bookmark it, or open this page in Chrome or Edge to install it.'],
  opera: ["Click Opera's menu.", 'Choose "Install app" if offered, or bookmark the page.'],
  other: ['On a Mac in Safari: open the File menu.', 'Choose "Add to Dock". In other browsers, use the menu to install the app or bookmark the page.'],
}

function snoozed(key: string) {
  try {
    return Number(localStorage.getItem(key) ?? 0) > Date.now()
  } catch {
    return false
  }
}

/** Contractor app popup (shown above the bottom tab bar). */
export function InstallPrompt() {
  const { content } = useContractor()
  return (
    <InstallPromptCard
      appName={content.brandName}
      logoUrl={content.logoUrl}
      description="Open your rewards in one tap from the home screen, like an app."
      storageKey="rc_install_dismissed_until"
    />
  )
}

/**
 * "Add shortcut" popup: on Android it adds the app to the home screen in one tap; on iPhone,
 * where browsers can't do that for a site, it shows the Share > Add to Home Screen steps.
 * Which app gets added (contractor or admin) comes from the page's manifest link.
 */
export function InstallPromptCard({
  appName,
  logoUrl,
  description,
  storageKey,
  className,
}: {
  appName: string
  logoUrl?: string | null
  description: string
  /** localStorage key that remembers "Not now" for a week. */
  storageKey: string
  className?: string
}) {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [mode, setMode] = useState<'hidden' | 'prompt' | 'ios' | 'manual'>('hidden')
  const [browser, setBrowser] = useState<BrowserKind>('other')
  const [mobile, setMobile] = useState(true)
  const [android, setAndroid] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {})
    setBrowser(browserKind())
    setMobile(isMobile())
    setAndroid(isAndroid())
    if (isStandalone()) return

    let gotPrompt = false
    const onPrompt = (e: Event) => {
      e.preventDefault()
      gotPrompt = true
      setDeferred(e as BeforeInstallPromptEvent)
      if (!snoozed(storageKey)) setMode('prompt')
    }
    const onInstalled = () => {
      setDeferred(null)
      setMode('hidden')
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)

    let timer: ReturnType<typeof setTimeout> | undefined
    if (isIos() && !snoozed(storageKey)) timer = setTimeout(() => setMode('ios'), 1500)
    // Samsung Internet, Firefox, in-app viewers and computer browsers may never fire the one-tap
    // install event: show the menu steps instead so the popup still appears in every browser.
    else if (!snoozed(storageKey))
      timer = setTimeout(() => {
        if (!gotPrompt && !isStandalone()) setMode('manual')
      }, 4000)

    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
      if (timer) clearTimeout(timer)
    }
  }, [storageKey])

  // Lets other screens reopen the popup on request, ignoring the snooze.
  useEffect(() => {
    const reopen = () => {
      if (isStandalone()) {
        toast.success('The app is already on your home screen.')
        return
      }
      if (deferred) setMode('prompt')
      else if (isIos()) setMode('ios')
      else setMode('manual')
    }
    window.addEventListener(SHOW_INSTALL_EVENT, reopen)
    return () => window.removeEventListener(SHOW_INSTALL_EVENT, reopen)
  }, [deferred])

  const dismiss = useCallback(() => {
    try {
      localStorage.setItem(storageKey, String(Date.now() + SNOOZE_DAYS * 86_400_000))
    } catch {}
    setMode('hidden')
  }, [storageKey])

  async function addShortcut() {
    if (!deferred) return
    setBusy(true)
    try {
      await deferred.prompt()
      const { outcome } = await deferred.userChoice
      setDeferred(null)
      if (outcome === 'accepted') setMode('hidden')
      else dismiss()
    } catch {
      // Some browsers refuse the one-tap prompt (already used, or not allowed): show the menu steps.
      setDeferred(null)
      setMode('manual')
    } finally {
      setBusy(false)
    }
  }

  if (mode === 'hidden') return null

  return (
    <div
      role="dialog"
      aria-labelledby="install-title"
      className={cn(
        'fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 mx-auto w-[calc(100%-1.5rem)] max-w-[396px] rounded-2xl bg-white p-4 shadow-[0_8px_30px_rgba(23,28,73,0.25)] ring-1 ring-black/5',
        className,
      )}
    >
      <button
        type="button"
        onClick={dismiss}
        aria-label="Close"
        className="absolute top-2.5 right-2.5 flex size-8 items-center justify-center rounded-full text-ink-muted hover:bg-app-bg"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
      <div className="flex items-center gap-3 pr-6">
        <BrandLogo className="size-12 ring-1 ring-border" src={logoUrl} />
        <div className="min-w-0">
          <p id="install-title" className="text-[15px] font-bold text-ink">
            Add {appName} to your phone
          </p>
          <p className="text-[12px] leading-snug text-ink-muted">{description}</p>
        </div>
      </div>

      {mode === 'prompt' ? (
        <div className="mt-3.5 grid grid-cols-2 gap-2">
          <button type="button" onClick={dismiss} className="h-10 rounded-lg border border-border text-sm font-semibold text-ink">
            Not now
          </button>
          <button
            type="button"
            onClick={addShortcut}
            disabled={busy}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-brand-strong text-sm font-semibold text-white disabled:opacity-70"
          >
            <PlusSquare className="size-4" aria-hidden="true" />
            Add shortcut
          </button>
        </div>
      ) : mode === 'manual' ? (
        <div className="mt-3 rounded-lg bg-app-bg p-3 text-[12px] leading-relaxed text-ink">
          <p className="flex items-start gap-1.5">
            <span className="font-semibold">1.</span>
            <span>
              {(mobile ? manualSteps : desktopSteps)[browser][0]} <EllipsisVertical className="inline size-4 align-text-bottom text-info" aria-hidden="true" />
            </span>
          </p>
          <p className="mt-1 flex items-start gap-1.5">
            <span className="font-semibold">2.</span>
            <span>{(mobile ? manualSteps : desktopSteps)[browser][1]}</span>
          </p>
          {android && (browser === 'other' || browser === 'inapp' || browser === 'samsung' || browser === 'firefox' || browser === 'opera') ? (
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <button type="button" onClick={dismiss} className="h-10 rounded-lg bg-white text-sm font-semibold text-ink shadow-xs">
                Not now
              </button>
              <a
                href={openInChromeUrl()}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-brand-strong text-sm font-semibold text-white"
              >
                <ExternalLink className="size-4" aria-hidden="true" />
                Open in Chrome
              </a>
              <p className="col-span-2 text-[11px] text-ink-muted">You may need to log in once in Chrome.</p>
            </div>
          ) : (
            <button type="button" onClick={dismiss} className="mt-2.5 h-9 w-full rounded-lg bg-white text-sm font-semibold text-ink shadow-xs">
              Got it
            </button>
          )}
        </div>
      ) : (
        <div className="mt-3 rounded-lg bg-app-bg p-3 text-[12px] leading-relaxed text-ink">
          <p className="flex flex-wrap items-center gap-1">
            1. Tap the <Share className="inline size-4 text-info" aria-label="Share" /> Share button {browser === 'chrome' ? 'next to the address bar' : 'in Safari'}.
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-1">
            2. Choose <span className="inline-flex items-center gap-1 font-semibold"><PlusSquare className="size-4" aria-hidden="true" />Add to Home Screen</span>.
          </p>
          <button type="button" onClick={dismiss} className="mt-2.5 h-9 w-full rounded-lg bg-white text-sm font-semibold text-ink shadow-xs">
            Got it
          </button>
        </div>
      )}
    </div>
  )
}
