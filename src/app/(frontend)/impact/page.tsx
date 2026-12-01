import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Breadcrumbs } from '@/components/ui/Section'
import { getStoryPage, toImg } from '@/lib/catalog'

export const metadata: Metadata = {
  title: 'Impact',
  description: 'How water, work and education changed life in Muntigunung, North-East Bali.',
}

export default async function ImpactPage() {
  const s = await getStoryPage()
  const hero = toImg(s.impactImage, 'large')
  return (
    <>
      <section className="container-x pt-8">
        <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Impact' }]} />
        <div className="mt-8 grid items-end gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <h1 className="h-display">{s.impactTitle}</h1>
            <p className="lead mt-6 max-w-xl">{s.impactIntro}</p>
          </div>
          {hero && (
            <div className="relative aspect-[4/3] overflow-hidden rounded-[30px]">
              <Image src={hero.url} alt={hero.alt} fill priority sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
            </div>
          )}
        </div>
      </section>

      <section className="container-x pt-20 pb-12">
        <h2 className="h-section">Six programs, one community</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {(s.programs || []).map((p) => {
            const img = toImg(p.image, 'card')
            return (
              <article key={p.id} className="card overflow-hidden">
                <div className="relative aspect-[16/10] bg-sand-2">
                  {img && <Image src={img.url} alt={img.alt} fill sizes="(min-width:1024px) 33vw, 50vw" className="object-cover" />}
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-extrabold">{p.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-ink-soft">{p.text}</p>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="container-x py-16">
        <h2 className="h-section">Timeline</h2>
        <ol className="relative mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {(s.timeline || []).map((t) => (
            <li key={t.id} className="relative border-t-2 border-maroon/20 pt-6">
              <span className="absolute -top-[9px] left-0 size-4 rounded-full border-4 border-sand bg-maroon" />
              <p className="text-3xl font-extrabold text-maroon">{t.year}</p>
              <p className="mt-2 font-bold">{t.title}</p>
              <p className="mt-1 leading-relaxed text-ink-soft">{t.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="container-x pt-8">
        <div className="flex flex-col items-start gap-6 rounded-[30px] bg-sand-2 p-8 sm:p-12 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-3xl font-extrabold">Every order and every trek supports this work</h2>
            <p className="mt-3 text-ink-soft">Profits are reinvested in water, health, education and jobs in Muntigunung.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/shop" className="btn-primary">Shop the catalogue <ArrowRight className="size-4" /></Link>
            <Link href="/experiences" className="btn-light">Book a trek</Link>
          </div>
        </div>
      </section>
    </>
  )
}
