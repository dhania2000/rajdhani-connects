import Link from 'next/link'
import { CheckCircle2, XCircle } from 'lucide-react'
import { listRedemptions, redemptionGroupOf } from '@/lib/server/admin-rewards'
import { EmptyState, fmtDate, fmtNumber, InitialsAvatar } from '@/components/admin/ui'
import { ClaimQuickButton } from './claim-quick-button'
import { DeliveryPhotoUpload } from './delivery-photo-upload'
import { cn } from '@/lib/utils'

const FILTERS = [
  { value: '', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'deleted', label: 'Deleted' },
]

type Claim = Awaited<ReturnType<typeof listRedemptions>>[number]

export async function RedemptionsTab({ status = '' }: { status?: string }) {
  const rows = await listRedemptions(status || undefined)

  return (
    <section className="flex flex-col gap-4">
      <nav aria-label="Filter claims" className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f.value}
            href={`/admin/rewards-engine/redemptions${f.value ? `?status=${f.value}` : ''}`}
            aria-current={status === f.value ? 'page' : undefined}
            className={cn(
              'rounded-full px-4 py-1.5 text-sm font-semibold',
              status === f.value ? 'bg-ink text-white' : 'bg-white text-ink-muted ring-1 ring-border hover:text-ink',
            )}
          >
            {f.label}
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <EmptyState title="No gift requests here" />
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {rows.map((r) => (
            <ClaimCard key={r.id} claim={r} />
          ))}
        </ul>
      )}
    </section>
  )
}

function ClaimCard({ claim: r }: { claim: Claim }) {
  const group = redemptionGroupOf(r.status)

  return (
    <li className="overflow-hidden rounded-2xl border border-border bg-white">
      {group === 'new' ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
          <p className="text-sm text-ink">
            <span className="font-semibold">{r.contractor_name}</span> wants to claim{' '}
            <span className="font-semibold">{r.gift_name}</span>
          </p>
          <div className="flex gap-2">
            <ClaimQuickButton id={r.id} step="confirm" />
            <ClaimQuickButton id={r.id} step="delete" />
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-4 p-4">
        <div className="flex items-center gap-4">
          <InitialsAvatar name={r.contractor_name} src={r.contractor_photo} className="size-16 text-lg" />
          <div className="min-w-0 flex-1">
            <Link href={`/admin/contractors/${r.contractor_id}`} className="block truncate text-base font-semibold text-ink hover:text-brand">
              {r.contractor_name}
            </Link>
            <p className="truncate text-xs text-ink-muted">
              {r.contractor_mobile}
              {r.contractor_code ? ` · ${r.contractor_code}` : ''}
              {r.contractor_city ? ` · ${r.contractor_city}` : ''}
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-3 gap-2 text-center">
          <Stat label="Gift" value={r.gift_name} />
          <Stat label="Points" value={fmtNumber(r.required_points)} />
          <Stat label="Requested" value={fmtDate(r.created_at)} />
        </dl>

        {group === 'confirmed' ? <ClaimQuickButton id={r.id} step="deliver" /> : null}

        {group === 'delivered' ? (
          <p className="flex items-center justify-center gap-2 rounded-lg bg-success/10 py-2.5 text-sm font-semibold text-success">
            <CheckCircle2 className="size-4" aria-hidden="true" />
            Delivered{r.delivered_at ? ` on ${fmtDate(r.delivered_at)}` : ''}
          </p>
        ) : null}

        {group === 'delivered' ? (
          <DeliveryPhotoUpload contractor={{ id: r.contractor_id, name: r.contractor_name }} giftName={r.gift_name} />
        ) : null}

        {group === 'deleted' ? (
          <p className="flex items-center justify-center gap-2 rounded-lg bg-app-bg py-2.5 text-sm font-semibold text-ink-muted">
            <XCircle className="size-4" aria-hidden="true" />
            Deleted
          </p>
        ) : null}
      </div>
    </li>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dd className="truncate text-sm font-semibold text-ink">{value}</dd>
      <dt className="text-xs text-ink-muted">{label}</dt>
    </div>
  )
}
