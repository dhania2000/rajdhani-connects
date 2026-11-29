'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'

interface PageHeaderProps {
  title: string
  subtitle?: string
  backHref?: string
  action?: React.ReactNode
}

export function PageHeader({ title, subtitle, backHref = '/contractor', action }: PageHeaderProps) {
  const router = useRouter()

  const goBack = () => {
    if (window.history.length > 1) router.back()
    else router.push(backHref)
  }

  return (
    <header className="sticky top-0 z-30 bg-navy pt-[env(safe-area-inset-top)]">
      <div className="flex h-16 items-center gap-2 px-3">
        <button
          type="button"
          onClick={goBack}
          className="press flex size-12 shrink-0 items-center justify-center rounded-full bg-white/8 text-white ring-1 ring-white/10 transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          aria-label="Go back"
        >
          <ArrowLeft className="size-[22px]" strokeWidth={2} />
        </button>
        <div className="min-w-0 flex-1 pl-1">
          <h1 className="truncate text-[18px] leading-tight font-bold tracking-tight text-white">{title}</h1>
          {subtitle && <p className="truncate text-[12px] text-white/65">{subtitle}</p>}
        </div>
        {action}
      </div>
    </header>
  )
}
