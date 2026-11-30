import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AlertTriangle, ArrowLeft, BookOpen, Coins, Gift, History, ShoppingBag, Clock, KeyRound, SlidersHorizontal } from 'lucide-react'
import { canManageContractor, getContractorDetail, type AccountStatus, type StatusAction } from '@/lib/server/contractors'
import { getContractorPerformance, listGifts } from '@/lib/server/admin-rewards'
import { ActionForm } from '@/components/admin/action-form'
import { FormDialog } from '@/components/admin/form-dialog'
import { FormGrid, SelectInput, TextInput } from '@/components/admin/fields'
import { ContractorFields } from '@/components/admin/contractors/contractor-fields'
import { ContractorAppPanels } from '@/components/admin/contractors/contractor-app-panels'
import { AssignPointsDialog } from '@/components/admin/contractors/assign-points-dialog'
import { listProductOptions } from '@/lib/server/catalogue-admin'
import { requireAdmin } from '@/lib/server/auth'
import { listAdminOptions } from '@/lib/server/admins'
import { DataTable, EmptyState, fmtCurrency, fmtDate, fmtNumber, InitialsAvatar, Panel, StatCard, StatusBadge, Td } from '@/components/admin/ui'
import {
  adjustPointsAction,
  assignGiftAction,
  contractorStatusAction,
  resetPasswordAction,
  unlockContractorAction,
  updateContractorAction,
} from '../../panel-actions'

const ACTIONS_BY_STATUS: Record<AccountStatus, { action: StatusAction; label: string; destructive?: boolean }[]> = {
  pending_approval: [
    { action: 'approve', label: 'Approve' },
    { action: 'reject', label: 'Reject', destructive: true },
  ],
  active: [
    { action: 'suspend', label: 'Suspend', destructive: true },
    { action: 'deactivate', label: 'Deactivate', destructive: true },
  ],
  suspended: [
    { action: 'reactivate', label: 'Reactivate' },
    { action: 'deactivate', label: 'Deactivate', destructive: true },
  ],
  inactive: [{ action: 'reactivate', label: 'Reactivate' }],
  archived: [{ action: 'unarchive', label: 'Unarchive' }],
}

export default async function ContractorDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: rawId } = await params
  const id = Number(rawId)
  if (!Number.isInteger(id) || id <= 0) notFound()
  const admin = await requireAdmin()
  if (!(await canManageContractor(admin, id))) notFound()
  const isSuper = admin.role === 'super_admin'
  const adminOptions = isSuper ? (await listAdminOptions()).map((a) => ({ id: Number(a.id), name: a.name, role: a.role })) : undefined
  const detail = await getContractorDetail(id)
  if (!detail) notFound()
  const { contractor: c, balance, transactions, history, redemptions } = detail

  const to = new Date().toISOString().slice(0, 10)
  const from = new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 10)
  const [perf, gifts, allProducts] = await Promise.all([getContractorPerformance(id, from, to), listGifts(), listProductOptions()])
  // Same product list as the contractors page's Assign Points: Tile Adhesive / Glue only.
  const products = allProducts.filter((p) => p.categorySlug === 'adhesive' || p.categorySlug === 'epoxy' || /epoxy/i.test(p.category))
  const assignable = gifts.filter((g) => g.status === 'active')

  return (
    <>
      <Link
        href="/admin/contractors"
        className="inline-flex min-h-10 items-center gap-2 self-start rounded-full px-3 text-[14px] font-bold text-lux-ink hover:bg-lux-gold-soft"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All contractors
      </Link>

      <section className="flex min-w-0 flex-col gap-5 rounded-3xl border border-lux-line bg-lux-card p-5 shadow-[0_1px_2px_rgba(24,24,27,0.04),0_8px_24px_-12px_rgba(24,24,27,0.08)] sm:p-6 lg:flex-row lg:items-center">
        <span className="inline-flex shrink-0 self-start rounded-full bg-gradient-to-tr from-lux-gold-bright via-amber-400 to-lux-violet p-[3px] lg:self-center">
          <span className="inline-flex rounded-full bg-lux-card p-[3px]">
            <InitialsAvatar name={c.name} src={c.photo_url} className="size-20 text-2xl" />
          </span>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-lux-gold">Contractor profile</p>
          <h1 className="mt-1 text-balance break-words text-2xl font-extrabold tracking-tight text-lux-ink sm:text-3xl">{c.name}</h1>
          <p className="mt-1 break-words text-[14px] font-semibold text-lux-muted tabular-nums">
            {c.contractor_code} &middot; {c.mobile} &middot; Joined {fmtDate(c.joining_date)}
            {c.added_by_name ? <> &middot; Added by {c.added_by_name}</> : null}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StatusBadge status={c.account_status} />
            <StatusBadge status={c.verification_status} />
            {Number(c.locked) ? <StatusBadge status="suspended" /> : null}
            {Number(c.must_change_password) ? <span className="text-[12.5px] text-lux-muted">Must change password on next login</span> : null}
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <FormDialog triggerLabel="Edit details" title="Edit contractor" variant="edit">
            <ActionForm action={updateContractorAction} submitLabel="Save changes">
              <input type="hidden" name="id" value={c.id} />
              <ContractorFields c={c} admins={adminOptions} defaultAddedBy={c.added_by_admin_id} />
            </ActionForm>
          </FormDialog>
          <AssignPointsDialog contractor={{ id: c.id, name: c.name, mobile: c.mobile }} products={products} />
        </div>
      </section>

      {c.reset_requested_at ? (
        <div role="status" className="flex flex-col gap-3 rounded-3xl border border-lux-amber/25 bg-lux-amber-soft p-4 sm:flex-row sm:items-center">
          <AlertTriangle className="size-7 shrink-0 text-lux-amber" aria-hidden="true" />
          <p className="flex-1 text-pretty text-[15px] text-lux-ink">
            <span className="font-bold">Password reset requested</span> on {fmtDate(c.reset_requested_at)}. Use{' '}
            <span className="font-bold">Change password</span> in Account actions to set a new password or reset it to the registered mobile number.
          </p>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard label="Available points" value={fmtNumber(balance.available)} icon={Coins} tone="green" hint={`${fmtNumber(balance.pending)} pending`} />
        <StatCard label="Total earned" value={fmtNumber(balance.total_earned)} icon={Gift} tone="gold" hint={`${fmtNumber(balance.redeemed)} redeemed`} />
        <StatCard label="Sales (30 days)" value={fmtNumber(perf.sales)} icon={ShoppingBag} hint={fmtCurrency(perf.salesValue)} />
        <StatCard label="Awaiting review" value={fmtNumber(perf.pending)} icon={Clock} tone="amber" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Panel icon={KeyRound} title="Account actions" description="Status changes are logged and suspending signs the contractor out.">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              {ACTIONS_BY_STATUS[c.account_status].map((a) => (
                <ActionForm key={a.action} action={contractorStatusAction} submitLabel={a.label} submitVariant={a.destructive ? 'destructive' : 'default'} inline>
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="action" value={a.action} />
                </ActionForm>
              ))}
              {c.verification_status !== 'verified' && c.account_status !== 'pending_approval' ? (
                <ActionForm action={contractorStatusAction} submitLabel="Mark verified" submitVariant="outline" inline>
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="action" value="verify" />
                </ActionForm>
              ) : null}
              <FormDialog
                triggerLabel="Change password"
                title={`Change password for ${c.name}`}
                description="Type a new password, or leave it empty to reset it to the registered mobile number. The contractor is signed out on every phone."
                variant="edit"
              >
                <ActionForm action={resetPasswordAction} submitLabel="Save password">
                  <input type="hidden" name="id" value={c.id} />
                  <TextInput
                    label="New password"
                    name="newPassword"
                    type="text"
                    autoComplete="off"
                    spellCheck={false}
                    maxLength={72}
                    placeholder={`Leave empty to use ${c.mobile}`}
                    hint="Visible on purpose so you can share it with the contractor. Empty = mobile number, which they must change at next login."
                  />
                </ActionForm>
              </FormDialog>
              {Number(c.locked) ? (
                <ActionForm action={unlockContractorAction} submitLabel="Unlock account" submitVariant="outline" inline>
                  <input type="hidden" name="id" value={c.id} />
                </ActionForm>
              ) : null}
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
              <dt className="text-ink-muted">Username</dt>
              <dd className="font-mono">{c.username}</dd>
              <dt className="text-ink-muted">Last login</dt>
              <dd>{c.last_login_at ? fmtDate(c.last_login_at) : 'Never'}</dd>
              <dt className="text-ink-muted">Address</dt>
              <dd>{[c.address, c.area, c.city, c.state, c.pin_code].filter(Boolean).join(', ') || '\u2014'}</dd>
            </dl>
          </div>
        </Panel>

        <Panel icon={SlidersHorizontal} title="Adjust points" description="Manual credits and debits post to the ledger with your name and reason.">
          <ActionForm action={adjustPointsAction} submitLabel="Post adjustment">
            <input type="hidden" name="id" value={c.id} />
            <input type="hidden" name="idempotencyKey" value={crypto.randomUUID()} />
            <FormGrid>
              <SelectInput label="Type" name="direction" options={[{ value: 'credit', label: 'Credit (add)' }, { value: 'debit', label: 'Debit (remove)' }]} />
              <SelectInput label="Currency" name="currency" options={[{ value: 'points', label: 'Points' }, { value: 'tokens', label: 'Tokens' }]} />
              <TextInput label="Amount" name="amount" type="number" min={1} required />
              <TextInput label="Reason" name="reason" required minLength={5} />
            </FormGrid>
          </ActionForm>
        </Panel>
      </div>

      <Panel icon={Gift} title="Assign a gift" description="Reserves stock and creates an approved claim for this contractor.">
        {assignable.length === 0 ? (
          <EmptyState title="No active gifts" description="Add gifts in Rewards Engine first." />
        ) : (
          <ActionForm action={assignGiftAction} submitLabel="Assign gift" inline>
            <input type="hidden" name="id" value={c.id} />
            <SelectInput label="Gift" name="giftId" className="min-w-56 flex-1" options={assignable.map((g) => ({ value: g.id, label: `${g.name} (${fmtNumber(g.required_points)} pts)` }))} />
            <TextInput label="Note" name="note" className="min-w-56 flex-1" placeholder="Reason for assignment" />
          </ActionForm>
        )}
      </Panel>

      <ContractorAppPanels contractorId={c.id} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Panel icon={BookOpen} title="Ledger">
          {transactions.length === 0 ? (
            <EmptyState title="No transactions yet" />
          ) : (
            <DataTable head={['Date', 'Type', 'Amount', 'Balance', 'Reason']}>
              {transactions.map((t) => (
                <tr key={t.id}>
                  <Td>{fmtDate(t.created_at)}</Td>
                  <Td className="capitalize">{t.entry_type.replace(/_/g, ' ')}</Td>
                  <Td className={Number(t.amount) < 0 ? 'tabular-nums text-red-700' : 'tabular-nums text-emerald-700'}>{fmtNumber(t.amount)}</Td>
                  <Td className="tabular-nums">{fmtNumber(t.available_after)}</Td>
                  <Td className="text-ink-muted">{t.reason ?? '\u2014'}</Td>
                </tr>
              ))}
            </DataTable>
          )}
        </Panel>

        <div className="flex flex-col gap-6">
          <Panel icon={Gift} title="Gift claims">
            {redemptions.length === 0 ? (
              <EmptyState title="No claims yet" />
            ) : (
              <ul className="flex flex-col divide-y divide-border">
                {redemptions.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <div>
                      <p className="font-medium text-ink">{r.gift_name}</p>
                      <p className="text-xs text-ink-muted">
                        {r.claim_code} &middot; {fmtNumber(r.required_points)} pts &middot; {fmtDate(r.created_at)}
                      </p>
                    </div>
                    <StatusBadge status={r.status} />
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel icon={History} title="Account history">
            {history.length === 0 ? (
              <EmptyState title="No history yet" />
            ) : (
              <ul className="flex flex-col divide-y divide-border">
                {history.map((h) => (
                  <li key={h.id} className="py-2.5 text-sm">
                    <p className="capitalize text-ink">
                      {h.action.replace(/_/g, ' ')}
                      {h.admin_name ? <span className="text-ink-muted"> by {h.admin_name}</span> : null}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {fmtDate(h.created_at)}
                      {h.note ? ` \u00B7 ${h.note}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </>
  )
}
