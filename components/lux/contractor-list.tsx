'use client'

import { useMemo, useState } from 'react'
import { Coins, Eye, HardHat, Plus, Search, ShieldCheck } from 'lucide-react'
import { contractors, num, statusMeta, type ContractorStatus } from '@/lib/preview/mock-data'
import { cn } from '@/lib/utils'
import { Avatar, EmptyState, LuxButton, PageTitle, Pill } from './ui'
import { StoriesStrip, type Story } from './stories'
import { BASE } from '@/lib/preview/nav'

type Filter = 'all' | ContractorStatus
const filters: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending approval' },
  { key: 'active', label: 'Active' },
  { key: 'suspended', label: 'Suspended' },
  { key: 'inactive', label: 'Inactive' },
]

export function ContractorList({ initialFilter = 'all' }: { initialFilter?: Filter }) {
  const [filter, setFilter] = useState<Filter>(initialFilter)
  const [q, setQ] = useState('')

  const ranked = useMemo(() => [...contractors].sort((a, b) => b.earned - a.earned), [])
  const rankOf = (id: number) => ranked.findIndex((c) => c.id === id) + 1

  const list = ranked.filter((c) => {
    if (filter !== 'all' && c.status !== filter) return false
    const term = q.trim().toLowerCase()
    if (!term) return true
    return c.name.toLowerCase().includes(term) || c.phone.replace(/\s/g, '').includes(term.replace(/\s/g, '')) || c.code.toLowerCase().includes(term)
  })

  const count = (f: Filter) => (f === 'all' ? contractors.length : contractors.filter((c) => c.status === f).length)

  const stories: Story[] = filters.map((f) => {
    const sample = f.key === 'all' ? ranked[0] : contractors.find((c) => c.status === f.key)
    return sample
      ? { id: f.key, kind: 'person', name: sample.name, photo: sample.photo, label: f.label.split(' ')[0], sub: `${count(f.key)} people`, onClick: () => setFilter(f.key), active: filter === f.key }
      : { id: f.key, kind: 'icon', icon: HardHat, label: f.label.split(' ')[0], sub: '0 people', onClick: () => setFilter(f.key), active: filter === f.key }
  })

  return (
    <>
      <PageTitle title="Contractors" subtitle={`${contractors.length} contractors in your programme`} actions={<LuxButton icon={Plus}>Add contractor</LuxButton>} />
      <StoriesStrip title="Tap a circle to filter" stories={stories} />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              aria-pressed={filter === f.key}
              className={cn('inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[14px] font-semibold transition-colors', filter === f.key ? 'border-lux-ink bg-lux-ink text-white' : 'border-lux-line bg-lux-card text-lux-ink hover:bg-lux-gold-soft')}
            >
              {f.label}
              <span className={cn('rounded-full px-2 text-[12px] font-bold', filter === f.key ? 'bg-white/15' : 'bg-lux-canvas text-lux-muted')}>{count(f.key)}</span>
            </button>
          ))}
        </div>
        <div className="relative lg:ml-auto lg:w-80">
          <label htmlFor="contractor-search" className="sr-only">Search contractors</label>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-lux-muted" aria-hidden="true" />
          <input
            id="contractor-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Name, phone or code"
            className="h-12 w-full rounded-full border border-lux-line bg-lux-card pl-12 pr-4 text-[15px] placeholder:text-lux-muted focus:border-lux-violet focus:outline-none focus:ring-4 focus:ring-lux-violet/15"
          />
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={HardHat} title="No contractors found" text="Try another name or tap a different filter." />
      ) : (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-3">
          {list.map((c) => {
            const meta = statusMeta[c.status]
            const rank = rankOf(c.id)
            return (
              <li key={c.id} className="flex flex-col gap-4 rounded-3xl border border-lux-line bg-lux-card p-4 shadow-[0_1px_2px_rgba(24,24,27,0.04)]">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Avatar name={c.name} photo={c.photo} size={56} ring={rank <= 3} />
                    <span className="absolute -bottom-1 -right-1 rounded-full border-2 border-lux-card bg-lux-ink px-1.5 text-[11px] font-bold text-lux-gold-bright">#{rank}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 truncate text-[16px] font-bold text-lux-ink">
                      {c.name}
                      {c.verified ? <ShieldCheck className="size-4 shrink-0 text-lux-green" aria-label="Verified" /> : null}
                    </p>
                    <p className="truncate text-[13px] text-lux-muted">{c.phone} · {c.code}</p>
                  </div>
                  <Pill tone={meta.tone}>{meta.label}</Pill>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-lux-canvas px-4 py-3">
                  <span className="flex items-center gap-2 text-[13px] font-semibold text-lux-muted"><Coins className="size-4 text-lux-gold" aria-hidden="true" />Total earned</span>
                  <span className="text-[20px] font-extrabold tabular-nums text-lux-ink">{num(c.earned)} <span className="text-[12px] font-semibold text-lux-muted">pts</span></span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <LuxButton variant="outline" icon={Eye} href={`${BASE}/contractors/${c.id}`}>View profile</LuxButton>
                  <LuxButton icon={Coins} href={`${BASE}/contractors/${c.id}#adjust`}>Assign points</LuxButton>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
