import type { MetadataRoute } from 'next'
import { getEnterprises, getProducts } from '@/lib/catalog'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const [products, enterprises] = await Promise.all([getProducts(), getEnterprises()])
  const pages = ['', '/shop', '/business', '/experiences', '/impact', '/about', '/contact']
  return [
    ...pages.map((p) => ({ url: base + p, changeFrequency: 'weekly' as const, priority: p ? 0.8 : 1 })),
    ...enterprises.filter((e) => e.type === 'catalogue').map((e) => ({ url: `${base}/shop/${e.slug}`, priority: 0.8 })),
    ...products.map((p) => ({ url: `${base}/product/${p.slug}`, priority: 0.6 })),
  ]
}
