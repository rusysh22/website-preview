import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ProductCard } from '@/components/shop/ProductCard'
import { ProductView } from '@/components/shop/ProductView'
import { Breadcrumbs, SectionHead } from '@/components/ui/Section'
import { getProduct, getProducts } from '@/lib/catalog'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug)
  if (!p) return {}
  return {
    title: `${p.name} (${p.code})`,
    description: p.short,
    openGraph: { title: p.name, description: p.short, images: p.images[0] ? [p.images[0].url] : [] },
  }
}

export default async function ProductPage({ params }: Props) {
  const p = await getProduct((await params).slug)
  if (!p) notFound()
  const all = await getProducts()
  const related = [
    ...all.filter((x) => x.id !== p.id && x.category.slug === p.category.slug),
    ...all.filter((x) => x.id !== p.id && x.category.slug !== p.category.slug && x.enterprise.slug === p.enterprise.slug),
  ].slice(0, 4)

  const site = process.env.NEXT_PUBLIC_SITE_URL || ''
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    sku: p.code,
    description: p.description,
    image: p.images.map((i) => site + i.url),
    material: p.material,
    category: p.category.name,
    brand: { '@type': 'Brand', name: p.enterprise.name },
  }

  return (
    <div className="container-x pt-6 pb-10">
      <div className="mb-6">
        <Breadcrumbs
          items={[
            { href: '/', label: 'Home' },
            { href: '/shop', label: 'Shop' },
            { href: `/shop/${p.enterprise.slug}`, label: p.enterprise.name },
            { href: `/shop/${p.enterprise.slug}?category=${p.category.slug}`, label: p.category.name },
            { label: p.name },
          ]}
        />
      </div>
      <ProductView p={p} />

      {related.length > 0 && (
        <section className="mt-24">
          <SectionHead title="Often ordered together" link={{ href: `/shop/${p.enterprise.slug}`, label: `More from ${p.enterprise.name}` }} />
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">
            {related.map((r) => (
              <ProductCard key={r.id} p={r} />
            ))}
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  )
}
