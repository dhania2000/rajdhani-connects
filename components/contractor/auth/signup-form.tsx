'use client'

import Link from 'next/link'
import { useActionState, useRef } from 'react'
import { contractorSignupAction, type FormState } from '@/app/contractor/actions'
import { AuthField, AuthError, AuthSubmit } from './auth-fields'
import { SignupPhotoPicker } from './signup-photo-picker'

export function SignupForm({ referralCode = '', admins = [] }: { referralCode?: string; admins?: { id: number; name: string; role: string }[] }) {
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
      {admins.length > 0 ? (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="addedByAdminId" className="text-sm font-medium text-ink">
            Added By
          </label>
          <select
            id="addedByAdminId"
            name="addedByAdminId"
            required
            defaultValue=""
            className="h-11 w-full rounded-lg border border-border bg-white px-3 text-[15px] text-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25"
          >
            <option value="" disabled>
              Select who added you
            </option>
            {admins.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
                {a.role === 'super_admin' ? ' (Super Admin)' : ''}
              </option>
            ))}
          </select>
        </div>
      ) : null}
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
