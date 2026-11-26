'use client'

import { useCallback, useEffect, useState } from 'react'
import { BellRing, X } from 'lucide-react'
import {
  getPushPublicKeyAction,
  removePushSubscriptionAction,
  savePushSubscriptionAction,
} from '@/app/contractor/actions'

const SNOOZE_KEY = 'rc_push_dismissed_until'
const SNOOZE_DAYS = 3

function pushSupported() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return false
  // iPhone only allows web push for apps added to the Home Screen.
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent)
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  return !ios || standalone
}

function snoozed() {
  try {
    return Number(localStorage.getItem(SNOOZE_KEY) ?? 0) > Date.now()
  } catch {
    return false
  }
}

function base64UrlToUint8Array(value: string) {
  const padded = (value + '='.repeat((4 - (value.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')
  const raw = atob(padded)
  return Uint8Array.from(raw, (c) => c.charCodeAt(0))
}

async function subscribe() {
  const key = await getPushPublicKeyAction()
  if (!key) return false
  const registration = await navigator.serviceWorker.register('/sw.js')
  await navigator.serviceWorker.ready
  const applicationServerKey = base64UrlToUint8Array(key)
  let subscription = await registration.pushManager.getSubscription()

  // A subscription made with an older server key can't receive pushes; replace it.
  const existingKey = subscription?.options.applicationServerKey
  if (subscription && existingKey) {
    const same = new Uint8Array(existingKey).every((b, i) => b === applicationServerKey[i])
    if (!same) {
      await removePushSubscriptionAction(subscription.endpoint)
      await subscription.unsubscribe()
      subscription = null
    }
  }

  subscription ??= await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey })
  const result = await savePushSubscriptionAction(subscription.toJSON())
  return result.ok
}

/**
 * Asks the contractor to allow phone notifications, so store updates show up as a
 * banner on the phone screen (like WhatsApp), even when the app is closed.
 */
export function PushPrompt() {
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [blocked, setBlocked] = useState(false)

  useEffect(() => {
    if (!pushSupported()) return
    if (Notification.permission === 'granted') {
      subscribe().catch(() => {})
      return
    }
    if (Notification.permission === 'denied' || snoozed()) return
    const timer = setTimeout(() => setVisible(true), 2500)
    return () => clearTimeout(timer)
  }, [])

  const dismiss = useCallback(() => {
    try {
      localStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_DAYS * 86_400_000))
    } catch {}
    setVisible(false)
  }, [])

  async function enable() {
    setBusy(true)
    try {
      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        await subscribe()
        setVisible(false)
      } else if (permission === 'denied') {
        setBlocked(true)
      } else {
        dismiss()
      }
    } catch {
      dismiss()
    } finally {
      setBusy(false)
    }
  }

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-labelledby="push-title"
      className="fixed inset-x-0 top-[calc(4.75rem+env(safe-area-inset-top))] z-40 mx-auto w-[calc(100%-1.5rem)] max-w-[396px] rounded-2xl bg-white p-4 shadow-[0_8px_30px_rgba(23,28,73,0.25)] ring-1 ring-black/5"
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
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-strong/10 text-brand-strong">
          <BellRing className="size-6" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p id="push-title" className="text-[15px] font-bold text-ink">
            Turn on phone notifications
          </p>
          <p className="text-[12px] leading-snug text-ink-muted">
            {blocked
              ? 'Notifications are blocked. Allow them for this site in your browser settings.'
              : 'Get rewards, offers and enquiry updates on your phone screen, even when the app is closed.'}
          </p>
        </div>
      </div>
      {!blocked && (
        <div className="mt-3.5 grid grid-cols-2 gap-2">
          <button type="button" onClick={dismiss} className="h-10 rounded-lg border border-border text-sm font-semibold text-ink">
            Not now
          </button>
          <button
            type="button"
            onClick={enable}
            disabled={busy}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-brand-strong text-sm font-semibold text-white disabled:opacity-70"
          >
            <BellRing className="size-4" aria-hidden="true" />
            Allow
          </button>
        </div>
      )}
    </div>
  )
}
