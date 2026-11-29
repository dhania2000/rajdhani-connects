'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

/**
 * Quantity box that can be cleared while typing (e.g. delete "1" to type "20") without the
 * item being removed. Only a typed "0" removes it; leaving the box empty restores the old value.
 */
export function QuantityInput({
  value,
  onChange,
  max = 99999,
  className,
  ...rest
}: {
  value: number
  onChange: (quantity: number) => void
  max?: number
  className?: string
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'>) {
  const [draft, setDraft] = useState<string | null>(null)

  return (
    <input
      {...rest}
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      autoComplete="off"
      enterKeyHint="done"
      value={draft ?? String(value)}
      onFocus={(e) => {
        setDraft(String(value))
        e.currentTarget.select()
      }}
      onChange={(e) => {
        const digits = e.target.value.replace(/\D/g, '').slice(0, String(max).length)
        setDraft(digits)
        const n = Number(digits)
        if (digits !== '' && n > 0) onChange(Math.min(n, max))
      }}
      onBlur={() => {
        if (draft === '0') onChange(0)
        setDraft(null)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
          e.preventDefault()
          e.currentTarget.blur()
        }
      }}
      className={cn('tabular-nums', className)}
    />
  )
}
