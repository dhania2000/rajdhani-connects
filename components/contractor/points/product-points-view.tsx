'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import { Coins, Search, Sparkles } from 'lucide-react'
import type { Product, ProductCategory } from '@/lib/types'
import { EmptyState } from '@/components/contractor/shared/empty-state'
import { useContractor } from '@/components/contractor/contractor-store'

type Group = { id: string; name: string; image?: string; products: Product[] }

const isGrout = (p: Product) => p.category === 'epoxy' || /grout|epoxy/i.test(p.name)
const isAdhesive = (p: Product) => p.category === 'adhesive' || /adhesive|glue/i.test(p.name)

function groupProducts(categories: ProductCategory[], products: Product[]): Group[] {
  const withPoints = products.filter((p) => p.points && p.points > 0)
  const grout = withPoints.filter(isGrout)
  const adhesive = withPoints.filter((p) => !isGrout(p) && isAdhesive(p))
  const used = new Set([...grout, ...adhesive].map((p) => p.id))
  const image = (slug: string) => categories.find((c) => c.id === slug)?.image

  const groups: Group[] = [
    { id: 'grout', name: 'Grout', image: image('epoxy'), products: grout },
    { id: 'adhesive', name: 'Tile Adhesives', image: image('adhesive'), products: adhesive },
    ...categories.map((c) => ({
      id: c.id,
      name: c.name,
      image: c.image,
      products: withPoints.filter((p) => p.category === c.id && !used.has(p.id)),
    })),
  ]
  return groups.filter((g) => g.products.length > 0)
}

export function ProductPointsView({ categories, products }: { categories: ProductCategory[]; products: Product[] }) {
  const { formatPts } = useContractor()
  const [search, setSearch] = useState('')
  const groups = useMemo(() => groupProducts(categories, products), [categories, products])

  const term = search.trim().toLowerCase()
  const visible = term
    ? groups
        .map((g) => ({
          ...g,
          products: g.products.filter((p) => `${p.name} ${p.brand} ${g.name}`.toLowerCase().includes(term)),
        }))
        .filter((g) => g.products.length > 0)
    : groups

  return (
    <main className="flex flex-col gap-4 p-4 pb-28">
      <div className="flex items-start gap-3 rounded-2xl bg-navy p-4 text-white">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#d4a640]/20 text-[#e9c46a]">
          <Coins className="size-6" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-base font-bold">Earn points on every purchase</p>
          <p className="mt-0.5 text-[12px] leading-snug text-white/75">
            See how many points each product gives you. Points are credited when the store records your sale.
          </p>
        </div>
      </div>

      {groups.length > 0 && (
        <label className="relative block">
          <span className="sr-only">Search products</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search product or brand"
            className="h-12 w-full rounded-xl border border-border bg-white pr-4 pl-10 text-sm text-ink shadow-[0_1px_3px_rgba(28,35,64,0.06)] placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-brand"
          />
        </label>
      )}

      {groups.length === 0 && (
        <EmptyState title="Points list coming soon" description="The store has not set points for any product yet." />
      )}
      {groups.length > 0 && visible.length === 0 && <EmptyState title="No matching products" description="Try a different name." />}

      {visible.map((g) => (
        <section key={g.id} aria-labelledby={`points-${g.id}`} className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2.5">
            {g.image && (
              <span className="relative size-8 shrink-0 overflow-hidden rounded-lg bg-app-bg">
                <Image src={g.image} alt="" fill sizes="32px" className="object-cover" />
              </span>
            )}
            <h2 id={`points-${g.id}`} className="text-base font-bold text-ink">
              {g.name}
            </h2>
            <span className="ml-auto rounded-full bg-lavender px-2 py-0.5 text-[11px] font-semibold text-brand">
              {g.products.length} {g.products.length === 1 ? 'product' : 'products'}
            </span>
          </div>
          <ul className="flex flex-col overflow-hidden rounded-xl bg-white shadow-[0_1px_3px_rgba(28,35,64,0.08)]">
            {g.products.map((p) => (
              <li key={p.id} className="flex items-center gap-3 border-b border-border p-3 last:border-b-0">
                <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-app-bg">
                  <Image src={p.image ?? g.image ?? '/placeholder.svg'} alt={p.name} fill sizes="48px" className="object-cover" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-snug font-semibold text-ink">{p.name}</p>
                  {(p.brand || p.unit) && (
                    <p className="text-[12px] text-ink-muted">{[p.brand, p.unit].filter(Boolean).join(' · ')}</p>
                  )}
                  {p.scheme && (
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-lavender px-2 py-0.5 text-[11px] font-semibold text-brand">
                      <Sparkles className="size-3" aria-hidden="true" />
                      {p.scheme}
                    </span>
                  )}
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-base font-extrabold text-[#047857]">{formatPts(p.points ?? 0)}</p>
                  {p.unit && <p className="text-[11px] text-ink-muted">{p.unit}</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}
