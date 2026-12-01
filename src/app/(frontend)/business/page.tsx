import type { Metadata } from 'next'
import { BusinessTabs, type Solution } from '@/components/home/BusinessTabs'
import { Breadcrumbs } from '@/components/ui/Section'
import { getBusinessPage, getProducts, toImg, toProductLite } from '@/lib/catalog'
import type { Product } from '@/payload-types'

export const metadata: Metadata = {
  title: 'For business',
  description: 'Hammocks, amenities, gifts and custom textiles for hotels, brands, retailers and corporate buyers.',
}

export default async function BusinessPage() {
  const [page, products] = await Promise.all([getBusinessPage(), getProducts()])
  const solutions: Solution[] = (page.solutions || []).map((s) => ({
    key: s.key,
    title: s.title,
    description: s.description || '',
    image: toImg(s.image, 'large'),
    bullets: (s.bullets || []).map((b) => b.text),
    starter: ((s.starterSet || []).filter((x) => typeof x === 'object') as Product[]).map(toProductLite),
    related: products.filter((p) => p.forBusiness.includes(s.key as never)),
  }))

  return (
    <div className="container-x pt-8 pb-10">
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'For business' }]} />
      <div className="mt-6 mb-10 max-w-3xl">
        <h1 className="h-section">{page.title}</h1>
        <p className="lead mt-4">{page.intro}</p>
      </div>
      <BusinessTabs solutions={solutions} />
    </div>
  )
}
