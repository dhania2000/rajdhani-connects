'use client'

import { useEffect, useState } from 'react'
import { BellRing, X } from 'lucide-react'
import { getPushPublicKeyAction, savePushSubscriptionAction } from '@/app/contractor/push-actions'

const SNOOZE_KEY = 'rc-push-prompt-snooze'
const SNOOZE_DAYS = 3

function urlBase64ToUint8Array(base64: string) {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4)
  const raw = atob((base64 + padding).replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(raw, (c) => c.charCodeAt(0))
}

function sameKey(current: ArrayBuffer | null, publicKey: string) {
  if (!current) return false
  const a = new Uint8Array(current)
  const b = urlBase64ToUint8Array(publicKey)
  return a.length === b.length && a.every((byte, i) => byte === b[i])
}

export function pushSupported() {
  return typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
}

function snoozed() {
  try {
    return Number(localStorage.getItem(SNOOZE_KEY) ?? 0) > Date.now()
  } catch {
    return false
  }
}

function toBase64Url(buf: ArrayBuffer | null) {
  if (!buf) return ''
  let s = ''
  new Uint8Array(buf).forEach((b) => (s += String.fromCharCode(b)))
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/** Endpoint + keys; some browsers leave the keys out of toJSON(), so read them with getKey() too. */
function subscriptionPayload(subscription: PushSubscription) {
  const json = subscription.toJSON()
  return {
    endpoint: subscription.endpoint || json.endpoint,
    keys: {
      p256dh: json.keys?.p256dh || toBase64Url(subscription.getKey('p256dh')),
      auth: json.keys?.auth || toBase64Url(subscription.getKey('auth')),
    },
  }
}

export type SubscribeResult = { ok: true } | { ok: false; step: 'server-key' | 'phone' | 'save'; error: string }

/**
 * Subscribes this device and stores it on the server, so app notifications also reach the phone.
 * `fresh` throws away the browser's current subscription first, for when the push service rejected it.
 * Returns which step failed and why, so the Profile card can show the real reason.
 */
export async function subscribeDevice(fresh = false): Promise<SubscribeResult> {
  const registration = await navigator.serviceWorker.register('/sw.js')
  await navigator.serviceWorker.ready
  const keyResult = await getPushPublicKeyAction()
  if ('error' in keyResult) return { ok: false, step: 'server-key', error: keyResult.error }
  const publicKey = keyResult.key
  let subscription = await registration.pushManager.getSubscription()
  if (subscription && (fresh || !sameKey(subscription.options.applicationServerKey, publicKey))) {
    // Subscribed with an older server key: every push to it would be rejected, so renew it.
    await subscription.unsubscribe().catch(() => {})
    subscription = null
  }
  if (!subscription) {
    try {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      })
    } catch (error) {
      return { ok: false, step: 'phone', error: (error as Error)?.message || String(error) }
    }
  }
  const result = await savePushSubscriptionAction(subscriptionPayload(subscription))
  return result.ok ? { ok: true } : { ok: false, step: 'save', error: result.error ?? 'unknown' }
}

export function PushNotificationPrompt() {
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [blocked, setBlocked] = useState(false)

  useEffect(() => {
    if (!pushSupported()) return
    if (Notification.permission === 'granted') {
      subscribeDevice().catch(() => {})
      return
    }
    if (Notification.permission === 'default' && !snoozed()) {
      const timer = setTimeout(() => setVisible(true), 1200)
      return () => clearTimeout(timer)
    }
  }, [])

  function dismiss() {
    try {
      localStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_DAYS * 86_400_000))
    } catch {}
    setVisible(false)
  }

  async function enable() {
    setBusy(true)
    try {
      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        await subscribeDevice()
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
      aria-labelledby="push-prompt-title"
      aria-describedby="push-prompt-desc"
      className="fixed inset-x-0 top-[calc(0.75rem+env(safe-area-inset-top))] z-50 mx-auto w-[calc(100%-1.5rem)] max-w-[396px] rounded-2xl bg-white p-4 shadow-[0_8px_30px_rgba(23,28,73,0.25)] ring-1 ring-black/5 animate-in fade-in slide-in-from-top-4 duration-300"
    >
      <button
        type="button"
        onClick={dismiss}
        aria-label="Close"
        className="absolute top-2.5 right-2.5 flex size-8 items-center justify-center rounded-full text-ink-muted hover:bg-app-bg"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
      <div className="flex items-start gap-3 pr-6">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-strong/10 text-brand-strong">
          <BellRing className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p id="push-prompt-title" className="text-[15px] font-bold text-ink">
            Turn on phone notifications
          </p>
          <p id="push-prompt-desc" className="mt-0.5 text-[12px] leading-snug text-ink-muted">
            {blocked
              ? 'Notifications are blocked. Allow them for this site in your browser settings (tap the lock icon in the address bar).'
              : 'Get rewards, offers and sale updates on your phone, like WhatsApp messages, even when the app is closed.'}
          </p>
        </div>
      </div>
      {blocked ? (
        <button type="button" onClick={dismiss} className="mt-3.5 h-10 w-full rounded-lg border border-border text-sm font-semibold text-ink">
          Got it
        </button>
      ) : (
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
            {busy ? 'Enabling...' : 'Allow'}
          </button>
        </div>
      )}
    </div>
  )
}
