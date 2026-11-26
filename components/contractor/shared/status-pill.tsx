import { cn } from '@/lib/utils'

const green = 'bg-success/10 text-[#0c7a57]'
const amber = 'bg-warn/12 text-[#8a5a0c]'

const styles: Record<string, string> = {
  approved: green,
  credited: green,
  delivered: green,
  active: green,
  pending: amber,
  requested: amber,
  expiring: amber,
  rejected: 'bg-danger/10 text-[#a8302f]',
  redeemed: 'bg-lavender text-brand-strong',
  upcoming: 'bg-info/10 text-info',
}

const dots: Record<string, string> = {
  approved: 'bg-success',
  credited: 'bg-success',
  delivered: 'bg-success',
  active: 'bg-success',
  pending: 'bg-warn',
  requested: 'bg-warn',
  expiring: 'bg-warn',
  rejected: 'bg-danger',
  redeemed: 'bg-brand',
  upcoming: 'bg-info',
}

export function StatusPill({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] leading-none font-semibold capitalize',
        styles[status] ?? 'bg-muted text-ink-muted',
        className,
      )}
    >
      <span className={cn('size-1.5 rounded-full', dots[status] ?? 'bg-ink-muted')} aria-hidden="true" />
      {status}
    </span>
  )
}
