import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound, redirect } from 'next/navigation'
import { Suspense } from 'react'
import { Check } from 'lucide-react'
import { ShopBrowser } from '@/components/shop/ShopBrowser'
import { Breadcrumbs } from '@/components/ui/Section'
import { getCategories, getEnterprise, getEnterprises, getProducts, toEnterpriseLite, toImg } from '@/lib/catalog'

type Props = { params: Promise<{ enterprise: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = await getEnterprise((await params).enterprise)
  return e ? { title: `${e.name} · ${e.kind}`, description: e.tagline } : {}
}

export default async function EnterprisePage({ params }: Props) {
  const slug = (await params).enterprise
  const e = await getEnterprise(slug)
  if (!e) notFound()
  if (e.type === 'experiences') redirect('/experiences')

  const [products, enterprises, categories] = await Promise.all([getProducts(), getEnterprises(), getCategories()])
  const hero = toImg(e.heroImage, 'large')
  const count = products.filter((p) => p.enterprise.slug === slug).length

  return (
    <>
      <section className="relative overflow-hidden text-white" style={{ background: e.accentColor }}>
        <div className="container-x relative z-10 grid gap-10 py-10 md:py-16 lg:grid-cols-[1.05fr_1fr] lg:items-center">
          <div>
            <div className="[&_*]:!text-white/75">
              <Breadcrumbs items={[{ href: '/', label: 'Home' }, { href: '/shop', label: 'Shop' }, { label: e.name }]} />
            </div>
            <h1 className="h-display mt-8">{e.name}</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/85">{e.tagline}</p>
            <div className="mt-7 flex flex-wrap gap-2">
              {(e.highlights || []).map((h) => (
                <span key={h.id} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white/12 px-3.5 text-sm font-medium ring-1 ring-white/20">
                  <Check className="size-3.5" /> {h.text}
                </span>
              ))}
            </div>
          </div>
          {hero && (
            <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] shadow-2xl ring-1 ring-white/15">
              <Image src={hero.url} alt={hero.alt} fill priority sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
            </div>
          )}
        </div>
        <div className="pointer-events-none absolute -right-40 -bottom-40 size-[520px] rounded-full bg-white/6" />
      </section>

      {e.story && (
        <section className="container-x grid gap-10 py-14 lg:grid-cols-[1fr_1.4fr] lg:py-20">
          <div>
            <p className="text-xl leading-relaxed font-medium text-ink/85">{e.story}</p>
          </div>
          {(e.process || []).length > 0 && (
            <ol className="grid gap-4 sm:grid-cols-2">
              {(e.process || []).map((s, i) => (
                <li key={s.id} className="card p-6">
                  <span className="grid size-10 place-items-center rounded-full text-sm font-extrabold text-white" style={{ background: e.accentColor }}>
                    {i + 1}
                  </span>
                  <h3 className="mt-4 text-lg font-extrabold">{s.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-ink-soft">{s.text}</p>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}

      <section className="container-x pb-6">
        <div className="mb-8 flex items-end justify-between border-t border-sand-3 pt-10">
          <h2 className="h-section">Shop {e.name}</h2>
          <p className="text-sm font-semibold text-ink-soft">{count} products</p>
        </div>
        <Suspense>
          <ShopBrowser
            products={products}
            enterprises={enterprises.filter((x) => x.type === 'catalogue').map(toEnterpriseLite)}
            categories={categories}
            lockedEnterprise={slug}
          />
        </Suspense>
      </section>
    </>
  )
}
