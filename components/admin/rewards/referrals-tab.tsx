import Link from 'next/link'
import { UserPlus } from 'lucide-react'
import { getReferralSettings, listReferralsForAdmin } from '@/lib/server/referrals'
import { ActionForm } from '@/components/admin/action-form'
import { CheckboxInput, FormGrid, TextInput } from '@/components/admin/fields'
import { DataTable, EmptyState, Panel, StatusBadge, Td } from '@/components/admin/ui'
import { saveReferralSettingsAction } from '@/app/admin/(panel)/panel-actions'

export async function ReferralsTab() {
  const [settings, list] = await Promise.all([getReferralSettings(), listReferralsForAdmin()])

  return (
    <div className="flex flex-col gap-6">
      <Panel
        title="Referral points"
        description="Points are credited automatically when a referred contractor's account is approved. Changes apply to approvals from now on."
      >
        <ActionForm action={saveReferralSettingsAction} submitLabel="Save referral settings">
          <FormGrid>
            <TextInput
              label="Points to the contractor who refers"
              name="referrerPoints"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              required
              defaultValue={settings.referrerPoints}
            />
            <TextInput
              label="Welcome points to the new contractor"
              name="newMemberPoints"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              required
              defaultValue={settings.newMemberPoints}
              hint="Use 0 to give nothing to the new contractor."
            />
          </FormGrid>
          <CheckboxInput label="Referral programme is on (shows Refer & Earn in the contractor app)" name="enabled" defaultChecked={settings.enabled} />
        </ActionForm>
      </Panel>

      <Panel
        title={`Referrals (${list.total})`}
        description={`${list.totalPoints.toLocaleString('en-IN')} referral points credited so far.`}
        icon={UserPlus}
      >
        {list.rows.length === 0 ? (
          <EmptyState title="No referrals yet" description="Contractors can share their code from Profile > Refer & Earn." icon={UserPlus} />
        ) : (
          <DataTable head={['New contractor', 'Referred by', 'Status', 'Signed up', 'Points credited']} minWidth={720}>
            {list.rows.map((r) => (
              <tr key={r.id}>
                <Td>
                  <Link href={`/admin/contractors/${r.id}`} className="font-semibold hover:underline">
                    {r.name}
                  </Link>
                  <p className="text-xs text-lux-muted">{r.code}</p>
                </Td>
                <Td>
                  <Link href={`/admin/contractors/${r.referrerId}`} className="font-semibold hover:underline">
                    {r.referrerName}
                  </Link>
                  <p className="text-xs text-lux-muted">{r.referrerCode}</p>
                </Td>
                <Td>
                  <StatusBadge status={r.accountStatus} />
                </Td>
                <Td className="whitespace-nowrap">{new Date(r.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</Td>
                <Td className="font-semibold">{r.pointsAwarded > 0 ? `+${r.pointsAwarded.toLocaleString('en-IN')}` : '—'}</Td>
              </tr>
            ))}
          </DataTable>
        )}
      </Panel>
    </div>
  )
}
