'use server'

import { headers } from 'next/headers'
import { z } from 'zod'
import { requireContractor } from '@/lib/server/auth'
import { getPushPublicKey, removePushSubscription, savePushSubscription, sendTestPush, type TestPushResult } from '@/lib/server/push'

export async function sendTestPushAction(endpoint?: string): Promise<TestPushResult> {
  const session = await requireContractor()
  try {
    const target = typeof endpoint === 'string' && endpoint.startsWith('https://') && endpoint.length <= 2000 ? endpoint : undefined
    return await sendTestPush(session.contractorId, target)
  } catch (error) {
    console.error('Test push unavailable', error)
    return { delivered: 0, devices: 0, reason: 'error', detail: (error as Error).message?.slice(0, 160) }
  }
}

const subscriptionSchema = z.object({
  endpoint: z.string().url().startsWith('https://').max(2000),
  keys: z.object({
    p256dh: z.string().min(10).max(255),
    auth: z.string().min(4).max(255),
  }),
})

const errorText = (error: unknown) => ((error as { sqlMessage?: string }).sqlMessage || (error as Error)?.message || String(error)).slice(0, 200)

export async function getPushPublicKeyAction(): Promise<{ key: string } | { error: string }> {
  await requireContractor()
  try {
    return { key: await getPushPublicKey() }
  } catch (error) {
    console.error('Push key unavailable', error)
    return { error: errorText(error) }
  }
}

export async function savePushSubscriptionAction(input: unknown): Promise<{ ok: boolean; error?: string }> {
  const session = await requireContractor()
  const parsed = subscriptionSchema.safeParse(input)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    return { ok: false, error: `Phone sent an unusual subscription (${issue?.path.join('.') || 'data'}: ${issue?.message ?? 'invalid'})` }
  }
  try {
    const userAgent = (await headers()).get('user-agent')
    await savePushSubscription(
      session.contractorId,
      { endpoint: parsed.data.endpoint, p256dh: parsed.data.keys.p256dh, auth: parsed.data.keys.auth },
      userAgent,
    )
    return { ok: true }
  } catch (error) {
    console.error('Push subscription not saved', error)
    return { ok: false, error: errorText(error) }
  }
}

export async function removePushSubscriptionAction(endpoint: string): Promise<{ ok: boolean }> {
  const session = await requireContractor()
  if (typeof endpoint !== 'string' || endpoint.length > 2000) return { ok: false }
  await removePushSubscription(session.contractorId, endpoint)
  return { ok: true }
}
