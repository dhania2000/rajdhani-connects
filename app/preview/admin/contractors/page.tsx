import { ContractorList } from '@/components/lux/contractor-list'

const valid = ['all', 'pending', 'active', 'suspended', 'inactive'] as const
type F = (typeof valid)[number]

export default async function PreviewContractors({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams
  const initial: F = valid.includes(status as F) ? (status as F) : 'all'
  return <ContractorList key={initial} initialFilter={initial} />
}
