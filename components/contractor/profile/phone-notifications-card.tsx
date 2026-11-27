'use client'

import { useEffect, useState } from 'react'
import { BellRing, Send } from 'lucide-react'
import { sendTestPushAction } from '@/app/contractor/push-actions'
import { pushSupported, subscribeDevice } from '@/components/contractor/layout/push-notification-prompt'
import { cn } from '@/lib/utils'

type Status = 'loading' | 'unsupported' | 'ios-install' | 'off' | 'on' | 'blocked'

function isIosBrowserTab() {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent)
  const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone
  return ios && !standalone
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
  on: 'On. New updates will pop up on this phone, even when the app is closed.',
  blocked: 'Blocked. Open your browser settings, find this site under Notifications and choose Allow.',
}

export function PhoneNotificationsCard() {
  const [status, setStatus] = useState<Status>('loading')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const toast = {
    success: (text: string) => setMessage({ ok: true, text }),
    error: (text: string) => setMessage({ ok: false, text }),
  }

  useEffect(() => {
    const current = readStatus()
    setStatus(current)
    if (current === 'on') subscribeDevice().catch(() => {})
  }, [])

  async function enable() {
    setBusy(true)
    try {
      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        const ok = await subscribeDevice()
        setStatus('on')
        if (ok) toast.success('Phone notifications turned on')
        else toast.error('Could not register this phone. Please try again.')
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
      let result = await sendTestPushAction()

      if (result.delivered === 0 && (result.reason === 'rejected' || result.reason === 'no-device')) {
        registered = await subscribeDevice(true)
        result = await sendTestPushAction()
      }

      if (result.delivered > 0) {
        toast.success('Test sent. It should pop up on your phone in a few seconds.')
      } else if (!registered) {
        toast.error('Could not register this phone with the server. Check your internet and try again.')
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
    </section>
  )
}
