import { BadgeCheck } from 'lucide-react'

export function VerifiedPartnerBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-gold px-2.5 py-1 text-[12px] font-semibold text-navy">
      <BadgeCheck className="size-3.5" aria-hidden="true" strokeWidth={2.2} />
      Verified Partner
    </span>
  )
}
