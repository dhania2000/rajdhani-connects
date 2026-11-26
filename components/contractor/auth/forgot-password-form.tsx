'use client'

import Link from 'next/link'
import { useState } from 'react'
import { MessageCircle, Phone } from 'lucide-react'
import { AuthError } from './auth-fields'

export function ForgotPasswordForm({ storePhone }: { storePhone: string }) {
  const [error, setError] = useState<string>()
  const phoneDigits = storePhone.replace(/\D/g, '')

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const mobile = String(new FormData(e.currentTarget).get('mobile') ?? '').replace(/\D/g, '')
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      setError('Enter your 10-digit registered mobile number.')
      return
    }
    setError(undefined)
    const message = `Hello, I forgot my Rajdhani Connects contractor password. Please reset it.\nRegistered mobile: ${mobile}`
    window.open(`https://wa.me/${phoneDigits}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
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

      <AuthError message={error} />

      {phoneDigits ? (
        <>
          <button
            type="submit"
            className="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand text-[15px] font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <MessageCircle className="size-5" aria-hidden="true" />
            Request reset on WhatsApp
          </button>
          <a
            href={`tel:+${phoneDigits}`}
            className="flex h-11 items-center justify-center gap-2 rounded-lg border border-border text-[15px] font-semibold text-ink hover:bg-app-bg"
          >
            <Phone className="size-4" aria-hidden="true" />
            Call admin
          </a>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">Please contact the admin to reset your password.</p>
      )}

      <p className="text-center text-sm text-muted-foreground">
        Remembered it?{' '}
        <Link href="/contractor/login" className="font-semibold text-brand underline-offset-2 hover:underline">
          Back to login
        </Link>
      </p>
    </form>
  )
}
