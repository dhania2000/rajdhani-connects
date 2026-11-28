import { requireAdmin } from '@/lib/server/auth'
import { listAdmins, type AdminRow } from '@/lib/server/admins'
import { ActionForm } from '@/components/admin/action-form'
import { FormDialog } from '@/components/admin/form-dialog'
import { FormGrid, SelectInput, TextInput } from '@/components/admin/fields'
import { ImageUploadField } from '@/components/admin/image-upload-field'
import { DataTable, fmtDate, fmtNumber, InitialsAvatar, PageHeader, Panel, StatusBadge, Td } from '@/components/admin/ui'
import { adminStatusAction, saveAdminAction } from '../panel-actions'

const ROLE_OPTIONS = [
  { value: 'admin', label: 'Admin' },
  { value: 'super_admin', label: 'Super Admin' },
]

function AdminFields({ a }: { a?: AdminRow }) {
  return (
    <FormGrid>
      {a ? <input type="hidden" name="id" value={a.id} /> : null}
      <TextInput label="Full name" name="name" required defaultValue={a?.name} />
      <TextInput label="Email or username" name="login" required defaultValue={a ? (a.username ?? a.email) : ''} hint="Used to sign in." />
      <SelectInput label="Role" name="role" defaultValue={a?.role ?? 'admin'} options={ROLE_OPTIONS} />
      <TextInput
        label={a ? 'New password' : 'Password'}
        name="password"
        type="password"
        autoComplete="new-password"
        required={!a}
        hint={a ? 'Leave blank to keep the current password.' : 'At least 8 characters.'}
      />
      <ImageUploadField label="Profile photo" name="photoUrl" fileName="photoFile" defaultValue={a?.photo_url} className="sm:col-span-2" />
    </FormGrid>
  )
}

export default async function AdminsPage() {
  const session = await requireAdmin({ superAdmin: true })
  const admins = await listAdmins()

  return (
    <>
      <PageHeader
        eyebrow="Super admin"
        title="Admin management"
        description="Add admins, change their details, and see how many contractors each one has added. Admins only see their own contractors."
        actions={
          <FormDialog triggerLabel="Add admin" title="Add admin" description="The new admin can sign in straight away.">
            <ActionForm action={saveAdminAction} submitLabel="Create admin">
              <AdminFields />
            </ActionForm>
          </FormDialog>
        }
      />
      <Panel title={`${fmtNumber(admins.length)} admins`}>
        <DataTable head={['Admin', 'Role', 'Contractors', 'Last login', 'Status', '']} minWidth={760}>
          {admins.map((a) => {
            const self = Number(a.id) === session.adminId
            return (
              <tr key={a.id} className="border-t border-lux-line">
                <Td>
                  <div className="flex min-w-0 items-center gap-3">
                    <InitialsAvatar name={a.name} src={a.photo_url} />
                    <div className="min-w-0">
                      <p className="truncate font-bold">
                        {a.name}
                        {self ? <span className="ml-1 text-xs font-semibold text-lux-muted">(you)</span> : null}
                      </p>
                      <p className="truncate text-xs text-lux-muted">{a.username ?? a.email}</p>
                    </div>
                  </div>
                </Td>
                <Td className="capitalize">{a.role.replace(/_/g, ' ')}</Td>
                <Td className="tabular-nums">{fmtNumber(Number(a.contractors))}</Td>
                <Td>{a.last_login_at ? fmtDate(a.last_login_at) : 'Never'}</Td>
                <Td>
                  <StatusBadge status={a.status} />
                </Td>
                <Td>
                  <div className="flex items-center justify-end gap-2">
                    <FormDialog triggerLabel="Edit" variant="edit" title={`Edit ${a.name}`}>
                      <ActionForm action={saveAdminAction} submitLabel="Save changes">
                        <AdminFields a={a} />
                      </ActionForm>
                    </FormDialog>
                    {!self ? (
                      <ActionForm action={adminStatusAction} inline submitVariant={a.status === 'active' ? 'destructive' : 'default'} submitLabel={a.status === 'active' ? 'Disable' : 'Enable'}>
                        <input type="hidden" name="id" value={a.id} />
                        <input type="hidden" name="status" value={a.status === 'active' ? 'disabled' : 'active'} />
                      </ActionForm>
                    ) : null}
                  </div>
                </Td>
              </tr>
            )
          })}
        </DataTable>
      </Panel>
    </>
  )
}
