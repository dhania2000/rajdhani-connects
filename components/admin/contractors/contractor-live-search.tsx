'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Loader2, Search, X } from 'lucide-react'

export function ContractorLiveSearch({ initialQuery }: { initialQuery: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [value, setValue] = useState(initialQuery)
  const [pending, startTransition] = useTransition()
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const apply = (next: string) => {
    const params = new URLSearchParams(searchParams.toString())
    const q = next.trim()
    if (q) params.set('q', q)
    else params.delete('q')
    params.delete('page')
    const s = params.toString()
    startTransition(() => router.replace(`${pathname}${s ? `?${s}` : ''}`, { scroll: false }))
  }

  // A browser refresh starts with an empty search instead of the previous query.
  useEffect(() => {
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    if (nav?.type === 'reload' && searchParams.get('q')) {
      setValue('')
      apply('')
    }
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onChange = (next: string) => {
    setValue(next)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => apply(next), 250)
  }

  return (
    <div className="relative w-full sm:ml-auto sm:w-80" role="search">
      <label htmlFor="q" className="sr-only">
        Search contractors
      </label>
      {pending ? (
        <Loader2 className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 animate-spin text-lux-muted" aria-hidden="true" />
      ) : (
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-lux-muted" aria-hidden="true" />
      )}
      <input
        id="q"
        type="text"
        inputMode="search"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.preventDefault()
        }}
        placeholder="Name, mobile or code"
        className="h-12 w-full rounded-full border border-lux-line bg-lux-card pl-12 pr-11 text-[15px] text-lux-ink placeholder:text-lux-muted focus:border-lux-violet focus:outline-none focus:ring-4 focus:ring-lux-violet/15"
      />
      {value ? (
        <button
          type="button"
          onClick={() => {
            if (timer.current) clearTimeout(timer.current)
            setValue('')
            apply('')
          }}
          className="absolute right-2 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-lux-muted hover:bg-lux-canvas hover:text-lux-ink"
          aria-label="Clear search"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  )
}
