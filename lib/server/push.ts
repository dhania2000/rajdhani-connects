import { createHash } from 'node:crypto'
import * as webpushNamespace from 'web-push'
import { execute, query, queryOne, runAfterCommit } from './db'

// web-push is CommonJS: depending on the bundler its API is on the namespace or on `default`.
const webpush = ((webpushNamespace as unknown as { default?: typeof webpushNamespace }).default ??
  webpushNamespace) as typeof webpushNamespace

const PUSH_TABLES_DDL = [
  `CREATE TABLE IF NOT EXISTS app_secrets (
    name       VARCHAR(64) NOT NULL,
    value      TEXT        NOT NULL,
    created_at DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (name)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS contractor_push_subscriptions (
    id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    contractor_id BIGINT UNSIGNED NOT NULL,
    endpoint_hash CHAR(64)        NOT NULL,
    endpoint      TEXT            NOT NULL,
    p256dh        VARCHAR(255)    NOT NULL,
    auth          VARCHAR(255)    NOT NULL,
    user_agent    VARCHAR(255)    NULL,
    created_at    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_push_endpoint (endpoint_hash),
    KEY idx_push_contractor (contractor_id),
    CONSTRAINT fk_push_contractor FOREIGN KEY (contractor_id) REFERENCES contractors (id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
]

const globalForPush = globalThis as unknown as {
  rtsPushTables?: Promise<void>
  rtsVapid?: Promise<{ publicKey: string; privateKey: string }>
}

function ensurePushTables() {
  globalForPush.rtsPushTables ??= (async () => {
    for (const ddl of PUSH_TABLES_DDL) {
      try {
        await execute(ddl)
      } catch (error) {
        // Some hosted databases refuse the foreign key (e.g. a different engine or column type on
        // contractors). The table works without it, so retry once without the constraint.
        if (!ddl.includes('CONSTRAINT')) throw error
        console.error('Push table with foreign key failed, retrying without it', (error as Error).message)
        // The CONSTRAINT clause is the last line before ") ENGINE=", so drop that whole line.
        await execute(ddl.replace(/,\s*CONSTRAINT [^\n]*/, ''))
      }
    }
  })().catch((error) => {
    globalForPush.rtsPushTables = undefined
    throw error
  })
  return globalForPush.rtsPushTables
}

/**
 * VAPID keys sign every push message. They come from env vars when set, otherwise a pair is
 * generated once and kept in the database so every server instance signs with the same key.
 */
function getVapidKeys() {
  globalForPush.rtsVapid ??= (async () => {
    const envPublic = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
    const envPrivate = process.env.VAPID_PRIVATE_KEY
    if (envPublic && envPrivate) return { publicKey: envPublic, privateKey: envPrivate }

    await ensurePushTables()
    const read = () => queryOne<{ value: string }>("SELECT value FROM app_secrets WHERE name = 'vapid_keys'")
    let row = await read()
    if (!row) {
      const generated = webpush.generateVAPIDKeys()
      await execute("INSERT IGNORE INTO app_secrets (name, value) VALUES ('vapid_keys', ?)", [JSON.stringify(generated)])
      row = await read()
    }
    return JSON.parse(row!.value) as { publicKey: string; privateKey: string }
  })().catch((error) => {
    globalForPush.rtsVapid = undefined
    throw error
  })
  return globalForPush.rtsVapid
}

export async function getPushPublicKey() {
  return (await getVapidKeys()).publicKey
}

const hashEndpoint = (endpoint: string) => createHash('sha256').update(endpoint).digest('hex')

export async function savePushSubscription(
  contractorId: number,
  sub: { endpoint: string; p256dh: string; auth: string },
  userAgent: string | null,
) {
  await ensurePushTables()
  await execute(
    `INSERT INTO contractor_push_subscriptions (contractor_id, endpoint_hash, endpoint, p256dh, auth, user_agent)
     VALUES (?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE contractor_id = VALUES(contractor_id), p256dh = VALUES(p256dh), auth = VALUES(auth), user_agent = VALUES(user_agent)`,
    [contractorId, hashEndpoint(sub.endpoint), sub.endpoint, sub.p256dh, sub.auth, userAgent?.slice(0, 255) ?? null],
  )
}

export async function removePushSubscription(contractorId: number, endpoint: string) {
  await ensurePushTables()
  await execute('DELETE FROM contractor_push_subscriptions WHERE endpoint_hash = ? AND contractor_id = ?', [hashEndpoint(endpoint), contractorId])
}

interface PushTarget {
  sub_id: number
  endpoint: string
  p256dh: string
  auth: string
  title: string
  body: string
  kind: string
}

const KIND_URL: Record<string, string> = {
  reward: '/contractor/rewards',
  offer: '/contractor/offers',
  sale: '/contractor/notifications',
  system: '/contractor/notifications',
}

/** Sends a notification that is already saved in the app to every device of its recipients. */
export async function deliverPushNotification(notificationId: number) {
  const keys = await getVapidKeys()
  await ensurePushTables()
  const targets = await query<PushTarget>(
    `SELECT s.id AS sub_id, s.endpoint, s.p256dh, s.auth, n.title, n.body, n.kind
     FROM notification_recipients nr
     JOIN notifications n ON n.id = nr.notification_id
     JOIN contractor_push_subscriptions s ON s.contractor_id = nr.contractor_id
     LEFT JOIN contractor_notification_preferences p ON p.contractor_id = nr.contractor_id
     WHERE nr.notification_id = ?
       AND (n.kind = 'system'
         OR (n.kind = 'reward' AND COALESCE(p.rewards, 1) = 1)
         OR (n.kind = 'sale' AND COALESCE(p.sales, 1) = 1)
         OR (n.kind = 'offer' AND COALESCE(p.offers, 1) = 1))`,
    [notificationId],
  )
  if (targets.length === 0) return

  const options = {
    vapidDetails: {
      subject: process.env.VAPID_SUBJECT || 'mailto:support@rajdhaniconnects.app',
      publicKey: keys.publicKey,
      privateKey: keys.privateKey,
    },
    TTL: 60 * 60 * 24,
    urgency: 'high' as const,
  }
  const expired: number[] = []

  for (let i = 0; i < targets.length; i += 50) {
    const batch = targets.slice(i, i + 50)
    await Promise.allSettled(
      batch.map(async (t) => {
        const payload = JSON.stringify({
          title: t.title,
          body: t.body,
          url: KIND_URL[t.kind] ?? '/contractor/notifications',
          tag: `notification-${notificationId}`,
        })
        try {
          await webpush.sendNotification({ endpoint: t.endpoint, keys: { p256dh: t.p256dh, auth: t.auth } }, payload, options)
        } catch (error) {
          const status = (error as { statusCode?: number }).statusCode
          if (isDeadSubscription(status)) expired.push(t.sub_id)
          else console.error('Push delivery failed', status, (error as Error).message)
        }
      }),
    )
  }

  if (expired.length) {
    await execute(`DELETE FROM contractor_push_subscriptions WHERE id IN (${expired.map(() => '?').join(',')})`, expired)
  }
}

export type TestPushReason = 'no-device' | 'rejected' | 'network' | 'error'

export interface TestPushResult {
  delivered: number
  devices: number
  reason?: TestPushReason
  detail?: string
}

/** Push services answer 401/403 when a subscription was made with a different VAPID key, and 404/410 when it expired. */
const isDeadSubscription = (status?: number) => status === 401 || status === 403 || status === 404 || status === 410

/** Sends a one-off test message to this contractor's own devices and explains any failure. */
export async function sendTestPush(contractorId: number, endpoint?: string): Promise<TestPushResult> {
  const keys = await getVapidKeys()
  await ensurePushTables()
  // With an endpoint, only this phone is tested (otherwise "sent" could mean an old device).
  const subs = await query<{ id: number; endpoint: string; p256dh: string; auth: string }>(
    endpoint
      ? 'SELECT id, endpoint, p256dh, auth FROM contractor_push_subscriptions WHERE contractor_id = ? AND endpoint_hash = ?'
      : 'SELECT id, endpoint, p256dh, auth FROM contractor_push_subscriptions WHERE contractor_id = ?',
    endpoint ? [contractorId, hashEndpoint(endpoint)] : [contractorId],
  )
  const payload = JSON.stringify({
    title: 'Rajdhani Connects',
    body: 'Phone notifications are working. You will get rewards and offer updates here.',
    url: '/contractor/notifications',
    // Unique tag so every test alerts again instead of silently replacing the previous one.
    tag: `test-notification-${Date.now()}`,
  })
  const options = {
    vapidDetails: {
      subject: process.env.VAPID_SUBJECT || 'mailto:support@rajdhaniconnects.app',
      publicKey: keys.publicKey,
      privateKey: keys.privateKey,
    },
    TTL: 60 * 10,
    urgency: 'high' as const,
  }
  if (subs.length === 0) return { delivered: 0, devices: 0, reason: 'no-device' }

  let delivered = 0
  const expired: number[] = []
  const failures: { status?: number; message: string }[] = []
  await Promise.allSettled(
    subs.map(async (s) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, options)
        delivered++
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode
        const message = ((error as { body?: string }).body || (error as Error).message || 'unknown').slice(0, 160)
        if (isDeadSubscription(status)) expired.push(s.id)
        failures.push({ status, message })
        console.error('Test push failed', status, message)
      }
    }),
  )
  if (expired.length) {
    await execute(`DELETE FROM contractor_push_subscriptions WHERE id IN (${expired.map(() => '?').join(',')})`, expired)
  }
  if (delivered > 0) return { delivered, devices: subs.length }

  const first = failures[0]
  const reason: TestPushReason = expired.length
    ? 'rejected'
    : first && first.status === undefined
      ? 'network'
      : 'error'
  return { delivered: 0, devices: subs.length, reason, detail: first ? `${first.status ?? 'no response'}: ${first.message}` : undefined }
}

/**
 * Sends the phone push for a saved notification. Inside a DB transaction it is sent right after the
 * commit, before the transaction call returns; outside one it is sent straight away. Either way it
 * finishes while the request is still running: the old after()-the-response approach never ran on
 * hosts that pause the app once the response is sent (Hostinger), so pushes were silently lost.
 * Returns a promise callers outside a transaction can await.
 */
export function queuePushNotification(notificationId: number): Promise<void> {
  const run = () => deliverPushNotification(notificationId).catch((error) => console.error('Push delivery failed', notificationId, error))
  if (runAfterCommit(run)) return Promise.resolve()
  return run()
}
