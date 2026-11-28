'use client'

import Link from 'next/link'
import { useActionState, useRef } from 'react'
import { contractorSignupAction, type FormState } from '@/app/contractor/actions'
import { AuthField, AuthError, AuthSubmit } from './auth-fields'
import { SignupPhotoPicker } from './signup-photo-picker'

export function SignupForm({ referralCode = '' }: { referralCode?: string }) {
  const photoRef = useRef<Blob | null>(null)
  const [state, formAction, pending] = useActionState<FormState, FormData>((prev, fd) => {
    if (photoRef.current) fd.set('photo', photoRef.current, 'photo.jpg')
    return contractorSignupAction(prev, fd)
  }, {})

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <SignupPhotoPicker onChange={(photo) => (photoRef.current = photo)} />
      <AuthField id="name" label="Full name" autoComplete="name" autoCapitalize="words" maxLength={120} />
      <AuthField id="mobile" label="Mobile number" type="tel" autoComplete="tel-national" inputMode="numeric" maxLength={10} />
      <div className="grid grid-cols-2 gap-3">
        <AuthField id="city" label="City" autoComplete="address-level2" autoCapitalize="words" required={false} maxLength={80} />
        <AuthField id="area" label="Area" autoCapitalize="words" required={false} maxLength={120} />
      </div>
      <AuthField
        id="referralCode"
        label="Referral code"
        required={false}
        maxLength={30}
        autoCapitalize="characters"
        defaultValue={referralCode}
        placeholder="e.g. RTS-C-00012 or mobile number"
      />
      <AuthField id="password" label="Create password" type="password" autoComplete="new-password" />
      <AuthField id="confirm" label="Confirm password" type="password" autoComplete="new-password" />
      <p className="text-xs text-muted-foreground">
        Choose any password you like, even your mobile number. Your mobile number will be your username.
      </p>
      <AuthError message={state.error} />
      <AuthSubmit pending={pending} label="Sign up" pendingLabel="Creating account..." />
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href="/contractor/login" className="font-semibold text-brand underline-offset-2 hover:underline">
          Log in
        </Link>
      </p>
    </form>
  )
}
