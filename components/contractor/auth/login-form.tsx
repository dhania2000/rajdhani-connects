'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { contractorLoginAction, type FormState } from '@/app/contractor/actions'
import { AuthField, AuthError, AuthSubmit } from './auth-fields'

export function LoginForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(contractorLoginAction, {})

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <AuthField id="identifier" label="Username or mobile number" autoComplete="username" inputMode="text" />
      <AuthField
        id="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        labelAction={
          <Link
            href="/contractor/forgot-password"
            className="text-sm font-medium text-brand underline-offset-2 hover:underline"
          >
            Forgot password?
          </Link>
        }
      />
      <AuthError message={state.error} />
      <AuthSubmit pending={pending} label="Log in" pendingLabel="Logging in..." />
      <p className="text-center text-sm text-muted-foreground">
        New contractor?{' '}
        <Link href="/contractor/signup" className="font-semibold text-brand underline-offset-2 hover:underline">
          Sign up
        </Link>
      </p>
    </form>
  )
}
