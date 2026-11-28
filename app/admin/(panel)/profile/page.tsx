import { notFound } from 'next/navigation'
import { requireAdmin } from '@/lib/server/auth'
import { getAdminProfile } from '@/lib/server/admins'
import { ActionForm } from '@/components/admin/action-form'
import { FormGrid, TextInput } from '@/components/admin/fields'
import { ImageUploadField } from '@/components/admin/image-upload-field'
import { InitialsAvatar, PageHeader, Panel } from '@/components/admin/ui'
import { saveProfileAction } from '../panel-actions'

export default async function ProfilePage() {
  const session = await requireAdmin()
  const profile = await getAdminProfile(session.adminId)
  if (!profile) notFound()

  return (
    <>
      <PageHeader eyebrow="Account" title="My profile" description="Your name and photo are shown in the admin panel and on contractor records you add." />
      <Panel title="Profile details">
        <div className="mb-5 flex items-center gap-4">
          <InitialsAvatar name={profile.name} src={profile.photo_url} className="size-16 text-xl" />
          <div className="min-w-0">
            <p className="truncate text-lg font-bold text-lux-ink">{profile.name}</p>
            <p className="truncate text-sm capitalize text-lux-muted">
              {profile.role.replace(/_/g, ' ')} &middot; {profile.username ?? profile.email}
            </p>
          </div>
        </div>
        <ActionForm action={saveProfileAction} submitLabel="Save profile">
          <FormGrid>
            <TextInput label="Full name" name="name" required minLength={2} maxLength={120} defaultValue={profile.name} />
            <ImageUploadField label="Profile photo" name="photoUrl" fileName="photoFile" defaultValue={profile.photo_url} />
          </FormGrid>
        </ActionForm>
      </Panel>
    </>
  )
}
