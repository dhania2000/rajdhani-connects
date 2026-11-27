import Link from 'next/link'
import { Coins, Eye, HardHat, Search, ShieldCheck } from 'lucide-react'
import { CONTRACTOR_PAGE_SIZE, listContractors } from '@/lib/server/contractors'
import { ActionForm } from '@/components/admin/action-form'
import { FormDialog } from '@/components/admin/form-dialog'
import { CheckboxInput } from '@/components/admin/fields'
import { ContractorFields } from '@/components/admin/contractors/contractor-fields'
import { ContractorRowActions } from '@/components/admin/contractors/contractor-row-actions'
import { StoriesStrip, type Story } from '@/components/admin/dashboard/stories'
import { listProductOptions } from '@/lib/server/catalogue-admin'
import { EmptyState, fmtNumber, InitialsAvatar, PageHeader, StatusBadge } from '@/components/admin/ui'
import { cn } from '@/lib/utils'
import { createContractorAction } from '../panel-actions'

const TABS = [
  { value: '', label: 'All', short: 'All' },
  { value: 'pending_approval', label: 'Pending approval', short: 'Pending' },
  { value: 'active', label: 'Active', short: 'Active' },
  { value: 'suspended', label: 'Suspended', short: 'Suspended' },
  { value: 'inactive', label: 'Inactive', short: 'Inactive' },
]

const MEDAL: Record<number, string> = {
  1: 'bg-amber-400 text-amber-950',
  2: 'bg-slate-300 text-slate-900',
  3: 'bg-orange-300 text-orange-950',
}

export default async function ContractorsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams
  const page = Math.max(1, Number(sp.page) || 1)
  const status = sp.status ?? ''
  const q = sp.q?.trim() ?? ''
  const [{ rows, total }, allProducts, ...tabSummaries] = await Promise.all([
    listContractors({ q, status: status || undefined, page }),
    listProductOptions(),
    ...TABS.map((t) => listContractors({ status: t.value || undefined, page: 1 })),
  ])
  // Assign Points offers only the Tile Adhesive / Glue (code "adhesive") and Epoxy categories.
  const products = allProducts.filter((p) => p.categorySlug === 'adhesive' || p.categorySlug === 'epoxy' || /epoxy/i.test(p.category))
  const pages = Math.max(1, Math.ceil(total / CONTRACTOR_PAGE_SIZE))
  const href = (p: Record<string, string | number>) => {
    const params = new URLSearchParams({ ...(q && { q }), ...(status && { status }), ...Object.fromEntries(Object.entries(p).map(([k, v]) => [k, String(v)])) })
    for (const [k, v] of [...params]) if (!v) params.delete(k)
    const s = params.toString()
    return `/admin/contractors${s ? `?${s}` : ''}`
  }

  const stories: Story[] = TABS.map((t, i) => {
    const summary = tabSummaries[i]
    const sample = summary.rows[0]
    const base = { id: t.value || 'all', label: t.short, sub: `${fmtNumber(summary.total)} people`, href: href({ status: t.value, page: '' }), active: status === t.value }
    return sample ? { ...base, kind: 'person', name: sample.name, photo: sample.photo_url ?? undefined } : { ...base, kind: 'icon', icon: HardHat }
  })

  return (
    <>
      <PageHeader
        eyebrow="Contractors"
        title="Contractor Management"
        description={`${fmtNumber(tabSummaries[0].total)} contractors, ranked by points earned to date.`}
        actions={
          <FormDialog triggerLabel="Add contractor" title="Add contractor" description="The mobile number becomes the username and the first password.">
            <ActionForm action={createContractorAction} submitLabel="Create contractor">
              <ContractorFields />
              <CheckboxInput label="Activate immediately (skip approval)" name="activateNow" defaultChecked />
            </ActionForm>
          </FormDialog>
        }
      />

      <StoriesStrip title="Tap a circle to filter" stories={stories} className="" />

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
          {TABS.map((t, i) => {
            const active = status === t.value
            return (
              <Link
                key={t.value}
                href={href({ status: t.value, page: '' })}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[14px] font-semibold transition-colors',
                  active ? 'border-lux-ink bg-lux-ink text-white' : 'border-lux-line bg-lux-card text-lux-ink hover:bg-lux-gold-soft',
                )}
              >
                {t.label}
                <span className={cn('rounded-full px-2 text-[12px] font-bold tabular-nums', active ? 'bg-white/15' : 'bg-lux-canvas text-lux-muted')}>
                  {fmtNumber(tabSummaries[i].total)}
                </span>
              </Link>
            )
          })}
        </nav>
        <form className="relative w-full xl:ml-auto xl:w-80" role="search">
          {status ? <input type="hidden" name="status" value={status} /> : null}
          <label htmlFor="q" className="sr-only">
            Search contractors
          </label>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-lux-muted" aria-hidden="true" />
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Name, mobile or code"
            className="h-12 w-full rounded-full border border-lux-line bg-lux-card pl-12 pr-4 text-[15px] text-lux-ink placeholder:text-lux-muted focus:border-lux-violet focus:outline-none focus:ring-4 focus:ring-lux-violet/15"
          />
        </form>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={HardHat} title="No contractors found" description={q ? 'Try another name or a different filter.' : 'Add a contractor to get started.'} />
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {rows.map((c) => {
            const rank = Number(c.rank)
            const earned = Number(c.earned)
            const ranked = earned > 0
            return (
              <li key={c.id} className="flex min-w-0 flex-col gap-4 rounded-3xl border border-lux-line bg-lux-card p-4 shadow-[0_1px_2px_rgba(24,24,27,0.04)] transition-shadow hover:shadow-[0_10px_30px_-14px_rgba(24,24,27,0.18)] sm:p-5">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative shrink-0">
                    <span className={cn('inline-flex rounded-full', ranked && rank <= 3 && 'bg-gradient-to-tr from-lux-gold-bright via-amber-400 to-lux-violet p-[2.5px]')}>
                      <span className={cn('inline-flex rounded-full', ranked && rank <= 3 && 'bg-lux-card p-[2px]')}>
                        <InitialsAvatar name={c.name} src={c.photo_url} className="size-14 text-base" />
                      </span>
                    </span>
                    <span
                      className={cn(
                        'absolute -bottom-1 -right-1 rounded-full border-2 border-lux-card px-1.5 text-[11px] font-bold tabular-nums',
                        ranked ? (MEDAL[rank] ?? 'bg-lux-ink text-lux-gold-bright') : 'bg-stone-100 text-lux-muted',
                      )}
                      aria-label={ranked ? `Rank ${rank}` : 'Not ranked yet'}
                    >
                      {ranked ? `#${rank}` : '–'}
                    </span>
                  </div>
                  <Link href={`/admin/contractors/${c.id}`} className="min-w-0 flex-1 rounded-lg hover:text-lux-violet focus-visible:outline-2 focus-visible:outline-lux-violet">
                    <p className="flex min-w-0 items-center gap-1.5 text-[16px] font-bold text-lux-ink">
                      <span className="truncate">{c.name}</span>
                      {c.verification_status === 'verified' ? <ShieldCheck className="size-4 shrink-0 text-lux-green" aria-label="Verified" /> : null}
                    </p>
                    <p className="truncate text-[13px] text-lux-muted tabular-nums">
                      {c.mobile} &middot; {c.contractor_code}
                    </p>
                  </Link>
                  <div className="-mr-1 shrink-0">
                    <ContractorRowActions contractor={{ id: c.id, name: c.name, mobile: c.mobile }} code={c.contractor_code} products={products} />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={c.account_status} />
                  {c.area || c.city ? <span className="truncate text-[12.5px] text-lux-muted">{[c.area, c.city].filter(Boolean).join(', ')}</span> : null}
                </div>

                <div className="flex items-center justify-between gap-3 rounded-2xl bg-lux-canvas px-4 py-3">
                  <span className="flex items-center gap-2 text-[13px] font-semibold text-lux-muted">
                    <Coins className="size-4 shrink-0 text-lux-gold" aria-hidden="true" />
                    Total earned
                  </span>
                  <span className="text-right text-[20px] font-extrabold tabular-nums text-lux-ink">
                    {fmtNumber(earned)} <span className="text-[12px] font-semibold text-lux-muted">pts</span>
                  </span>
                </div>

                <Link
                  href={`/admin/contractors/${c.id}`}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-lux-line bg-lux-card px-4 text-[14px] font-bold text-lux-ink transition-colors hover:bg-lux-gold-soft"
                >
                  <Eye className="size-4" aria-hidden="true" />
                  View profile
                </Link>
              </li>
            )
          })}
        </ul>
      )}

      {pages > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 text-[14px] text-lux-muted">
          <span>
            Page {page} of {pages} &middot; {fmtNumber(total)} contractors
          </span>
          <div className="flex gap-2">
            {page > 1 ? (
              <Link href={href({ page: page - 1 })} className="inline-flex min-h-10 items-center rounded-full border border-lux-line bg-lux-card px-4 font-semibold text-lux-ink hover:bg-lux-gold-soft">
                Previous
              </Link>
            ) : null}
            {page < pages ? (
              <Link href={href({ page: page + 1 })} className="inline-flex min-h-10 items-center rounded-full border border-lux-line bg-lux-card px-4 font-semibold text-lux-ink hover:bg-lux-gold-soft">
                Next
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  )
}
