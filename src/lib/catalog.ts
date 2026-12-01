import 'server-only'
import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { Category, Enterprise, Media, Product } from '@/payload-types'
import type { CategoryLite, EnterpriseLite, Img, ProductFull, ProductLite } from './types'

export const getPayloadClient = cache(() => getPayload({ config }))

type MaybeMedia = number | Media | null | undefined

export function toImg(m: MaybeMedia, size?: 'thumb' | 'card' | 'large'): Img | null {
  if (!m || typeof m === 'number') return null
  const s = size ? m.sizes?.[size] : undefined
  const url = s?.url || m.url
  if (!url) return null
  return { url, alt: m.alt || '', width: s?.width ?? m.width, height: s?.height ?? m.height }
}

const ent = (e: number | Enterprise) => (typeof e === 'object' ? e : null)
const cat = (c: number | Category) => (typeof c === 'object' ? c : null)

export function toEnterpriseLite(e: Enterprise): EnterpriseLite {
  return {
    id: e.id,
    slug: e.slug,
    name: e.name,
    kind: e.kind,
    color: e.accentColor,
    tagline: e.tagline,
    type: (e.type as EnterpriseLite['type']) || 'catalogue',
    image: toImg(e.heroImage, 'large'),
  }
}

export function toProductLite(p: Product): ProductLite {
  const e = ent(p.enterprise)
  const c = cat(p.category)
  const imgs = (p.images || []) as MaybeMedia[]
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    code: p.code,
    short: p.shortDescription,
    material: p.material || '',
    enterprise: { slug: e?.slug || '', name: e?.name || '', color: e?.accentColor || '#8B2329' },
    category: { slug: c?.slug || '', name: c?.name || '' },
    image: toImg(imgs[0], 'card'),
    image2: toImg(imgs[1], 'card'),
    thumb: toImg(imgs[0], 'thumb')?.url || null,
    moq: p.moqQty ?? null,
    unit: p.unit || 'pcs',
    options: (p.variants?.length || 0) + (p.finishes?.length || 0),
    firstVariant: p.variants?.[0]?.label || null,
    firstFinish: p.finishes?.[0]?.label || null,
    forBusiness: (p.forBusiness || []) as ProductLite['forBusiness'],
    featured: Boolean(p.featured),
    isNew: Boolean(p.isNew),
    order: p.order ?? 0,
    createdAt: p.createdAt,
    tags: (p.tags as string[] | null) || [],
  }
}

export const getEnterprises = cache(async () => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'enterprises', sort: 'order', limit: 20, depth: 1 })
  return res.docs
})

export const getEnterprise = cache(async (slug: string) => {
  const all = await getEnterprises()
  return all.find((e) => e.slug === slug) || null
})

export const getCategories = cache(async (): Promise<CategoryLite[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'categories', sort: 'order', limit: 200, depth: 1 })
  return res.docs.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    enterprise: ent(c.enterprise)?.slug || '',
    image: toImg(c.image, 'card'),
  }))
})

export const getProductDocs = cache(async () => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'products',
    where: { status: { equals: 'published' } },
    sort: 'order',
    limit: 500,
    depth: 1,
  })
  return res.docs
})

export const getProducts = cache(async (): Promise<ProductLite[]> => (await getProductDocs()).map(toProductLite))

export const getProduct = cache(async (slug: string): Promise<ProductFull | null> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'products',
    where: { and: [{ slug: { equals: slug } }, { status: { equals: 'published' } }] },
    limit: 1,
    depth: 1,
  })
  const p = res.docs[0]
  if (!p) return null
  const e = ent(p.enterprise)
  return {
    ...toProductLite(p),
    description: p.description || p.shortDescription,
    size: p.size || '',
    leadTime: p.leadTime || '',
    care: p.care || '',
    images: ((p.images || []) as MaybeMedia[]).map((m) => toImg(m, 'large')).filter(Boolean) as Img[],
    variants: (p.variants || []).map((v, i) => ({
      id: v.id || String(i),
      label: v.label,
      swatch: v.swatch,
      image: toImg(v.image as MaybeMedia, 'large'),
    })),
    finishes: (p.finishes || []).map((f, i) => ({ id: f.id || String(i), label: f.label })),
    enterpriseStory: e?.story || '',
    enterpriseTeam: e?.teamName || e?.name || '',
  }
})

export const getExperiences = cache(async () => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'experiences', sort: 'order', limit: 20, depth: 1 })
  return res.docs
})

export const getSiteSettings = cache(async () => (await getPayloadClient()).findGlobal({ slug: 'site-settings' }))
export const getHomePage = cache(async () => (await getPayloadClient()).findGlobal({ slug: 'home-page', depth: 1 }))
export const getStoryPage = cache(async () => (await getPayloadClient()).findGlobal({ slug: 'story-page', depth: 1 }))
export const getBusinessPage = cache(async () =>
  (await getPayloadClient()).findGlobal({ slug: 'business-page', depth: 2 }),
)
