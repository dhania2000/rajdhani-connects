'use server'

import { revalidatePath } from 'next/cache'
import type { z } from 'zod'
import { requireAdmin } from '@/lib/server/auth'
import { InsufficientBalanceError } from '@/lib/server/ledger'
import { passwordPolicyError } from '@/lib/server/passwords'
import { completeCartRequest, saveCartRequestItems, setCartRequestStatus, type CartLineEdit } from '@/lib/server/enquiries'
import { isUploadedFile, saveImageUpload } from '@/lib/server/media'
import { referralSettingsSchema, saveReferralSettings } from '@/lib/server/referrals'
import { addContractorPhoto, deleteContractorPhoto, finishContractorPhotoUpload, listContractorPhotos, photoOwner, type ContractorPhoto } from '@/lib/server/contractor-photos'
import {
  adjustContractorPoints,
  bulkAdjustContractorPoints,
  bulkAdjustmentSchema,
  adjustmentSchema,
  canManageContractor,
  changeContractorStatus,
  contractorDetailsSchema,
  createContractor,
  createContractorSchema,
  deleteContractor,
  resetContractorPassword,
  setContractorPhoto,
  unlockContractor,
  updateContractorDetails,
  type IssuedCredentials,
  type StatusAction,
} from '@/lib/server/contractors'
import {
  activitySchema,
  approveActivity,
  createActivity,
  recordSaleReturn,
  saleReturnSchema,
  updateActivity,
  createRule,
  rejectActivity,
  reverseActivity,
  ruleSchema,
  setRuleStatus,
  updateRule,
} from '@/lib/server/rewards-engine'
import {
  appContentSchema,
  archiveGift,
  assignGift,
  broadcastSchema,
  giftSchema,
  offerSchema,
  QUICK_ACTION_KEYS,
  saveAppContent,
  saveGift,
  saveOffer,
  setOfferStatus,
  sendBroadcast,
  transitionRedemption,
  type RedemptionStatus,
} from '@/lib/server/admin-rewards'
import {
  accountEntrySchema,
  categorySchema,
  productLabels,
  slugify,
  productSchema,
  saveAccountEntry,
  saveCategory,
  saveProduct,
  saveTarget,
  targetSchema,
} from '@/lib/server/catalogue-admin'
import { createAdmin, createAdminSchema, isActiveAdmin, setAdminStatus, updateAdmin, updateAdminSchema, updateOwnProfile } from '@/lib/server/admins'
import type { AdminSession } from '@/lib/server/auth'
import {
  DELETABLE_ENTITIES,
  deleteRecord,
  notificationEditSchema,
  updateNotification,
  type DeletableEntity,
} from '@/lib/server/record-deletes'

export interface AdminActionState {
  ok?: boolean
  error?: string
  message?: string
  credentials?: IssuedCredentials
}

type Result = { ok: true } | { ok: false; error: string }

function entries(fd: FormData) {
  const obj: Record<string, string> = {}
  for (const [k, v] of fd.entries()) if (typeof v === 'string') obj[k] = v
  return obj
}

function parse<T extends z.ZodTypeAny>(schema: T, data: unknown): { data: z.infer<T> } | { error: string } {
  const r = schema.safeParse(data)
  return r.success ? { data: r.data } : { error: r.error.issues[0]?.message ?? 'Please check the form.' }
}

async function uploadImage(fd: FormData, key: string, adminId: number) {
  const file = fd.get(key)
  if (!isUploadedFile(file)) return null
  const r = await saveImageUpload(file, adminId)
  return r.ok ? { url: r.url } : { error: r.error }
}

function idOf(fd: FormData, key = 'id') {
  const n = Number(fd.get(key))
  return Number.isInteger(n) && n > 0 ? n : null
}

function done(result: Result | { ok: boolean; error?: string }, message: string): AdminActionState {
  revalidatePath('/admin', 'layout')
  return result.ok ? { ok: true, message } : { error: (result as { error?: string }).error ?? 'Something went wrong.' }
}

// Contractors ----------------------------------------------------------------

const NOT_YOURS = 'You can only manage contractors added by you.'

/** Signed-in admin, if they may manage this contractor (super admins manage all). */
async function adminFor(contractorId: number | null): Promise<AdminSession | null> {
  const admin = await requireAdmin()
  if (!contractorId) return null
  return (await canManageContractor(admin, contractorId)) ? admin : null
}

/** "Added By" from a form: super admins choose any active admin; other admins always own what they add. */
async function addedByFrom(admin: AdminSession, fd: FormData): Promise<number | { error: string }> {
  if (admin.role !== 'super_admin') return admin.adminId
  const chosen = idOf(fd, 'addedByAdminId')
  if (!chosen) return admin.adminId
  return (await isActiveAdmin(chosen)) ? chosen : { error: 'Choose a valid admin for Added By.' }
}

export async function createContractorAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const parsed = parse(createContractorSchema, { ...entries(fd), activateNow: fd.get('activateNow') === 'on' })
  if ('error' in parsed) return { error: parsed.error }
  const addedBy = await addedByFrom(admin, fd)
  if (typeof addedBy !== 'number') return addedBy
  const result = await createContractor(admin, parsed.data, addedBy)
  if (!result.ok) return { error: result.error }
  revalidatePath('/admin', 'layout')
  return { ok: true, message: 'Contractor created.', credentials: result.credentials }
}

export async function updateContractorAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const id = idOf(fd)
  const admin = await adminFor(id)
  if (!id || !admin) return { error: id ? NOT_YOURS : 'Contractor not found.' }
  const parsed = parse(contractorDetailsSchema, entries(fd))
  if ('error' in parsed) return { error: parsed.error }
  let addedBy: number | undefined
  if (admin.role === 'super_admin' && fd.has('addedByAdminId')) {
    const chosen = await addedByFrom(admin, fd)
    if (typeof chosen !== 'number') return chosen
    addedBy = chosen
  }
  return done(await updateContractorDetails(admin, id, parsed.data, addedBy), 'Details saved.')
}

const STATUS_ACTIONS: StatusAction[] = ['approve', 'verify', 'reject', 'suspend', 'reactivate', 'deactivate', 'archive', 'unarchive']

export async function deleteContractorAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const id = idOf(fd)
  const admin = await adminFor(id)
  if (!id || !admin) return { error: id ? NOT_YOURS : 'Contractor not found.' }
  return done(await deleteContractor(admin, id), 'Contractor deleted.')
}

export async function contractorPhotoAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const id = idOf(fd)
  const admin = await adminFor(id)
  if (!id || !admin) return { error: id ? NOT_YOURS : 'Contractor not found.' }
  if (fd.get('remove') === '1') return done(await setContractorPhoto({ type: 'admin', id: admin.adminId }, id, null), 'Photo removed.')
  const upload = await uploadImage(fd, 'photoFile', admin.adminId)
  if (!upload) return { error: 'Choose an image to upload.' }
  if ('error' in upload) return { error: upload.error }
  return done(await setContractorPhoto({ type: 'admin', id: admin.adminId }, id, upload.url), 'Photo updated.')
}

export async function deleteRecordAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const id = idOf(fd)
  const entity = String(fd.get('entity')) as DeletableEntity
  if (!id || !DELETABLE_ENTITIES.includes(entity)) return { error: 'Invalid request.' }
  return done(await deleteRecord(admin, entity, id), 'Deleted.')
}

export async function updateNotificationAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const id = idOf(fd)
  if (!id) return { error: 'Notification not found.' }
  const parsed = parse(notificationEditSchema, entries(fd))
  if ('error' in parsed) return { error: parsed.error }
  return done(await updateNotification(admin, id, parsed.data), 'Notification updated.')
}

export async function contractorStatusAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const id = idOf(fd)
  const admin = await adminFor(id)
  if (!id || !admin) return { error: id ? NOT_YOURS : 'Contractor not found.' }
  const action = String(fd.get('action')) as StatusAction
  if (!id || !STATUS_ACTIONS.includes(action)) return { error: 'Invalid request.' }
  const note = String(fd.get('note') ?? '').trim() || null
  return done(await changeContractorStatus(admin, id, action, note), 'Status updated.')
}

export async function resetPasswordAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const id = idOf(fd)
  const admin = await adminFor(id)
  if (!id || !admin) return { error: id ? NOT_YOURS : 'Contractor not found.' }
  const newPassword = String(fd.get('newPassword') ?? '')
  if (newPassword) {
    if (newPassword.trim() !== newPassword) return { error: 'The password cannot start or end with a space.' }
    if (newPassword.length < 4) return { error: 'Use at least 4 characters for the new password.' }
    const policy = passwordPolicyError(newPassword)
    if (policy) return { error: policy }
  }
  const result = await resetContractorPassword(admin, id, newPassword || undefined)
  if (!result.ok) return { error: result.error }
  revalidatePath('/admin', 'layout')
  return {
    ok: true,
    message: newPassword ? 'New password saved. The contractor was signed out everywhere.' : 'Password reset to the mobile number. All sessions were signed out.',
    credentials: result.credentials,
  }
}

export async function unlockContractorAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const id = idOf(fd)
  const admin = await adminFor(id)
  if (!id || !admin) return { error: id ? NOT_YOURS : 'Contractor not found.' }
  return done(await unlockContractor(admin, id), 'Account unlocked.')
}

/** Contractor list "Assign Points": Add Points or Bonus Points, optionally for a catalogue product. */
export async function assignPointsAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const id = idOf(fd)
  const admin = await adminFor(id)
  if (!id || !admin) return { error: id ? NOT_YOURS : 'Contractor not found.' }
  const points = Number(fd.get('points'))
  if (!Number.isInteger(points) || points < 1 || points > 10_000_000) return { error: 'Enter whole points of 1 or more.' }
  const type = String(fd.get('pointType')) === 'bonus' ? 'Bonus Points' : 'Add Points'
  // Products picked in the dialog: qty_<productId> = quantity.
  const picked: { id: number; qty: number }[] = []
  for (const [k, v] of fd.entries()) {
    const m = /^qty_(\d+)$/.exec(k)
    const qty = Number(v)
    if (m && Number.isFinite(qty) && qty > 0) picked.push({ id: Number(m[1]), qty })
  }
  const labels = await productLabels(picked.map((p) => p.id))
  const items = picked.filter((p) => labels.has(p.id)).map((p) => `${p.qty.toLocaleString('en-IN')} × ${labels.get(p.id)}`)
  const note = String(fd.get('note') ?? '').trim().slice(0, 200)
  const reason = [items.length ? `${type}: ${items.join(', ')}` : type, note].filter(Boolean).join(' - ').slice(0, 255)
  const key = String(fd.get('idempotencyKey') ?? '')
  if (!/^[0-9a-f-]{36}$/i.test(key)) return { error: 'Please reopen the form and try again.' }
  const result = await adjustContractorPoints(admin, id, { direction: 'credit', currency: 'points', amount: points, reason, idempotencyKey: key })
  return done(result, `${points.toLocaleString('en-IN')} points assigned (${type}).`)
}

export async function adjustPointsAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const id = idOf(fd)
  if (!id) return { error: 'Contractor not found.' }
  const parsed = parse(adjustmentSchema, entries(fd))
  if ('error' in parsed) return { error: parsed.error }
  return done(await adjustContractorPoints(admin, id, parsed.data), 'Balance adjusted.')
}

export async function bulkAdjustPointsAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const parsed = parse(bulkAdjustmentSchema, entries(fd))
  if ('error' in parsed) return { error: parsed.error }
  const ids = fd
    .getAll('contractorIds')
    .map((v) => Number(v))
    .filter((n) => Number.isInteger(n) && n > 0)
  const result = await bulkAdjustContractorPoints(admin, parsed.data, ids)
  revalidatePath('/admin', 'layout')
  if (!result.ok) return { error: result.error }
  const verb = parsed.data.direction === 'credit' ? 'Assigned to' : 'Deducted from'
  const base = `${verb} ${result.applied} contractor(s).`
  if (result.skipped.length === 0) return { ok: true, message: base }
  const names = result.skipped.slice(0, 5).map((s) => `${s.name} (${s.error})`).join(', ')
  const more = result.skipped.length > 5 ? ` and ${result.skipped.length - 5} more` : ''
  return result.applied > 0
    ? { ok: true, message: `${base} Skipped ${result.skipped.length}: ${names}${more}.` }
    : { error: `Nothing was posted. Skipped ${result.skipped.length}: ${names}${more}.` }
}

export async function assignGiftAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const id = idOf(fd)
  const admin = await adminFor(id)
  if (!id || !admin) return { error: id ? NOT_YOURS : 'Contractor not found.' }
  const giftId = idOf(fd, 'giftId')
  if (!id || !giftId) return { error: 'Select a gift.' }
  const note = String(fd.get('note') ?? '').trim()
  return done(await assignGift(admin, id, giftId, note || 'Assigned by admin'), 'Gift assigned.')
}

// Rules ------------------------------------------------------------------------

export async function saveRuleAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const parsed = parse(ruleSchema, entries(fd))
  if ('error' in parsed) return { error: parsed.error }
  const id = idOf(fd)
  const result = id ? await updateRule(admin, id, parsed.data) : await createRule(admin, parsed.data)
  return done(result, id ? 'Rule updated (new version created).' : 'Rule created.')
}

export async function ruleStatusAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const id = idOf(fd)
  const status = String(fd.get('status'))
  if (!id || !['active', 'inactive', 'archived'].includes(status)) return { error: 'Invalid request.' }
  return done(await setRuleStatus(admin, id, status as 'active' | 'inactive' | 'archived'), `Rule ${status}.`)
}

// Activities -------------------------------------------------------------------

export async function createActivityAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const parsed = parse(activitySchema, entries(fd))
  if ('error' in parsed) return { error: parsed.error }
  const approveNow = fd.get('approveNow') === 'on'
  return done(await createActivity(admin, parsed.data, approveNow), approveNow ? 'Sale recorded and rewards credited.' : 'Sale recorded for review.')
}

export async function activityDecisionAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const id = idOf(fd)
  const decision = String(fd.get('decision'))
  const reason = String(fd.get('reason') ?? '').trim()
  if (!id) return { error: 'Activity not found.' }
  if (decision === 'approve') return done(await approveActivity(admin, id), 'Approved and rewards credited.')
  if (reason.length < 3) return { error: 'Enter a reason.' }
  if (decision === 'reject') return done(await rejectActivity(admin, id, reason), 'Activity rejected.')
  if (decision === 'reverse') return done(await reverseActivity(admin, id, reason), 'Activity reversed.')
  return { error: 'Invalid request.' }
}

// Gifts & claims -------------------------------------------------------------

export async function saveGiftAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const parsed = parse(giftSchema, entries(fd))
  if ('error' in parsed) return { error: parsed.error }
  const upload = await uploadImage(fd, 'imageFile', admin.adminId)
  if (upload && 'error' in upload) return { error: upload.error }
  if (upload) parsed.data.imageUrl = upload.url
  const id = idOf(fd)
  return done(await saveGift(admin, id, parsed.data), id ? 'Gift updated.' : 'Gift added.')
}

export async function archiveGiftAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const id = idOf(fd)
  if (!id) return { error: 'Gift not found.' }
  return done(await archiveGift(admin, id), 'Gift archived.')
}

const REDEMPTION_STATUSES: RedemptionStatus[] = ['under_review', 'approved', 'rejected', 'ready_for_handover', 'delivered', 'completed', 'cancelled']

const QUICK_REDEMPTION_STEPS = {
  confirm: { to: 'approved', message: 'Claim confirmed.' },
  delete: { to: 'rejected', message: 'Claim deleted. Points returned to the contractor.' },
  deliver: { to: 'delivered', message: 'Marked as delivered.' },
} as const satisfies Record<string, { to: RedemptionStatus; message: string }>

export async function quickRedemptionAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const id = idOf(fd)
  const step = QUICK_REDEMPTION_STEPS[String(fd.get('step')) as keyof typeof QUICK_REDEMPTION_STEPS]
  if (!id || !step) return { error: 'Choose an action.' }
  const note = step.to === 'rejected' ? 'Request declined by the store.' : null
  try {
    return done(await transitionRedemption(admin, id, step.to, note, null), step.message)
  } catch (error) {
    console.error(`Redemption ${id} -> ${step.to} failed`, error)
    if (error instanceof InsufficientBalanceError || /balance negative/i.test(String((error as Error)?.message))) {
      return { error: "The contractor's reserved points don't cover this claim. Check their balance, then try again." }
    }
    return { error: 'Could not update this claim. Reload the page and try again.' }
  }
}

export async function redemptionAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const id = idOf(fd)
  const to = String(fd.get('to')) as RedemptionStatus
  if (!id || !REDEMPTION_STATUSES.includes(to)) return { error: 'Choose the next status.' }
  const note = String(fd.get('note') ?? '').trim() || null
  const ref = String(fd.get('handoverReference') ?? '').trim() || null
  if (to === 'rejected' && !note) return { error: 'Add a rejection reason for the contractor.' }
  try {
    return done(await transitionRedemption(admin, id, to, note, ref), 'Claim updated.')
  } catch (error) {
    // Surface the cause to the admin instead of crashing the page; full details go to the server log.
    console.error(`Redemption ${id} -> ${to} failed`, error)
    if (error instanceof InsufficientBalanceError || /balance negative/i.test(String((error as Error)?.message))) {
      return { error: "The contractor's reserved points don't cover this claim. Check their balance under Points & Tokens, then try again." }
    }
    return { error: `Could not update this claim: ${(error as Error)?.message ?? 'unknown error'}` }
  }
}

// Offers, notifications, content -----------------------------------------------

export async function saveOfferAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const parsed = parse(offerSchema, entries(fd))
  if ('error' in parsed) return { error: parsed.error }
  const upload = await uploadImage(fd, 'bannerFile', admin.adminId)
  if (upload && 'error' in upload) return { error: upload.error }
  if (upload) parsed.data.bannerUrl = upload.url
  const id = idOf(fd)
  return done(await saveOffer(admin, id, parsed.data), id ? 'Offer updated.' : 'Offer created.')
}

export async function offerStatusAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const id = idOf(fd)
  const status = String(fd.get('status'))
  if (!id || (status !== 'draft' && status !== 'published')) return { error: 'Invalid request.' }
  return done(
    await setOfferStatus(admin, id, status),
    status === 'published' ? 'Offer published. Contractors can see it now.' : 'Offer moved to draft and hidden from contractors.',
  )
}

export async function broadcastAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const parsed = parse(broadcastSchema, entries(fd))
  if ('error' in parsed) return { error: parsed.error }
  const result = await sendBroadcast(admin, parsed.data)
  revalidatePath('/admin', 'layout')
  return { ok: true, message: `Notification sent to ${result.recipients} contractor(s).` }
}

export async function saveAppContentAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const raw = entries(fd)
  const logo = await uploadImage(fd, 'logoFile', admin.adminId)
  if (logo && 'error' in logo) return { error: logo.error }
  if (logo) raw.logoUrl = logo.url
  const parsed = parse(appContentSchema, {
    ...raw,
    quickActions: QUICK_ACTION_KEYS.map((key) => ({
      key,
      title: raw[`qa_${key}_title`] ?? '',
      subtitle: raw[`qa_${key}_subtitle`] ?? '',
      visible: raw[`qa_${key}_visible`] === 'on',
    })),
  })
  if ('error' in parsed) return { error: parsed.error }
  const result = await saveAppContent(admin, parsed.data)
  // The logo shows on every page (both panels, favicon, phone icons), so refresh everything.
  revalidatePath('/', 'layout')
  return done(result, 'Contractor app content saved.')
}

export async function saveReferralSettingsAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const parsed = parse(referralSettingsSchema, { ...entries(fd), enabled: fd.get('enabled') === 'on' })
  if ('error' in parsed) return { error: parsed.error }
  const result = await saveReferralSettings(admin, parsed.data)
  revalidatePath('/contractor', 'layout')
  return done(result, 'Referral settings saved.')
}

// Product catalogue -----------------------------------------------------------

export async function saveCategoryAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const raw = entries(fd)
  if (!raw.slug?.trim()) raw.slug = slugify(raw.name ?? '')
  const parsed = parse(categorySchema, raw)
  if ('error' in parsed) return { error: parsed.error }
  const upload = await uploadImage(fd, 'imageFile', admin.adminId)
  if (upload && 'error' in upload) return { error: upload.error }
  if (upload) parsed.data.imageUrl = upload.url
  const id = idOf(fd)
  return done(await saveCategory(admin, id, parsed.data), id ? 'Category updated.' : 'Category added.')
}

export async function saveProductAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const parsed = parse(productSchema, entries(fd))
  if ('error' in parsed) return { error: parsed.error }
  const upload = await uploadImage(fd, 'imageFile', admin.adminId)
  if (upload && 'error' in upload) return { error: upload.error }
  if (upload) parsed.data.imageUrl = upload.url
  const texture = await uploadImage(fd, 'textureFile', admin.adminId)
  if (texture && 'error' in texture) return { error: texture.error }
  if (texture) parsed.data.textureUrl = texture.url
  const id = idOf(fd)
  return done(await saveProduct(admin, id, parsed.data), id ? 'Product updated.' : 'Product added.')
}

// Contractor targets & account ledger ------------------------------------------

export async function saveTargetAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const contractorId = idOf(fd, 'contractorId')
  const admin = await adminFor(contractorId)
  if (!contractorId || !admin) return { error: contractorId ? NOT_YOURS : 'Contractor not found.' }
  const parsed = parse(targetSchema, entries(fd))
  if ('error' in parsed) return { error: parsed.error }
  const id = idOf(fd)
  return done(await saveTarget(admin, contractorId, id, parsed.data), id ? 'Target updated.' : 'Target added.')
}

export async function saveAccountEntryAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const contractorId = idOf(fd, 'contractorId')
  const admin = await adminFor(contractorId)
  if (!contractorId || !admin) return { error: contractorId ? NOT_YOURS : 'Contractor not found.' }
  const parsed = parse(accountEntrySchema, entries(fd))
  if ('error' in parsed) return { error: parsed.error }
  const id = idOf(fd)
  return done(await saveAccountEntry(admin, contractorId, id, parsed.data), id ? 'Entry updated.' : 'Entry added.')
}

// Contractor cart requests ------------------------------------------------------

export async function cartRequestStatusAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const id = idOf(fd)
  if (!id) return { error: 'Request not found.' }
  const intent = String(fd.get('intent') ?? '')
  const note = String(fd.get('note') ?? '').trim().slice(0, 500) || null

  // Item edits: qty_<itemId> (0 removes it) and optional amount_<itemId>.
  const lines: CartLineEdit[] = []
  for (const [key, value] of fd.entries()) {
    const m = /^qty_(\d+)$/.exec(key)
    if (!m) continue
    const quantity = Number(value)
    if (!Number.isFinite(quantity) || quantity < 0) return { error: 'Quantities must be 0 or more.' }
    const rawAmount = String(fd.get(`amount_${m[1]}`) ?? '').trim()
    const amount = rawAmount === '' ? null : Number(rawAmount)
    if (amount !== null && (!Number.isFinite(amount) || amount < 0)) return { error: 'Amounts must be 0 or more.' }
    lines.push({ itemId: Number(m[1]), quantity, amount })
  }

  if (intent === 'complete') {
    const r = await completeCartRequest(admin, id, lines, note)
    revalidatePath('/admin', 'layout')
    if (!r.ok) return { error: r.error }
    return { ok: true, message: `Completed: ${r.sales} sale(s) added to Sales and ${r.points.toLocaleString('en-IN')} points credited.` }
  }
  if (intent === 'save' || intent === 'contacted') {
    const saved = await saveCartRequestItems(admin, id, lines, note)
    if (!saved.ok || intent === 'save') return done(saved, 'Changes saved.')
    return done(await setCartRequestStatus(admin, id, 'contacted', null), 'Changes saved and marked as contacted. The contractor has been notified.')
  }
  if (intent === 'cancelled' || intent === 'new') {
    return done(await setCartRequestStatus(admin, id, intent, note), 'Request updated. The contractor has been notified.')
  }
  return { error: 'Choose what to do.' }
}

// Sale edits & returns ------------------------------------------------------------

export async function updateActivityAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const id = idOf(fd)
  if (!id) return { error: 'Sale not found.' }
  const parsed = parse(activitySchema, entries(fd))
  if ('error' in parsed) return { error: parsed.error }
  return done(await updateActivity(admin, id, parsed.data), 'Sale updated.')
}

export async function saleReturnAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const id = idOf(fd)
  if (!id) return { error: 'Sale not found.' }
  const parsed = parse(saleReturnSchema, entries(fd))
  if ('error' in parsed) return { error: parsed.error }
  const r = await recordSaleReturn(admin, id, parsed.data)
  if (!r.ok) return { error: r.error }
  return done(r, `Return recorded. ${r.points.toLocaleString('en-IN')} points deducted from the contractor.`)
}

// Contractor gallery photos ------------------------------------------------------

const PHOTO_DATE = /^\d{4}-\d{2}-\d{2}$/

/** Today in India (YYYY-MM-DD), used when the browser sends no usable date. */
function todayIst() {
  return new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10)
}

export async function listContractorPhotosAction(contractorId: number): Promise<ContractorPhoto[]> {
  if (!Number.isInteger(contractorId) || contractorId <= 0) return []
  if (!(await adminFor(contractorId))) return []
  return listContractorPhotos(contractorId)
}

/** Uploads one photo (the dialog calls this once per photo). */
export async function uploadContractorPhotoAction(fd: FormData): Promise<{ ok: true; photo: ContractorPhoto } | { ok: false; error: string }> {
  try {
    const contractorId = idOf(fd, 'contractorId')
    const admin = await adminFor(contractorId)
    const file = fd.get('photo')
    if (!contractorId || !admin) return { ok: false, error: contractorId ? NOT_YOURS : 'Contractor not found.' }
    if (!isUploadedFile(file)) return { ok: false, error: 'Choose a photo.' }
    const caption = String(fd.get('caption') ?? '').trim().slice(0, 200) || null
    // The date is the one stamped on the picture in the browser; it must be today or yesterday (time zones).
    const sent = String(fd.get('photoDate') ?? '')
    const today = todayIst()
    const yesterday = new Date(Date.parse(today) - 86400_000).toISOString().slice(0, 10)
    const tomorrow = new Date(Date.parse(today) + 86400_000).toISOString().slice(0, 10)
    const date = PHOTO_DATE.test(sent) && sent >= yesterday && sent <= tomorrow ? sent : today
    return await addContractorPhoto(admin, contractorId, file, caption, date)
  } catch (error) {
    console.error('uploadContractorPhotoAction', error)
    return { ok: false, error: 'Upload failed. Please try again.' }
  }
}

export async function finishContractorPhotoUploadAction(contractorId: number, count: number, caption: string) {
  if (!Number.isInteger(contractorId) || contractorId <= 0 || !Number.isInteger(count)) return { ok: false as const }
  const admin = await adminFor(contractorId)
  if (!admin) return { ok: false as const }
  await finishContractorPhotoUpload(admin, contractorId, Math.min(count, 100), caption.trim().slice(0, 200) || null)
  revalidatePath('/contractor/gallery')
  return { ok: true as const }
}

export async function deleteContractorPhotoAction(photoId: number) {
  const admin = await requireAdmin()
  if (!Number.isInteger(photoId) || photoId <= 0) return { ok: false as const, error: 'Photo not found.' }
  const owner = await photoOwner(photoId)
  if (owner === null) return { ok: false as const, error: 'Photo not found.' }
  if (!(await canManageContractor(admin, owner))) return { ok: false as const, error: NOT_YOURS }
  const r = await deleteContractorPhoto(admin, photoId)
  revalidatePath('/contractor/gallery')
  return r
}

// Admins & profile ----------------------------------------------------------------

export async function saveProfileAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin()
  const upload = await uploadImage(fd, 'photoFile', admin.adminId)
  if (upload && 'error' in upload) return { error: upload.error }
  const photoUrl = upload?.url ?? (String(fd.get('photoUrl') ?? '').trim().slice(0, 300) || null)
  return done(await updateOwnProfile(admin, { name: String(fd.get('name') ?? '') }, photoUrl), 'Profile saved.')
}

export async function saveAdminAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin({ superAdmin: true })
  const id = idOf(fd)
  const upload = await uploadImage(fd, 'photoFile', admin.adminId)
  if (upload && 'error' in upload) return { error: upload.error }
  const photoUrl = upload?.url ?? (String(fd.get('photoUrl') ?? '').trim().slice(0, 300) || null)
  if (!id) {
    const parsed = parse(createAdminSchema, entries(fd))
    if ('error' in parsed) return { error: parsed.error }
    return done(await createAdmin(admin, parsed.data, photoUrl), 'Admin added.')
  }
  const parsed = parse(updateAdminSchema, entries(fd))
  if ('error' in parsed) return { error: parsed.error }
  return done(await updateAdmin(admin, id, parsed.data, photoUrl), 'Admin updated.')
}

export async function adminStatusAction(_: AdminActionState, fd: FormData): Promise<AdminActionState> {
  const admin = await requireAdmin({ superAdmin: true })
  const id = idOf(fd)
  const status = String(fd.get('status'))
  if (!id || (status !== 'active' && status !== 'disabled')) return { error: 'Invalid request.' }
  return done(await setAdminStatus(admin, id, status), status === 'active' ? 'Admin enabled.' : 'Admin disabled and signed out.')
}
