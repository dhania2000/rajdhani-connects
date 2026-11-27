'use client'

import { useActionState, useEffect, useMemo } from 'react'
import { useFormStatus } from 'react-dom'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { quickRedemptionAction, type AdminActionState } from '@/app/admin/(panel)/panel-actions'
import { withSafeAction } from '@/components/admin/safe-action'
import { cn } from '@/lib/utils'

type Step = 'confirm' | 'delete' | 'deliver'

const STYLES: Record<Step, string> = {
  confirm: 'bg-brand text-white hover:bg-brand/90',
  delete: 'bg-app-bg text-ink hover:bg-border',
  deliver: 'w-full bg-brand text-white hover:bg-brand/90',
}

const LABELS: Record<Step, string> = { confirm: 'Confirm', delete: 'Delete', deliver: 'Delivered' }

export function ClaimQuickButton({ id, step, className }: { id: number; step: Step; className?: string }) {
  const safeAction = useMemo(() => withSafeAction(quickRedemptionAction), [])
  const [state, formAction] = useActionState<AdminActionState, FormData>(safeAction, {})

  useEffect(() => {
    if (state.error) toast.error(state.error)
    else if (state.message) toast.success(state.message)
  }, [state])

  return (
    <form
      action={formAction}
      className={cn(step === 'deliver' && 'w-full', className)}
      onSubmit={(e) => {
        if (step === 'delete' && !window.confirm('Delete this gift request? Reserved points go back to the contractor.')) e.preventDefault()
      }}
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="step" value={step} />
      <Submit step={step} />
    </form>
  )
}

function Submit({ step }: { step: Step }) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors disabled:opacity-60',
        STYLES[step],
      )}
    >
      {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
      {LABELS[step]}
    </button>
  )
}
