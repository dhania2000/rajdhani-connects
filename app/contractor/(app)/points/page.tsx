import type { Metadata } from 'next'
import { PageHeader } from '@/components/contractor/layout/page-header'
import { ProductPointsView } from '@/components/contractor/points/product-points-view'
import { getProductCatalogue } from '@/lib/server/contractor-app'

export const metadata: Metadata = { title: 'Product Points – Rajdhani Connects' }

export default async function PointsPage() {
  const { categories, products } = await getProductCatalogue()
  return (
    <>
      <PageHeader title="Product Points" subtitle="Points you earn on every product" />
      <ProductPointsView categories={categories} products={products} />
    </>
  )
}
