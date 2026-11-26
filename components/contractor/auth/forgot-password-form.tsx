'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { CheckCircle2, Loader2, MessageCircle, Phone, Send } from 'lucide-react'
import { forgotPasswordAction, type ForgotPasswordState } from '@/app/contractor/actions'
import { AuthError } from './auth-fields'

export function ForgotPasswordForm({ storePhone }: { storePhone: string }) {
  const [state, formAction, pending] = useActionState<ForgotPasswordState, FormData>(forgotPasswordAction, {})
  const phoneDigits = storePhone.replace(/\D/g, '')

  if (state.sent) {
    return (
      <div className="flex flex-col gap-4">
        <div role="status" className="flex gap-3 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" aria-hidden="true" />
          <div className="flex flex-col gap-1">
            <p className="font-semibold">Reset request sent to admin</p>
            <p>
              Once the admin resets it, log in with your registered mobile number as both the username and the
              password, then set a new password.
            </p>
          </div>
        </div>
        <Link
          href="/contractor/login"
          className="flex h-11 items-center justify-center rounded-lg bg-brand text-[15px] font-semibold text-white transition-opacity hover:opacity-90"
        >
          Back to login
        </Link>
      </div>
    )
  }

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="mobile" className="text-sm font-medium text-ink">
          Registered mobile number
        </label>
        <input
          id="mobile"
          name="mobile"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          maxLength={10}
          required
          className="h-11 rounded-lg border border-border bg-white px-3 text-[15px] text-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25"
        />
      </div>

      <ol className="flex list-decimal flex-col gap-1 rounded-lg bg-app-bg py-3 pr-3 pl-8 text-sm text-muted-foreground">
        <li>Send the reset request to the admin.</li>
        <li>Admin resets your password to your mobile number.</li>
        <li>Log in with your mobile number as the password, then set a new one.</li>
      </ol>

      <AuthError message={state.error} />

      <button
        type="submit"
        disabled={pending}
        className="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand text-[15px] font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-60"
      >
        {pending ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}
        {pending ? 'Sending…' : 'Send reset request'}
      </button>

      {phoneDigits ? (
        <div className="grid grid-cols-2 gap-2">
          <a
            href={`https://wa.me/${phoneDigits}?text=${encodeURIComponent('Hello, I forgot my Rajdhani Connects contractor password. Please reset it.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 items-center justify-center gap-2 rounded-lg border border-border text-sm font-semibold text-ink hover:bg-app-bg"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            WhatsApp
          </a>
          <a
            href={`tel:+${phoneDigits}`}
            className="flex h-11 items-center justify-center gap-2 rounded-lg border border-border text-sm font-semibold text-ink hover:bg-app-bg"
          >
            <Phone className="size-4" aria-hidden="true" />
            Call admin
          </a>
        </div>
      ) : null}

      <p className="text-center text-sm text-muted-foreground">
        Remembered it?{' '}
        <Link href="/contractor/login" className="font-semibold text-brand underline-offset-2 hover:underline">
          Back to login
        </Link>
      </p>
    </form>
  )
}
