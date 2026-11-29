import { Inbox } from 'lucide-react'

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="animate-fade-up flex flex-col items-center rounded-3xl bg-white px-6 py-12 text-center shadow-soft ring-1 ring-border">
      <span className="relative flex size-16 items-center justify-center rounded-2xl bg-lavender text-brand">
        <span className="absolute -top-1 -right-1 size-3.5 rounded-full bg-gold ring-4 ring-white" aria-hidden="true" />
        <Inbox className="size-8" strokeWidth={1.7} aria-hidden="true" />
      </span>
      <p className="mt-4 text-[16px] font-semibold text-navy">{title}</p>
      {description && <p className="mt-1 max-w-[260px] text-[14px] text-ink-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
