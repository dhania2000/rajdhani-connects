'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import {
  changeContractorPassword,
  destroySession,
  ipIsThrottled,
  loginContractor,
  requireContractor,
  startContractorSession,
} from '@/lib/server/auth'
import { contractorSignupSchema, registerContractor, requestContractorPasswordReset } from '@/lib/server/contractors'
import { resolveReferrer } from '@/lib/server/referrals'
import { isActiveAdmin } from '@/lib/server/admins'
import { isDbConfigured } from '@/lib/server/db'
import { passwordPolicyError } from '@/lib/server/passwords'
import {
  claimGift,
  getPerformance,
  markNotificationsRead,
  setNotificationPreference,
  type ClaimResult,
} from '@/lib/server/contractor-app'
import { setContractorPhoto } from '@/lib/server/contractors'
import { cartRequestSchema, createCartRequest } from '@/lib/server/enquiries'
import { isUploadedFile, saveImageUpload } from '@/lib/server/media'
import type { NotificationPreferences, PerformanceMetrics } from '@/lib/types'

export interface FormState {
  error?: string
}

export interface ForgotPasswordState extends FormState {
  sent?: boolean
}

export async function contractorLoginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!isDbConfigured()) return { error: 'The rewards server is not configured yet. Please contact the store.' }
  const identifier = String(formData.get('identifier') ?? '')
  const password = String(formData.get('password') ?? '')
  if (!identifier.trim() || !password) return { error: 'Enter your username or mobile number and password.' }
  const result = await loginContractor(identifier, password)
  if (!result.ok) return { error: result.error }
  redirect(
    result.mustChangePassword
      ? '/contractor/change-password'
      : result.pendingApproval
        ? '/contractor/pending'
        : '/contractor',
  )
}

export async function contractorSignupAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!isDbConfigured()) return { error: 'The rewards server is not configured yet. Please contact the store.' }
  if (await ipIsThrottled()) return { error: 'Too many attempts. Please wait a few minutes and try again.' }
  const parsed = contractorSignupSchema.safeParse({
    name: formData.get('name') ?? '',
    mobile: formData.get('mobile') ?? '',
    city: formData.get('city') ?? undefined,
    area: formData.get('area') ?? undefined,
  })
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Check your details and try again.' }
  const password = String(formData.get('password') ?? '')
  const confirm = String(formData.get('confirm') ?? '')
  const policy = passwordPolicyError(password)
  if (policy) return { error: policy }
  if (password !== confirm) return { error: 'Passwords do not match.' }

  const referralCode = String(formData.get('referralCode') ?? '').trim().slice(0, 30)
  const referrer = referralCode ? await resolveReferrer(referralCode) : null
  if (referralCode && !referrer) return { error: 'Referral code not found. Check the code or leave it empty.' }
  if (referrer && referralCode.replace(/\D/g, '') === parsed.data.mobile) return { error: 'You cannot refer yourself.' }

  const addedByRaw = Number(formData.get('addedByAdminId'))
  const addedBy = Number.isInteger(addedByRaw) && addedByRaw > 0 ? addedByRaw : null
  if (formData.has('addedByAdminId') && (!addedBy || !(await isActiveAdmin(addedBy)))) return { error: 'Choose who added you from the Added By list.' }

  const photo = formData.get('photo')
  const upload = isUploadedFile(photo) ? await saveImageUpload(photo, null) : null
  if (upload && !upload.ok) return { error: upload.error }

  const result = await registerContractor(parsed.data, password, referrer?.id ?? null, addedBy)
  if (!result.ok) return { error: result.error }
  if (upload?.ok) await setContractorPhoto({ type: 'contractor', id: result.contractorId }, result.contractorId, upload.url)
  await startContractorSession(result.contractorId)
  redirect('/contractor/pending')
}

export async function forgotPasswordAction(_prev: ForgotPasswordState, formData: FormData): Promise<ForgotPasswordState> {
  if (!isDbConfigured()) return { error: 'The rewards server is not configured yet. Please contact the store.' }
  const mobileNumber = String(formData.get('mobile') ?? '').replace(/\D/g, '')
  if (!/^[6-9]\d{9}$/.test(mobileNumber)) return { error: 'Enter your 10-digit registered mobile number.' }
  if (await ipIsThrottled()) return { error: 'Too many attempts. Please wait a few minutes and try again.' }
  await requestContractorPasswordReset(mobileNumber)
  return { sent: true }
}

export async function contractorLogoutAction() {
  await destroySession('contractor')
  redirect('/logged-out')
}

export async function changePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await requireContractor({ allowPasswordChange: true })
  const current = String(formData.get('current') ?? '')
  const next = String(formData.get('next') ?? '')
  const confirm = String(formData.get('confirm') ?? '')
  if (next !== confirm) return { error: 'New passwords do not match.' }
  const policy = passwordPolicyError(next)
  if (policy) return { error: policy }
  const result = await changeContractorPassword(session, current, next)
  if (!result.ok) return { error: result.error }
  redirect('/contractor')
}

const claimSchema = z.object({
  giftId: z.string().min(1).max(40),
  idempotencyKey: z.string().uuid(),
  cashAmount: z.number().int().positive().max(10_000_000).optional(),
})

export async function claimGiftAction(giftId: string, idempotencyKey: string, cashAmount?: number): Promise<ClaimResult> {
  const session = await requireContractor()
  const parsed = claimSchema.safeParse({ giftId, idempotencyKey, cashAmount })
  if (!parsed.success) return { ok: false, reason: 'Invalid request.' }
  const result = await claimGift(session.contractorId, parsed.data.giftId, parsed.data.idempotencyKey, parsed.data.cashAmount)
  if (result.ok) revalidatePath('/contractor', 'layout')
  return result
}

const preferenceKeys = ['rewards', 'sales', 'offers', 'sms'] as const

export async function setPreferenceAction(key: keyof NotificationPreferences, value: boolean) {
  const session = await requireContractor()
  if (!preferenceKeys.includes(key) || typeof value !== 'boolean') return { ok: false }
  await setNotificationPreference(session.contractorId, key, value)
  return { ok: true }
}

export async function updateProfilePhotoAction(formData: FormData): Promise<{ ok: boolean; error?: string }> {
  const session = await requireContractor()
  const actor = { type: 'contractor' as const, id: session.contractorId }
  if (formData.get('remove') === '1') {
    const removed = await setContractorPhoto(actor, session.contractorId, null)
    if (!removed.ok) return { ok: false, error: removed.error }
    revalidatePath('/contractor', 'layout')
    return { ok: true }
  }
  const file = formData.get('photo')
  if (!isUploadedFile(file)) return { ok: false, error: 'Choose a photo to upload.' }
  const upload = await saveImageUpload(file, null)
  if (!upload.ok) return { ok: false, error: upload.error }
  const result = await setContractorPhoto(actor, session.contractorId, upload.url)
  if (!result.ok) return { ok: false, error: result.error }
  revalidatePath('/contractor', 'layout')
  return { ok: true }
}

export async function markNotificationsReadAction() {
  const session = await requireContractor()
  await markNotificationsRead(session.contractorId)
  return { ok: true }
}

const performanceSchema = z.object({
  period: z.enum(['today', 'week', 'month', 'last-month', 'custom']),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
})

export async function getPerformanceAction(period: string, from?: string, to?: string): Promise<PerformanceMetrics> {
  const session = await requireContractor()
  const parsed = performanceSchema.safeParse({ period, from, to })
  if (!parsed.success) return { salesBrought: 0, rewardsEarned: 0 }
  const { period: p, from: f, to: t } = parsed.data
  return getPerformance(session.contractorId, p, f, t)
}

export async function submitCartRequestAction(input: unknown): Promise<{ ok: true; code: string } | { ok: false; error: string }> {
  const session = await requireContractor()
  const parsed = cartRequestSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Check your cart and try again.' }
  const result = await createCartRequest(session.contractorId, parsed.data)
  if (result.ok) revalidatePath('/contractor/cart')
  return result
}
