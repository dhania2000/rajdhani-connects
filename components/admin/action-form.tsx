'use client'

import { useActionState, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useFormStatus } from 'react-dom'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import type { AdminActionState } from '@/app/admin/(panel)/panel-actions'
import { withSafeAction } from './safe-action'

type Action = (prev: AdminActionState, formData: FormData) => Promise<AdminActionState>

export function ActionForm({
  action,
  children,
  className,
  submitLabel,
  submitVariant = 'default',
  inline = false,
  onSuccess,
}: {
  action: Action
  children?: ReactNode
  className?: string
  submitLabel?: string
  submitVariant?: 'default' | 'outline' | 'destructive' | 'secondary' | 'ghost'
  inline?: boolean
  /** Runs after the action succeeds (e.g. to close the dialog holding the form). */
  onSuccess?: () => void
}) {
  const safeAction = useMemo(() => withSafeAction(action), [action])
  const [state, formAction] = useActionState<AdminActionState, FormData>(safeAction, {})
  const formRef = useRef<HTMLFormElement>(null)
  const confirmedRef = useRef(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const needsConfirm = submitVariant === 'destructive'

  const onSuccessRef = useRef(onSuccess)
  onSuccessRef.current = onSuccess

  useEffect(() => {
    if (state.error) toast.error(state.error)
    else if (state.message) {
      toast.success(state.message)
      onSuccessRef.current?.()
    }
  }, [state])

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={(e) => {
        if (!needsConfirm) return
        if (confirmedRef.current) {
          confirmedRef.current = false
          return
        }
        e.preventDefault()
        setConfirmOpen(true)
      }}
      className={cn(inline ? 'flex flex-wrap items-end gap-2' : 'flex flex-col gap-4', className)}
    >
      {needsConfirm ? (
        <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{submitLabel ? `${submitLabel}?` : 'Are you sure?'}</DialogTitle>
              <DialogDescription>This is a sensitive action and takes effect immediately. Please confirm you want to continue.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  setConfirmOpen(false)
                  confirmedRef.current = true
                  formRef.current?.requestSubmit()
                }}
              >
                {submitLabel ?? 'Confirm'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : null}
      {children}
      {submitLabel ? <SubmitButton label={submitLabel} variant={submitVariant} /> : null}
      {state.error ? (
        <p role="alert" className="w-full text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      {state.message ? (
        <p role="status" className="w-full text-sm text-emerald-700">
          {state.message}
        </p>
      ) : null}
      {state.credentials ? (
        <div className="w-full rounded-lg border border-brand/20 bg-brand/5 p-3 text-sm text-ink">
          <p className="font-semibold">Share these login details with {state.credentials.name}</p>
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
            <dt className="text-ink-muted">Code</dt>
            <dd className="font-mono">{state.credentials.contractorCode}</dd>
            <dt className="text-ink-muted">Username</dt>
            <dd className="font-mono">{state.credentials.username}</dd>
            <dt className="text-ink-muted">{state.credentials.mustChangePassword === false ? 'Password' : 'Temporary password'}</dt>
            <dd className="font-mono">{state.credentials.temporaryPassword}</dd>
          </dl>
          <p className="mt-2 text-xs text-ink-muted">
            {state.credentials.mustChangePassword === false
              ? 'The contractor can log in with this password straight away.'
              : 'The contractor must change this password on first login.'}
          </p>
        </div>
      ) : null}
    </form>
  )
}

export function SubmitButton({
  label,
  variant = 'default',
}: {
  label: string
  variant?: 'default' | 'outline' | 'destructive' | 'secondary' | 'ghost'
}) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" variant={variant} disabled={pending} className="h-10 self-start px-4">
      {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
      {pending ? 'Saving...' : label}
    </Button>
  )
}
