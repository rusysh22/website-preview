import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Quote } from 'lucide-react'
import { Breadcrumbs } from '@/components/ui/Section'
import { getEnterprises, getStoryPage, toImg } from '@/lib/catalog'

export const metadata: Metadata = {
  title: 'About',
  description: 'Muntigunung Community Social Enterprise: four social enterprises born from a community development program in North-East Bali.',
}

export default async function AboutPage() {
  const [s, enterprises] = await Promise.all([getStoryPage(), getEnterprises()])
  const img = toImg(s.aboutImage, 'large')
  return (
    <>
      <section className="container-x pt-8">
        <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'About' }]} />
        <div className="mt-8 max-w-4xl">
          <h1 className="h-display">{s.aboutTitle}</h1>
          <p className="mt-6 text-[clamp(1.15rem,2vw,1.5rem)] leading-relaxed font-medium text-ink/80">{s.aboutLead}</p>
        </div>
      </section>

      {img && (
        <section className="container-x mt-12">
          <div className="relative aspect-[21/9] overflow-hidden rounded-[32px]">
            <Image src={img.url} alt={img.alt} fill priority sizes="100vw" className="object-cover" />
          </div>
        </section>
      )}

      <section className="container-x grid gap-12 py-20 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-5 text-[17px] leading-relaxed text-ink/85">
          {(s.aboutBody || []).map((p) => <p key={p.id}>{p.text}</p>)}
        </div>
        {s.quote && (
          <figure className="self-start rounded-[28px] bg-maroon p-8 text-sand sm:p-10">
            <Quote className="size-8 text-gold-soft" />
            <blockquote className="mt-4 text-xl leading-relaxed font-medium">{s.quote}</blockquote>
            <figcaption className="mt-5 text-sm text-sand/70">Muntigunung Development Program</figcaption>
          </figure>
        )}
      </section>

      <section className="bg-white/50 py-20">
        <div className="container-x">
          <h2 className="h-section">What we stand for</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(s.values || []).map((v, i) => (
              <div key={v.id} className="rounded-[22px] border border-sand-3 bg-white p-6">
                <span className="text-sm font-extrabold text-gold">0{i + 1}</span>
                <h3 className="mt-2 text-lg font-extrabold">{v.title}</h3>
                <p className="mt-1.5 text-ink-soft">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-20">
        <h2 className="h-section">Four enterprises</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {enterprises.map((e) => (
            <Link key={e.id} href={e.type === 'experiences' ? '/experiences' : `/shop/${e.slug}`} className="group flex items-start gap-5 rounded-[24px] bg-white p-6 shadow-[var(--shadow-soft)]">
              <span className="mt-1 size-3 shrink-0 rounded-full" style={{ background: e.accentColor }} />
              <span className="flex-1">
                <span className="block text-xl font-extrabold">{e.name}</span>
                <span className="mt-1 block text-ink-soft">{e.tagline}</span>
              </span>
              <ArrowRight className="mt-1 size-5 transition group-hover:translate-x-1" style={{ color: e.accentColor }} />
            </Link>
          ))}
        </div>
        <div className="mt-14">
          <h2 className="text-xl font-extrabold">Program partners</h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {(s.partners || []).map((p) => <li key={p.id} className="chip h-11 px-5 text-[15px]">{p.name}</li>)}
          </ul>
        </div>
      </section>
    </>
  )
}
