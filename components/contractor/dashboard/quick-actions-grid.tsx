'use client'

import { BookOpen, Gift, Landmark, Tag, Wand2 } from 'lucide-react'
import { useContractor } from '@/components/contractor/contractor-store'
import { QuickActionCard, type QuickAction } from './quick-action-card'

type TileKey = 'rewards' | 'catalogue' | 'offers' | 'ledger' | 'visualizer'

const TILE_STYLE: Record<TileKey, Omit<QuickAction, 'title' | 'subtitle'>> = {
  rewards: { href: '/contractor/rewards', icon: Gift, tone: 'bg-gold-soft text-gold-strong' },
  catalogue: { href: '/contractor/catalogue', icon: BookOpen, tone: 'bg-lavender text-brand' },
  offers: { href: '/contractor/offers', icon: Tag, tone: 'bg-success/10 text-success' },
  ledger: { href: '/contractor/ledger', icon: Landmark, tone: 'bg-info/10 text-info' },
  visualizer: { href: '/contractor/visualizer', icon: Wand2, tone: 'bg-navy text-gold' },
}

/** Tile labels, subtitles and visibility are set by admins in Rewards Engine > App content. */
export function QuickActionsGrid() {
  const { content } = useContractor()
  const actions = content.quickActions.filter((q) => q.visible && q.key in TILE_STYLE)
  if (actions.length === 0) return null

  return (
    <nav aria-labelledby="quick-actions-title" className="animate-fade-up">
      <h2 id="quick-actions-title" className="mb-3 px-1 text-[17px] font-bold tracking-tight text-navy">
        Quick access
      </h2>
      <ul className="grid grid-cols-2 gap-3">
        {actions.map((q) => (
          <li key={q.key} className="contents">
            <QuickActionCard {...TILE_STYLE[q.key as TileKey]} title={q.title} subtitle={q.subtitle || undefined} />
          </li>
        ))}
      </ul>
    </nav>
  )
}
