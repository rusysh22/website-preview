/** Lightweight, serialisable shapes passed from server to client components. */

export type Img = { url: string; alt: string; width?: number | null; height?: number | null }

export type EnterpriseLite = {
  id: number
  slug: string
  name: string
  kind: string
  color: string
  tagline: string
  type: 'catalogue' | 'experiences'
  image?: Img | null
}

export type CategoryLite = { id: number; slug: string; name: string; enterprise: string; image?: Img | null }

export type BusinessUse = 'hotels' | 'gifts' | 'retail' | 'custom'

export type ProductLite = {
  id: number
  slug: string
  name: string
  code: string
  short: string
  material: string
  enterprise: { slug: string; name: string; color: string }
  category: { slug: string; name: string }
  image: Img | null
  image2: Img | null
  thumb: string | null
  moq: number | null
  unit: string
  options: number
  firstVariant: string | null
  firstFinish: string | null
  forBusiness: BusinessUse[]
  featured: boolean
  isNew: boolean
  order: number
  createdAt: string
  tags: string[]
}

export type Variant = { id: string; label: string; swatch?: string | null; image?: Img | null }

export type ProductFull = ProductLite & {
  description: string
  size: string
  leadTime: string
  care: string
  images: Img[]
  variants: Variant[]
  finishes: { id: string; label: string }[]
  enterpriseStory: string
  enterpriseTeam: string
}
