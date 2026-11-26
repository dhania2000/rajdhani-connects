'use client'

import { useContractor } from '@/components/contractor/contractor-store'
import { ContractorAvatar } from '@/components/contractor/shared/contractor-avatar'
import { VerifiedPartnerBadge } from '@/components/contractor/shared/verified-partner-badge'
import { Trophy } from 'lucide-react'

export function ContractorWelcomeCard() {
  const { profile, content, ranking, formatPts } = useContractor()

  return (
    <section aria-label="Contractor" className="animate-fade-up mx-4 mt-4 flex items-center gap-4 rounded-3xl bg-navy p-4 shadow-sm">
      <div className="rounded-full bg-gradient-to-br from-gold to-[#f3dca8] p-[2.5px]">
        <ContractorAvatar
          src={profile.avatarUrl}
          name={profile.name}
          sizes="64px"
          priority
          className="size-16 ring-2 ring-navy"
          textClassName="text-xl"
        />
      </div>
      <div className="min-w-0">
        {content.welcomeText && <p className="text-[14px] leading-tight text-white/70">{content.welcomeText}</p>}
        <p className="truncate text-[22px] leading-snug font-bold tracking-tight text-white">{profile.name}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          {profile.verified && <VerifiedPartnerBadge />}
          {ranking.earned > 0 ? (
            <span
              className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[12px] font-semibold text-white ring-1 ring-white/15"
              title={`${formatPts(ranking.earned)} earned to date`}
            >
              <Trophy className="size-3.5 text-gold" aria-hidden="true" />
              Rank #{ranking.rank}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[12px] font-medium text-white/80">
              <Trophy className="size-3.5 text-gold" aria-hidden="true" />
              Earn points to get ranked
            </span>
          )}
        </div>
      </div>
    </section>
  )
}
