'use client'

import { useEffect } from 'react'

const CURRENT_VERSION = process.env.NEXT_PUBLIC_BUILD_ID ?? ''
const CHECK_INTERVAL_MS = 2 * 60 * 1000
const RELOADED_FOR_KEY = 'app-update-reloaded-for'
const LAST_RELOAD_AT_KEY = 'app-update-last-reload-at'
const RELOAD_COOLDOWN_MS = 10 * 60 * 1000

function isTyping() {
  const el = document.activeElement
  return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || (el as HTMLElement).isContentEditable)
}

/**
 * iPhone home-screen apps keep the old page in memory and never reload on their own,
 * so new deployments don't show up. This checks the live version whenever the app is
 * opened or brought back to the front, and reloads once a newer version is out.
 */
export function AppUpdateChecker() {
  useEffect(() => {
    if (!CURRENT_VERSION) return
    let checking = false

    const check = async (force: boolean) => {
      if (checking || document.visibilityState !== 'visible') return
      checking = true
      try {
        const res = await fetch(`/api/version?t=${Date.now()}`, { cache: 'no-store' })
        if (!res.ok) return
        const { version } = (await res.json()) as { version?: string }
        if (version && version !== CURRENT_VERSION && (force || !isTyping())) {
          // Reload at most once per live version, so a bundle that never matches can't loop.
          if (sessionStorage.getItem(RELOADED_FOR_KEY) === version) return
          // Never auto-reload more than once every 10 minutes, even across tabs or app restarts.
          const lastReload = Number(localStorage.getItem(LAST_RELOAD_AT_KEY) || 0)
          if (Date.now() - lastReload < RELOAD_COOLDOWN_MS) return
          localStorage.setItem(LAST_RELOAD_AT_KEY, String(Date.now()))
          sessionStorage.setItem(RELOADED_FOR_KEY, version)
          navigator.serviceWorker?.getRegistration().then((r) => r?.update()).catch(() => {})
          window.location.reload()
        }
      } catch {
        // Offline or network error: try again on the next resume.
      } finally {
        checking = false
      }
    }

    const onVisible = () => {
      if (document.visibilityState === 'visible') check(true)
    }
    const onPageShow = () => check(true)
    const onFocus = () => check(false)

    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('pageshow', onPageShow)
    window.addEventListener('focus', onFocus)
    const interval = window.setInterval(() => check(false), CHECK_INTERVAL_MS)
    check(true)

    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('pageshow', onPageShow)
      window.removeEventListener('focus', onFocus)
      window.clearInterval(interval)
    }
  }, [])

  return null
}
