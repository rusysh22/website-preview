import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ClipboardList, LayoutGrid, MailCheck } from 'lucide-react'
import { ProductCard } from '@/components/shop/ProductCard'
import { Carousel } from '@/components/home/Interactive'
import { SectionHead } from '@/components/ui/Section'
import { Emblem } from '@/components/ui/Emblem'
import { getCategories, getEnterprises, getHomePage, getProducts, getSiteSettings, toImg } from '@/lib/catalog'

export default async function HomePage() {
  const [home, settings, enterprises, categories, products] = await Promise.all([
    getHomePage(),
    getSiteSettings(),
    getEnterprises(),
    getCategories(),
    getProducts(),
  ])
  const hero = toImg(home.heroImage, 'large')
  const featured = products.filter((p) => p.featured)
  const impactImg = toImg(home.impactImage, 'large')
  const lelanaImg = toImg(home.lelanaImage, 'large')
  const featuredCats = ['shawls', 'hammocks', 'bags', 'cashews', 'rosella', 'gift-packs']
    .map((s) => categories.find((c) => c.slug === s))
    .filter(Boolean) as typeof categories
  const howIcons = [LayoutGrid, ClipboardList, MailCheck]

  return (
    <>
      {/* HERO */}
      <section className="container-x pt-4 sm:pt-6">
        <div className="relative isolate overflow-hidden rounded-[28px] bg-maroon-dark text-sand sm:rounded-[36px]">
          {hero && <Image src={hero.url} alt={hero.alt} fill priority sizes="100vw" className="-z-10 object-cover" />}
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-maroon-dark/95 via-maroon-dark/70 to-maroon-dark/10" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-maroon-dark/70 via-transparent to-transparent" />
          <div className="grid min-h-[560px] items-end gap-10 px-6 pt-20 pb-8 sm:px-10 sm:pb-10 md:min-h-[640px] lg:grid-cols-[1.25fr_1fr] lg:px-14 lg:pb-14">
            <div className="max-w-2xl animate-fade-up">
              <h1 className="h-display">{home.heroTitle}</h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-sand/85">{home.heroSubtitle}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/shop" className="btn-sand h-14 px-7 text-base">Browse the catalogue <ArrowRight className="size-4" /></Link>
                <Link href="/experiences" className="btn h-14 px-7 text-base text-sand ring-1 ring-white/35 hover:bg-white/10">Plan a group trek</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TICKER */}
      <section aria-label="Highlights" className="mt-8 overflow-hidden border-y border-sand-3 bg-white/40 py-4">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap hover:[animation-play-state:paused]">
          {[...(settings.ticker || []), ...(settings.ticker || [])].map((t, i) => (
            <span key={i} className="flex items-center gap-10 text-[15px] font-semibold text-ink/75">
              {t.text} <Emblem className="h-4 w-auto text-maroon/60" />
            </span>
          ))}
        </div>
      </section>

      {/* ENTERPRISES */}
      <section className="container-x py-20 lg:py-28">
        <SectionHead title={home.enterprisesTitle || ''} text={home.enterprisesText} />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {enterprises.map((e) => {
            const img = toImg(e.heroImage, 'card')
            const href = e.type === 'experiences' ? '/experiences' : `/shop/${e.slug}`
            return (
              <Link key={e.id} href={href} className="group relative isolate flex aspect-[4/3] flex-col sm:aspect-[3/4] justify-end overflow-hidden rounded-[26px] p-6 text-white">
                {img && <Image src={img.url} alt={img.alt} fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="-z-10 object-cover transition duration-700 group-hover:scale-105" />}
                <div className="absolute inset-0 -z-10 opacity-90" style={{ background: `linear-gradient(to top, ${e.accentColor} 8%, ${e.accentColor}cc 30%, transparent 70%)` }} />
                <h3 className="text-2xl font-extrabold">{e.name}</h3>
                <p className="mt-2 line-clamp-3 text-[15px] leading-snug text-white/85">{e.tagline}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold">
                  {e.type === 'experiences' ? 'Plan a trek' : 'Explore'} <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="bg-white/50 py-20">
        <div className="container-x">
          <SectionHead title="From the loom, the dye pot and the solar dryer" link={{ href: '/shop', label: 'All products' }} />
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {featuredCats.map((c) => (
              <Link key={c.slug} href={`/shop/${c.enterprise}?category=${c.slug}`} className="group text-center">
                <span className="relative mx-auto block aspect-square overflow-hidden rounded-full bg-sand-2 ring-1 ring-sand-3 transition group-hover:ring-4 group-hover:ring-gold/30">
                  {c.image && <Image src={c.image.url} alt="" fill sizes="(min-width:1024px) 15vw, 45vw" className="object-cover transition duration-700 group-hover:scale-110" />}
                </span>
                <span className="mt-3 block font-bold group-hover:text-maroon">{c.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED */}
      <section className="container-x py-20 lg:py-28">
        <SectionHead title={home.featuredTitle || 'Featured'} />
        <div className="mt-10">
          <Carousel label="featured products">
            {featured.map((p) => (
              <div key={p.id} className="w-[72%] shrink-0 snap-start sm:w-[44%] md:w-[31%] lg:w-[23.5%]">
                <ProductCard p={p} sizes="(min-width:1024px) 24vw, (min-width:640px) 44vw, 72vw" />
              </div>
            ))}
          </Carousel>
        </div>
      </section>

      {/* HOW */}
      <section className="container-x">
        <div className="rounded-[32px] bg-sand-2 px-6 py-14 sm:px-10 lg:px-16 lg:py-20">
          <SectionHead title={home.howTitle || ''} align="center" />
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {(home.howSteps || []).map((s, i) => {
              const Icon = howIcons[i] || LayoutGrid
              return (
                <li key={s.id} className="relative rounded-[24px] bg-white p-7 shadow-[var(--shadow-soft)]">
                  <span className="absolute top-6 right-7 text-5xl font-extrabold text-sand-3">{i + 1}</span>
                  <span className="grid size-12 place-items-center rounded-2xl bg-maroon text-sand"><Icon className="size-5" /></span>
                  <h3 className="mt-5 text-xl font-extrabold">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-ink-soft">{s.text}</p>
                </li>
              )
            })}
          </ol>
          <div className="mt-10 text-center">
            <Link href="/shop" className="btn-primary h-13 px-8">Start a quote list <ArrowRight className="size-4" /></Link>
          </div>
        </div>
      </section>

      {/* IMPACT */}
      <section className="container-x py-20 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          {impactImg && (
            <div className="relative aspect-[5/4] overflow-hidden rounded-[30px]">
              <Image src={impactImg.url} alt={impactImg.alt} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
              <div className="absolute bottom-4 left-4 rounded-2xl bg-white/92 px-4 py-3 text-sm font-semibold shadow backdrop-blur">
                Skål International Sustainable Tourism Award · 2011
              </div>
            </div>
          )}
          <div>
            <SectionHead title={home.impactTitle || ''} text={home.impactText} />
            <Link href="/impact" className="btn-light mt-8">Read the impact story <ArrowRight className="size-4" /></Link>
          </div>
        </div>
      </section>

      {/* LELANA */}
      <section className="container-x">
        <div className="relative isolate overflow-hidden rounded-[32px] bg-lelana text-white">
          {lelanaImg && <Image src={lelanaImg.url} alt={lelanaImg.alt} fill sizes="100vw" className="-z-10 object-cover" />}
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#7a3511] via-[#7a3511]/80 to-transparent" />
          <div className="max-w-xl px-6 py-16 sm:px-12 lg:py-24">
            <h2 className="h-section">{home.lelanaTitle}</h2>
            <p className="mt-4 text-lg leading-relaxed text-white/85">{home.lelanaText}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/experiences" className="btn h-13 bg-white px-7 text-lelana hover:bg-sand">See treks <ArrowRight className="size-4" /></Link>
              <Link href="/experiences#inquiry" className="btn h-13 px-7 ring-1 ring-white/50 hover:bg-white/10">Send a group inquiry</Link>
            </div>
          </div>
        </div>
      </section>

      {/* B2B CTA */}
      <section className="container-x pt-20 lg:pt-28">
        <div className="grid gap-6 md:grid-cols-2">
          <Link href="/business" className="group rounded-[28px] bg-maroon p-8 text-sand sm:p-10">
            <h3 className="text-3xl font-extrabold">Hotels, corporate gifts, retail and custom production</h3>
            <span className="mt-6 inline-flex items-center gap-2 font-bold">Explore solutions <ArrowRight className="size-4 transition group-hover:translate-x-1" /></span>
          </Link>
          <Link href="/contact" className="group rounded-[28px] bg-white p-8 shadow-[var(--shadow-soft)] sm:p-10">
            <h3 className="text-3xl font-extrabold">Talk to the right team, first time</h3>
            <span className="mt-6 inline-flex items-center gap-2 font-bold text-maroon">Contact us <ArrowRight className="size-4 transition group-hover:translate-x-1" /></span>
          </Link>
        </div>
      </section>
    </>
  )
}
