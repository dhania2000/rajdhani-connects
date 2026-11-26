import { createHash } from 'node:crypto'
import { after } from 'next/server'
import * as webpush from 'web-push'
import { execute, query, queryOne } from './db'

interface VapidKeys {
  publicKey: string
  privateKey: string
}

const globalForPush = globalThis as unknown as { rtsVapid?: Promise<VapidKeys> }

const VAPID_PUBLIC = 'push_vapid_public_key'
const VAPID_PRIVATE = 'push_vapid_private_key'

async function readStoredKeys(): Promise<VapidKeys | null> {
  const rows = await query<{ config_key: string; config_value: string }>(
    'SELECT config_key, config_value FROM contractor_app_configuration WHERE config_key IN (?, ?)',
    [VAPID_PUBLIC, VAPID_PRIVATE],
  )
  const publicKey = rows.find((r) => r.config_key === VAPID_PUBLIC)?.config_value
  const privateKey = rows.find((r) => r.config_key === VAPID_PRIVATE)?.config_value
  return publicKey && privateKey ? { publicKey, privateKey } : null
}

/**
 * VAPID keys identify this server to the phone push services. Environment variables win when set;
 * otherwise a key pair is generated once and kept in the database so no manual setup is needed.
 */
function getVapidKeys(): Promise<VapidKeys> {
  globalForPush.rtsVapid ??= (async () => {
    if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
      return { publicKey: process.env.VAPID_PUBLIC_KEY, privateKey: process.env.VAPID_PRIVATE_KEY }
    }
    const stored = await readStoredKeys()
    if (stored) return stored
    const generated = webpush.generateVAPIDKeys()
    await execute(
      'INSERT IGNORE INTO contractor_app_configuration (config_key, config_value) VALUES (?, ?), (?, ?)',
      [VAPID_PUBLIC, generated.publicKey, VAPID_PRIVATE, generated.privateKey],
    )
    // Another server instance may have stored its pair first; always use what the database holds.
    return (await readStoredKeys()) ?? generated
  })().catch((error) => {
    globalForPush.rtsVapid = undefined
    throw error
  })
  return globalForPush.rtsVapid
}

export async function getPushPublicKey() {
  return (await getVapidKeys()).publicKey
}

function hashEndpoint(endpoint: string) {
  return createHash('sha256').update(endpoint).digest('hex')
}

export interface PushSubscriptionInput {
  endpoint: string
  keys: { p256dh: string; auth: string }
}

export async function savePushSubscription(contractorId: number, sub: PushSubscriptionInput, userAgent: string | null) {
  await execute(
    `INSERT INTO push_subscriptions (contractor_id, endpoint_hash, endpoint, p256dh, auth, user_agent)
     VALUES (?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE contractor_id = VALUES(contractor_id), p256dh = VALUES(p256dh), auth = VALUES(auth),
       user_agent = VALUES(user_agent), updated_at = UTC_TIMESTAMP()`,
    [contractorId, hashEndpoint(sub.endpoint), sub.endpoint, sub.keys.p256dh, sub.keys.auth, userAgent?.slice(0, 255) ?? null],
  )
}

export async function removePushSubscription(contractorId: number, endpoint: string) {
  await execute('DELETE FROM push_subscriptions WHERE contractor_id = ? AND endpoint_hash = ?', [contractorId, hashEndpoint(endpoint)])
}

const preferenceColumn: Record<string, string | undefined> = { reward: 'rewards', sale: 'sales', offer: 'offers' }

async function deliverPush(notificationId: number) {
  // Read after the request finished so a rolled-back notification (no committed rows) sends nothing.
  const notification = await queryOne<{ kind: string; title: string; body: string }>(
    'SELECT kind, title, body FROM notifications WHERE id = ?',
    [notificationId],
  )
  if (!notification) return
  const column = preferenceColumn[notification.kind]
  const subscriptions = await query<{ id: number; endpoint: string; p256dh: string; auth: string }>(
    `SELECT s.id, s.endpoint, s.p256dh, s.auth
     FROM notification_recipients nr
     JOIN push_subscriptions s ON s.contractor_id = nr.contractor_id
     LEFT JOIN contractor_notification_preferences p ON p.contractor_id = nr.contractor_id
     WHERE nr.notification_id = ?${column ? ` AND COALESCE(p.${column}, 1) = 1` : ''}`,
    [notificationId],
  )
  if (!subscriptions.length) return

  const { publicKey, privateKey } = await getVapidKeys()
  const payload = JSON.stringify({
    title: notification.title,
    body: notification.body,
    url: '/contractor/notifications',
    tag: `notification-${notificationId}`,
  })
  const options = {
    vapidDetails: { subject: process.env.VAPID_SUBJECT || 'mailto:support@rajdhaniconnects.com', publicKey, privateKey },
    TTL: 60 * 60 * 24,
    urgency: 'high' as const,
  }

  const expired: number[] = []
  for (let i = 0; i < subscriptions.length; i += 50) {
    const batch = subscriptions.slice(i, i + 50)
    const results = await Promise.allSettled(
      batch.map((s) => webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, options)),
    )
    results.forEach((r, idx) => {
      if (r.status === 'rejected') {
        const status = (r.reason as { statusCode?: number })?.statusCode
        if (status === 404 || status === 410) expired.push(batch[idx].id)
        else console.error('Push delivery failed', status, (r.reason as Error)?.message)
      }
    })
  }
  if (expired.length) {
    await execute(`DELETE FROM push_subscriptions WHERE id IN (${expired.map(() => '?').join(',')})`, expired)
  }
}

/** Sends the notification to recipients' phones as a system banner once the current request is done. */
export function queuePush(notificationId: number) {
  const run = () => deliverPush(notificationId).catch((error) => console.error('Push notification error', error))
  try {
    after(run)
  } catch {
    void run()
  }
}
