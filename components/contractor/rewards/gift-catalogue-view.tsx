'use client'

import { Wallet } from 'lucide-react'
import type { Gift } from '@/lib/types'
import { useContractor } from '@/components/contractor/contractor-store'
import { EmptyState } from '@/components/contractor/shared/empty-state'
import { GiftCard } from './gift-card'

export function GiftCatalogueView({ gifts }: { gifts: Gift[] }) {
  const { availablePoints, formatPts } = useContractor()

  const isClaimable = (g: Gift) => g.points <= availablePoints && g.availability !== 'out-of-stock'
  const list = [...gifts].sort((a, b) => {
    const diff = Number(isClaimable(b)) - Number(isClaimable(a))
    return diff !== 0 ? diff : a.points - b.points
  })

  return (
    <main className="flex flex-col gap-4 p-4">
      <div className="flex items-center gap-3 rounded-xl border border-[#cfc0f5] bg-gradient-to-br from-[#efe4ff] to-[#e9defc] px-4 py-3">
        <Wallet className="size-5 text-brand" aria-hidden="true" />
        <p className="text-sm text-ink">
          Available balance: <span className="font-bold">{formatPts(availablePoints)}</span>
        </p>
      </div>

      {list.length === 0 ? (
        <EmptyState title="No gifts available" description="The store has not added any gifts yet." />
      ) : (
        <ul className="grid grid-cols-2 gap-2.5">
          {list.map((g) => (
            <li key={g.id} className="contents">
              <GiftCard gift={g} availablePoints={availablePoints} />
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
