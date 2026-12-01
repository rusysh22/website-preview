import type { Metadata } from 'next'
import { Suspense } from 'react'
import { ShopBrowser } from '@/components/shop/ShopBrowser'
import { Breadcrumbs } from '@/components/ui/Section'
import { getCategories, getEnterprises, getProducts, toEnterpriseLite } from '@/lib/catalog'

export const metadata: Metadata = {
  title: 'Shop all products',
  description: 'Every product from Munti Batik, Munti Kriya and Munti Boga. Build a quote list and send one request.',
}

export default async function ShopPage() {
  const [products, enterprises, categories] = await Promise.all([getProducts(), getEnterprises(), getCategories()])
  const catalogue = enterprises.filter((e) => e.type === 'catalogue').map(toEnterpriseLite)
  return (
    <div className="container-x pt-8 pb-10">
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Shop' }]} />
      <div className="mt-6 mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h1 className="h-section">The catalogue</h1>
          <p className="lead mt-3">
            Every product from Munti Batik, Kriya and Boga. Prices are shared in your quote, based on quantity and
            specification.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {catalogue.map((e) => (
            <a key={e.slug} href={`/shop/${e.slug}`} className="chip hover:border-ink/30">
              <span className="size-2 rounded-full" style={{ background: e.color }} /> {e.name}
            </a>
          ))}
        </div>
      </div>
      <Suspense>
        <ShopBrowser products={products} enterprises={catalogue} categories={categories} />
      </Suspense>
    </div>
  )
}
