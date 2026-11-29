'use client'

import { useEffect, useState } from 'react'
import { BellRing, ChevronDown, Send, Smartphone } from 'lucide-react'
import { sendTestPushAction } from '@/app/contractor/push-actions'
import { pushSupported, subscribeDevice, type SubscribeResult } from '@/components/contractor/layout/push-notification-prompt'
import { cn } from '@/lib/utils'

type Status = 'loading' | 'unsupported' | 'ios-install' | 'off' | 'on' | 'blocked'

function isIosBrowserTab() {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent)
  const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone
  return ios && !standalone
}

function isAndroid() {
  return /android/i.test(navigator.userAgent)
}

function isSamsung() {
  return /samsung|SM-[A-Z0-9]/i.test(navigator.userAgent)
}

function readStatus(): Status {
  if (!pushSupported()) return isIosBrowserTab() ? 'ios-install' : 'unsupported'
  if (Notification.permission === 'granted') return 'on'
  if (Notification.permission === 'denied') return 'blocked'
  return 'off'
}

const statusText: Record<Status, string> = {
  loading: 'Checking...',
  unsupported: 'This browser cannot show phone notifications. Open the app in Chrome.',
  'ios-install': 'On iPhone, add this app to your Home Screen first, then open it from there and turn this on.',
  off: 'Get a popup on your phone for rewards, offers and sale updates, even when the app is closed.',
  on: 'On. New updates reach this phone, even when the app is closed.',
  blocked: 'Blocked. Open your browser settings, find this site under Notifications and choose Allow.',
}

/** Resolves with the service worker's report when a push reaches this phone, or null after `ms`. */
function waitForReceipt(ms: number): Promise<{ status: string; error: string } | null> {
  return new Promise((resolve) => {
    const onMessage = (e: MessageEvent) => {
      if (e.data?.type !== 'rc-push-received') return
      cleanup()
      resolve({ status: String(e.data.status), error: String(e.data.error ?? '') })
    }
    const timer = setTimeout(() => {
      cleanup()
      resolve(null)
    }, ms)
    const cleanup = () => {
      clearTimeout(timer)
      navigator.serviceWorker.removeEventListener('message', onMessage)
    }
    navigator.serviceWorker.addEventListener('message', onMessage)
  })
}

/** Plain explanation of which registration step failed, with the technical reason for support. */
function registerError(reg: Exclude<SubscribeResult, { ok: true }>) {
  const what = {
    'server-key': 'The server could not prepare notifications for this phone.',
    phone: 'This phone/browser refused to register for notifications. Make sure Chrome is up to date and notifications are allowed for this site.',
    save: 'The server could not save this phone.',
  }[reg.step]
  return `${what} Please send this message to the admin. (${reg.step}: ${reg.error})`
}

export function PhoneNotificationsCard() {
  const [status, setStatus] = useState<Status>('loading')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const [android, setAndroid] = useState(false)
  const [samsung, setSamsung] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)
  const toast = {
    success: (text: string) => setMessage({ ok: true, text }),
    error: (text: string) => setMessage({ ok: false, text }),
  }

  useEffect(() => {
    const current = readStatus()
    setStatus(current)
    setAndroid(isAndroid())
    setSamsung(isSamsung())
    if (current === 'on') subscribeDevice().catch(() => {})
  }, [])

  async function enable() {
    setBusy(true)
    try {
      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        const reg = await subscribeDevice()
        setStatus('on')
        if (reg.ok) toast.success('Phone notifications turned on')
        else toast.error(registerError(reg))
      } else {
        setStatus(permission === 'denied' ? 'blocked' : 'off')
      }
    } catch {
      toast.error('Could not turn on notifications. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function sendTest() {
    setBusy(true)
    setMessage(null)
    try {
      let registered = await subscribeDevice()
      const endpoint = async () => (await (await navigator.serviceWorker.ready).pushManager.getSubscription())?.endpoint
      // Listen before sending: the service worker reports back when the push reaches this phone.
      const receipt = waitForReceipt(20_000)
      let result = await sendTestPushAction(await endpoint())

      if (result.delivered === 0 && registered.ok && (result.reason === 'rejected' || result.reason === 'no-device')) {
        registered = await subscribeDevice(true)
        result = await sendTestPushAction(await endpoint())
      }

      if (result.delivered > 0) {
        setMessage({ ok: true, text: 'Sent. Waiting for this phone to receive it...' })
        const got = await receipt
        if (!got) {
          toast.error(
            'The server sent the test, but this phone did not receive it within 20 seconds. Usually the phone is blocking Chrome in the background: turn off Battery saver / Data saver for Chrome (Settings → Apps → Chrome → Battery → Unrestricted, and Mobile data → allow background data), then try again.',
          )
        } else if (got.status === 'failed') {
          toast.error(`This phone received the test but could not show it. (${got.error || 'unknown'})`)
        } else {
          toast.success(
            'This phone received the test and showed it. If you did not see it, it went quietly to the notification bar (or Do Not Disturb is on): follow the steps below once.',
          )
          if (isAndroid()) setGuideOpen(true)
        }
      } else if (!registered.ok) {
        toast.error(registerError(registered))
      } else if (result.reason === 'network') {
        toast.error(`The server could not reach the notification service. Please try again later. (${result.detail ?? 'no response'})`)
      } else {
        toast.error(`Phone is registered but the test was not delivered. (${result.detail ?? result.reason ?? 'unknown'})`)
      }
    } catch (error) {
      toast.error(`Could not send a test notification. (${(error as Error).message || 'unknown error'})`)
    } finally {
      setBusy(false)
    }
  }

  const on = status === 'on'

  return (
    <section
      aria-labelledby="phone-notifications-title"
      className="rounded-xl bg-white p-4 shadow-[0_1px_4px_rgba(28,35,64,0.08)]"
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-full',
            on ? 'bg-[#047857]/10 text-[#047857]' : 'bg-brand-strong/10 text-brand-strong',
          )}
        >
          <BellRing className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 id="phone-notifications-title" className="text-sm font-bold text-ink">
              Phone notifications
            </h3>
            <span
              className={cn(
                'rounded-full px-2 py-0.5 text-[11px] font-semibold',
                on && 'bg-[#047857]/10 text-[#047857]',
                status === 'blocked' && 'bg-danger/10 text-danger',
                !on && status !== 'blocked' && 'bg-app-bg text-ink-muted',
              )}
            >
              {on ? 'On' : status === 'blocked' ? 'Blocked' : status === 'loading' ? '...' : 'Off'}
            </span>
          </div>
          <p className="mt-1 text-[12px] leading-snug text-ink-muted" aria-live="polite">
            {statusText[status]}
          </p>
        </div>
      </div>

      {message && (
        <p role="status" className={cn('mt-3 rounded-lg px-3 py-2 text-[12px] font-medium', message.ok ? 'bg-[#047857]/10 text-[#047857]' : 'bg-danger/10 text-danger')}>
          {message.text}
        </p>
      )}

      {status === 'off' && (
        <button
          type="button"
          onClick={enable}
          disabled={busy}
          className="mt-3 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-brand-strong text-sm font-semibold text-white disabled:opacity-70"
        >
          <BellRing className="size-4" aria-hidden="true" />
          {busy ? 'Turning on...' : 'Turn on phone notifications'}
        </button>
      )}

      {on && (
        <button
          type="button"
          onClick={sendTest}
          disabled={busy}
          className="mt-3 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-border text-sm font-semibold text-ink disabled:opacity-70"
        >
          <Send className="size-4 text-brand" aria-hidden="true" />
          {busy ? 'Sending...' : 'Send test notification'}
        </button>
      )}

      {on && android && (
        <div className="mt-3 rounded-lg border border-border">
          <button
            type="button"
            onClick={() => setGuideOpen((o) => !o)}
            aria-expanded={guideOpen}
            className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-[13px] font-semibold text-ink"
          >
            <Smartphone className="size-4 shrink-0 text-brand" aria-hidden="true" />
            <span className="flex-1">Notifications not popping up on screen?</span>
            <ChevronDown className={cn('size-4 shrink-0 text-ink-muted transition-transform', guideOpen && 'rotate-180')} aria-hidden="true" />
          </button>
          {guideOpen && (
            <div className="border-t border-border px-3 pt-2.5 pb-3 text-[12px] leading-relaxed text-ink">
              <p className="text-ink-muted">
                Android decides whether app notifications pop up on top of the screen (like WhatsApp) or go quietly to the notification bar. Switch
                it on once for this app:
              </p>
              <p className="mt-2.5 font-semibold">Quick way (any Android phone)</p>
              <ol className="mt-1 list-decimal space-y-1 pl-5">
                <li>Tap &quot;Send test notification&quot; above.</li>
                <li>Swipe down to open the notification bar.</li>
                <li>Press and hold the Rajdhani notification, then tap the settings (gear) icon.</li>
                <li>
                  Choose <strong>Alert</strong> / <strong>Default</strong> (not Silent) and turn on <strong>Pop on screen</strong> (Samsung:{' '}
                  <strong>Show as pop-up</strong>).
                </li>
              </ol>
              {samsung ? (
                <>
                  <p className="mt-2.5 font-semibold">Samsung settings</p>
                  <ol className="mt-1 list-decimal space-y-1 pl-5">
                    <li>
                      Settings → Notifications → <strong>Notification pop-up style</strong> → choose <strong>Brief</strong> (WhatsApp-style) and make
                      sure this app (or Chrome) is not excluded.
                    </li>
                    <li>
                      Settings → Apps → <strong>Rajdhani</strong> (or <strong>Chrome</strong> if you use it in Chrome) → Notifications → Notification
                      categories → this website → <strong>Alert</strong> + <strong>Show as pop-up</strong>.
                    </li>
                  </ol>
                </>
              ) : (
                <>
                  <p className="mt-2.5 font-semibold">From phone settings</p>
                  <ol className="mt-1 list-decimal space-y-1 pl-5">
                    <li>
                      Settings → Apps → <strong>Rajdhani</strong> (or <strong>Chrome</strong> if you use it in Chrome) → Notifications.
                    </li>
                    <li>
                      Open the category for this website → set it to <strong>Default / Alerting</strong> and turn on <strong>Pop on screen</strong>.
                    </li>
                  </ol>
                </>
              )}
              <p className="mt-2.5 text-ink-muted">Then send a test again: it should pop up at the top of the screen.</p>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
