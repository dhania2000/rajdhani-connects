import { z } from 'zod'
import { execute, isDuplicateKeyError, query, queryOne } from './db'
import { writeAudit } from './audit'
import { hashPassword, passwordPolicyError } from './passwords'
import { revokeAllSessions, type AdminSession } from './auth'

export type AdminRole = 'super_admin' | 'admin'

export interface AdminOption {
  id: number
  name: string
  role: AdminRole
}

export interface AdminRow extends AdminOption {
  email: string
  username: string | null
  photo_url: string | null
  status: 'active' | 'disabled'
  last_login_at: string | null
  created_at: string
  contractors: number
}

export const isSuperAdmin = (admin: Pick<AdminSession, 'role'>) => admin.role === 'super_admin'

/** Active admins, used for the "Added By" choice on contractor sign-up and contractor forms. */
export async function listAdminOptions() {
  return query<AdminOption>(
    "SELECT id, name, role FROM admins WHERE status = 'active' ORDER BY role = 'super_admin' DESC, name ASC",
  )
}

export async function isActiveAdmin(id: number) {
  return Boolean(await queryOne("SELECT 1 FROM admins WHERE id = ? AND status = 'active'", [id]))
}

export async function listAdmins() {
  return query<AdminRow>(
    `SELECT a.id, a.name, a.role, a.email, a.username, a.photo_url, a.status, a.last_login_at, a.created_at,
            (SELECT COUNT(*) FROM contractors c WHERE c.added_by_admin_id = a.id AND c.account_status <> 'archived') AS contractors
     FROM admins a ORDER BY a.role = 'super_admin' DESC, a.status = 'active' DESC, a.name ASC`,
  )
}

export async function getAdminProfile(id: number) {
  return queryOne<{ id: number; name: string; email: string; username: string | null; photo_url: string | null; role: AdminRole }>(
    'SELECT id, name, email, username, photo_url, role FROM admins WHERE id = ?',
    [id],
  )
}

const name = z.string().trim().min(2, 'Enter a name of at least 2 characters.').max(120)
const login = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Enter an email or username of at least 3 characters.')
  .max(190)
  .refine((v) => (v.includes('@') ? z.email().safeParse(v).success : /^[a-z0-9._-]+$/.test(v)), 'Use a valid email, or a username with letters, numbers, dots, dashes or underscores.')

export const createAdminSchema = z.object({
  name,
  login,
  password: z.string().min(1, 'Choose a password.').max(200),
  role: z.enum(['admin', 'super_admin']).default('admin'),
})

export const updateAdminSchema = z.object({
  name,
  login,
  role: z.enum(['admin', 'super_admin']),
  password: z.string().max(200).optional().transform((v) => (v ? v : null)),
})

function loginColumns(value: string) {
  return value.includes('@') ? { email: value, username: null } : { email: `${value}@admin.local`, username: value.slice(0, 60) }
}

function duplicateError(error: unknown) {
  return isDuplicateKeyError(error) ? 'Another admin already uses this email or username.' : null
}

export async function createAdmin(actor: AdminSession, input: z.infer<typeof createAdminSchema>, photoUrl: string | null) {
  if (!isSuperAdmin(actor)) return { ok: false as const, error: 'Only the super admin can add admins.' }
  const policy = passwordPolicyError(input.password)
  if (policy) return { ok: false as const, error: policy }
  const { email, username } = loginColumns(input.login)
  try {
    const result = await execute(
      `INSERT INTO admins (name, email, username, photo_url, password_hash, role, status) VALUES (?, ?, ?, ?, ?, ?, 'active')`,
      [input.name, email, username, photoUrl, await hashPassword(input.password), input.role],
    )
    await writeAudit({
      actorType: 'admin',
      actorId: actor.adminId,
      action: 'admin.created',
      entityType: 'admin',
      entityId: result.insertId,
      summary: `Added ${input.role === 'super_admin' ? 'super admin' : 'admin'} ${input.name}`,
    })
    return { ok: true as const }
  } catch (error) {
    const message = duplicateError(error)
    if (message) return { ok: false as const, error: message }
    throw error
  }
}

export async function updateAdmin(actor: AdminSession, id: number, input: z.infer<typeof updateAdminSchema>, photoUrl: string | null) {
  if (!isSuperAdmin(actor)) return { ok: false as const, error: 'Only the super admin can edit admins.' }
  if (id === actor.adminId && input.role !== 'super_admin') {
    return { ok: false as const, error: 'You cannot remove your own super admin role.' }
  }
  if (input.password) {
    const policy = passwordPolicyError(input.password)
    if (policy) return { ok: false as const, error: policy }
  }
  const { email, username } = loginColumns(input.login)
  try {
    const result = await execute(
      `UPDATE admins SET name = ?, email = ?, username = ?, photo_url = ?, role = ?${input.password ? ', password_hash = ?, failed_attempts = 0, locked_until = NULL' : ''}
       WHERE id = ?`,
      [input.name, email, username, photoUrl, input.role, ...(input.password ? [await hashPassword(input.password)] : []), id],
    )
    if (result.affectedRows === 0) return { ok: false as const, error: 'Admin not found.' }
  } catch (error) {
    const message = duplicateError(error)
    if (message) return { ok: false as const, error: message }
    throw error
  }
  if (input.password && id !== actor.adminId) await revokeAllSessions('admin', id)
  await writeAudit({
    actorType: 'admin',
    actorId: actor.adminId,
    action: 'admin.updated',
    entityType: 'admin',
    entityId: id,
    summary: `Updated admin ${input.name}${input.password ? ' and reset the password' : ''}`,
  })
  return { ok: true as const }
}

/** Any admin can change their own name and photo. */
export async function updateOwnProfile(actor: AdminSession, input: { name: string }, photoUrl: string | null) {
  const parsed = name.safeParse(input.name)
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message ?? 'Enter your name.' }
  await execute('UPDATE admins SET name = ?, photo_url = ? WHERE id = ?', [parsed.data, photoUrl, actor.adminId])
  await writeAudit({
    actorType: 'admin',
    actorId: actor.adminId,
    action: 'admin.profile_updated',
    entityType: 'admin',
    entityId: actor.adminId,
    summary: `Updated own profile`,
  })
  return { ok: true as const }
}

export async function setAdminStatus(actor: AdminSession, id: number, status: 'active' | 'disabled') {
  if (!isSuperAdmin(actor)) return { ok: false as const, error: 'Only the super admin can change admin access.' }
  if (id === actor.adminId) return { ok: false as const, error: 'You cannot disable your own account.' }
  const result = await execute('UPDATE admins SET status = ? WHERE id = ?', [status, id])
  if (result.affectedRows === 0) return { ok: false as const, error: 'Admin not found.' }
  if (status === 'disabled') await revokeAllSessions('admin', id)
  await writeAudit({
    actorType: 'admin',
    actorId: actor.adminId,
    action: status === 'disabled' ? 'admin.disabled' : 'admin.enabled',
    entityType: 'admin',
    entityId: id,
  })
  return { ok: true as const }
}
