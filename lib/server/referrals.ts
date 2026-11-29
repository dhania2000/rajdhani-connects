import 'server-only'
import type { PoolConnection } from 'mysql2/promise'
import { z } from 'zod'
import { execute, query, queryOne } from './db'
import { writeAudit } from './audit'
import { postLedgerEntry } from './ledger'
import { queuePushNotification } from './push'
import type { AdminSession } from './auth'

export const referralSettingsSchema = z.object({
  enabled: z.preprocess((v) => v === 'on' || v === 'true' || v === true, z.boolean()),
  referrerPoints: z.coerce.number().int('Whole points only.').min(0).max(1_000_000),
  newMemberPoints: z.coerce.number().int('Whole points only.').min(0).max(1_000_000),
})
export type ReferralSettings = z.infer<typeof referralSettingsSchema>

export const DEFAULT_REFERRAL_SETTINGS: ReferralSettings = { enabled: true, referrerPoints: 100, newMemberPoints: 0 }

export async function getReferralSettings(conn?: PoolConnection): Promise<ReferralSettings> {
  const row = await queryOne<{ config_value: string }>(
    "SELECT config_value FROM contractor_app_configuration WHERE config_key = 'referral_settings'",
    [],
    conn,
  )
  if (!row) return DEFAULT_REFERRAL_SETTINGS
  try {
    const parsed = referralSettingsSchema.safeParse(JSON.parse(row.config_value))
    return parsed.success ? parsed.data : DEFAULT_REFERRAL_SETTINGS
  } catch {
    return DEFAULT_REFERRAL_SETTINGS
  }
}

export async function saveReferralSettings(admin: AdminSession, settings: ReferralSettings) {
  await execute(
    `INSERT INTO contractor_app_configuration (config_key, config_value, updated_by_admin_id) VALUES ('referral_settings', ?, ?)
     ON DUPLICATE KEY UPDATE config_value = VALUES(config_value), updated_by_admin_id = VALUES(updated_by_admin_id)`,
    [JSON.stringify(settings), admin.adminId],
  )
  await writeAudit({
    actorType: 'admin',
    actorId: admin.adminId,
    action: 'referral_settings.updated',
    entityType: 'app_config',
    summary: `Referral ${settings.enabled ? 'on' : 'off'}: referrer ${settings.referrerPoints} pts, new member ${settings.newMemberPoints} pts`,
  })
  return { ok: true as const }
}

/** Accepts a contractor code (RTS-C-00012) or a 10-digit mobile number. Only active contractors can refer. */
export async function resolveReferrer(rawCode: string): Promise<{ id: number; name: string } | null> {
  const code = rawCode.trim().toUpperCase()
  if (!code) return null
  const digits = code.replace(/\D/g, '')
  const byMobile = /^[6-9]\d{9}$/.test(digits) && !code.startsWith('RTS')
  const row = await queryOne<{ id: number; name: string }>(
    `SELECT id, name FROM contractors WHERE ${byMobile ? 'mobile = ?' : 'UPPER(contractor_code) = ?'} AND account_status = 'active' LIMIT 1`,
    [byMobile ? digits : code],
  )
  return row ?? null
}

async function notify(conn: PoolConnection, contractorId: number, title: string, body: string) {
  const n = await execute(
    `INSERT INTO notifications (kind, event_type, title, body, created_by_type, created_by_id)
     VALUES ('reward', 'points_credited', ?, ?, 'system', NULL)`,
    [title, body.slice(0, 500)],
    conn,
  )
  await execute('INSERT INTO notification_recipients (notification_id, contractor_id) VALUES (?, ?)', [n.insertId, contractorId], conn)
  return n.insertId
}

/**
 * Credits referral points when a referred contractor is approved. Runs inside the approval transaction;
 * idempotency keys make a second approval (after a reject/reactivate) a no-op.
 * Returns notification ids to push once the transaction commits.
 */
export async function awardReferralOnApproval(conn: PoolConnection, contractorId: number): Promise<number[]> {
  const joined = await queryOne<{ name: string; referred_by_contractor_id: number | null }>(
    'SELECT name, referred_by_contractor_id FROM contractors WHERE id = ?',
    [contractorId],
    conn,
  )
  const referrerId = joined?.referred_by_contractor_id
  if (!joined || !referrerId || referrerId === contractorId) return []
  const settings = await getReferralSettings(conn)
  if (!settings.enabled) return []
  const referrer = await queryOne<{ name: string; account_status: string }>(
    'SELECT name, account_status FROM contractors WHERE id = ?',
    [referrerId],
    conn,
  )
  if (!referrer || referrer.account_status !== 'active') return []

  const pushIds: number[] = []
  if (settings.referrerPoints > 0) {
    const posted = await postLedgerEntry(conn, {
      contractorId: referrerId,
      entryType: 'earn',
      amount: settings.referrerPoints,
      idempotencyKey: `referral:referrer:${contractorId}`,
      reason: `Referral bonus: ${joined.name} joined`,
      actorType: 'system',
      actorId: null,
    })
    if (!posted.duplicate) {
      pushIds.push(
        await notify(conn, referrerId, 'Referral bonus credited', `${settings.referrerPoints.toLocaleString('en-IN')} points added because ${joined.name} joined using your referral.`),
      )
    }
  }
  if (settings.newMemberPoints > 0) {
    const posted = await postLedgerEntry(conn, {
      contractorId,
      entryType: 'earn',
      amount: settings.newMemberPoints,
      idempotencyKey: `referral:joiner:${contractorId}`,
      reason: `Welcome bonus: referred by ${referrer.name}`,
      actorType: 'system',
      actorId: null,
    })
    if (!posted.duplicate) {
      pushIds.push(
        await notify(conn, contractorId, 'Welcome bonus credited', `${settings.newMemberPoints.toLocaleString('en-IN')} points added for joining with ${referrer.name}'s referral.`),
      )
    }
  }
  return pushIds
}

export async function pushReferralNotifications(ids: number[]) {
  await Promise.all(ids.map((id) => queuePushNotification(id)))
}

export type ReferralStatus = 'pending' | 'joined' | 'not_approved'

export interface ContractorReferralItem {
  id: number
  name: string
  joinedOn: string
  status: ReferralStatus
  pointsEarned: number
}

export interface ContractorReferralData {
  code: string
  enabled: boolean
  referrerPoints: number
  newMemberPoints: number
  totalEarned: number
  referrals: ContractorReferralItem[]
}

function toStatus(accountStatus: string): ReferralStatus {
  if (accountStatus === 'pending_approval') return 'pending'
  if (accountStatus === 'active' || accountStatus === 'suspended' || accountStatus === 'inactive') return 'joined'
  return 'not_approved'
}

export async function getContractorReferrals(contractorId: number): Promise<ContractorReferralData> {
  const [me, settings, rows] = await Promise.all([
    queryOne<{ contractor_code: string }>('SELECT contractor_code FROM contractors WHERE id = ?', [contractorId]),
    getReferralSettings(),
    query<{ id: number; name: string; created_at: string | Date; account_status: string; points: number | null }>(
      `SELECT c.id, c.name, c.created_at, c.account_status,
              (SELECT SUM(t.amount) FROM reward_transactions t
                WHERE t.contractor_id = ? AND t.idempotency_key = CONCAT('referral:referrer:', c.id)) AS points
         FROM contractors c
        WHERE c.referred_by_contractor_id = ?
        ORDER BY c.created_at DESC
        LIMIT 100`,
      [contractorId, contractorId],
    ),
  ])
  const referrals = rows.map((r) => ({
    id: r.id,
    name: r.name,
    joinedOn: new Date(r.created_at).toISOString().slice(0, 10),
    status: toStatus(r.account_status),
    pointsEarned: Number(r.points ?? 0),
  }))
  return {
    code: me?.contractor_code ?? '',
    enabled: settings.enabled,
    referrerPoints: settings.referrerPoints,
    newMemberPoints: settings.newMemberPoints,
    totalEarned: referrals.reduce((s, r) => s + r.pointsEarned, 0),
    referrals,
  }
}

export interface AdminReferralRow {
  id: number
  name: string
  code: string
  accountStatus: string
  createdAt: string
  referrerId: number
  referrerName: string
  referrerCode: string
  pointsAwarded: number
}

export async function listReferralsForAdmin(): Promise<{ rows: AdminReferralRow[]; total: number; totalPoints: number }> {
  const rows = await query<{
    id: number
    name: string
    contractor_code: string
    account_status: string
    created_at: string | Date
    referrer_id: number
    referrer_name: string
    referrer_code: string
    points: number | null
  }>(
    `SELECT c.id, c.name, c.contractor_code, c.account_status, c.created_at,
            r.id AS referrer_id, r.name AS referrer_name, r.contractor_code AS referrer_code,
            (SELECT SUM(t.amount) FROM reward_transactions t
              WHERE t.idempotency_key IN (CONCAT('referral:referrer:', c.id), CONCAT('referral:joiner:', c.id))) AS points
       FROM contractors c
       JOIN contractors r ON r.id = c.referred_by_contractor_id
      ORDER BY c.created_at DESC
      LIMIT 200`,
  )
  const mapped = rows.map((r) => ({
    id: r.id,
    name: r.name,
    code: r.contractor_code,
    accountStatus: r.account_status,
    createdAt: new Date(r.created_at).toISOString(),
    referrerId: r.referrer_id,
    referrerName: r.referrer_name,
    referrerCode: r.referrer_code,
    pointsAwarded: Number(r.points ?? 0),
  }))
  return { rows: mapped, total: mapped.length, totalPoints: mapped.reduce((s, r) => s + r.pointsAwarded, 0) }
}
