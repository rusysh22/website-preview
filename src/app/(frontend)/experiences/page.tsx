import type { Metadata } from 'next'
import Image from 'next/image'
import { Award, Check, Clock, Users } from 'lucide-react'
import { TrekForm } from '@/components/home/Forms'
import { Breadcrumbs } from '@/components/ui/Section'
import { getEnterprise, getExperiences, toImg } from '@/lib/catalog'

export const metadata: Metadata = {
  title: 'Treks & visits · Munti Lelana',
  description: 'Private treks through the upper villages of Muntigunung, guided by locals. Hotel pickup, breakfast with a volcano view and lunch by the sea.',
}

export default async function ExperiencesPage() {
  const [experiences, lelana] = await Promise.all([getExperiences(), getEnterprise('lelana')])
  const hero = toImg(lelana?.heroImage, 'large')
  const main = experiences[0]

  return (
    <>
      <section className="container-x pt-6">
        <div className="relative isolate overflow-hidden rounded-[32px] text-white">
          {hero && <Image src={hero.url} alt={hero.alt} fill priority sizes="100vw" className="-z-10 object-cover" />}
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#5a250b]/95 via-[#7a3511]/70 to-transparent" />
          <div className="max-w-2xl px-6 pt-10 pb-14 sm:px-12 lg:pt-14 lg:pb-24">
            <div className="[&_*]:!text-white/75"><Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Treks & visits' }]} /></div>
            <h1 className="h-display mt-12">Walk with the people who live here</h1>
            <p className="mt-5 text-lg leading-relaxed text-white/85">{lelana?.story}</p>
            <div className="mt-7 flex flex-wrap gap-2">
              {[[Award, 'Skål Sustainable Tourism Award'], [Users, 'Private groups of 2–10'], [Clock, 'Hotel pickup from 5:00']].map(([Icon, t]) => {
                const I = Icon as typeof Award
                return (
                  <span key={t as string} className="inline-flex min-h-9 items-center gap-2 rounded-full bg-white/15 px-3.5 text-sm font-medium ring-1 ring-white/25 backdrop-blur">
                    <I className="size-4" /> {t as string}
                  </span>
                )
              })}
            </div>
            <a href="#inquiry" className="btn mt-8 h-14 bg-white px-8 text-base text-lelana hover:bg-sand">Send a group inquiry</a>
          </div>
        </div>
      </section>

      <section className="container-x py-20">
        <h2 className="h-section">Choose your experience</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {experiences.map((x) => {
            const img = toImg(x.image, 'card')
            return (
              <article key={x.id} className="card flex flex-col overflow-hidden">
                <div className="relative aspect-[4/3] bg-sand-2">
                  {img && <Image src={img.url} alt={img.alt} fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover" />}
                  <span className="badge absolute top-4 left-4 bg-white text-lelana">{x.level}</span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-xl font-extrabold">{x.name}</h3>
                  <p className="mt-1 text-sm font-semibold text-ink-soft">{x.duration}</p>
                  <p className="mt-3 flex-1 leading-relaxed text-ink-soft">{x.shortDescription}</p>
                  <details className="group mt-5 border-t border-sand-3 pt-4">
                    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-bold text-lelana">
                      View itinerary <span className="transition group-open:rotate-45">+</span>
                    </summary>
                    <ol className="mt-2 space-y-2.5 text-sm">
                      {(x.itinerary || []).map((s) => (
                        <li key={s.id} className="flex gap-3"><span className="w-12 shrink-0 font-bold">{s.time}</span><span className="text-ink-soft">{s.text}</span></li>
                      ))}
                    </ol>
                  </details>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {main && (
        <section className="bg-white/50 py-20">
          <div className="container-x grid gap-12 lg:grid-cols-2">
            <div>
              <h2 className="h-section">From lakeside Songan to lunch by the sea</h2>
              <p className="lead mt-4">{main.description}</p>
              <ol className="relative mt-10 space-y-6 border-l-2 border-lelana/25 pl-7">
                {(main.itinerary || []).map((s) => (
                  <li key={s.id} className="relative">
                    <span className="absolute top-1 -left-[37px] size-4 rounded-full border-4 border-sand bg-lelana" />
                    <p className="text-sm font-extrabold text-lelana">{s.time}</p>
                    <p className="font-semibold">{s.text}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                {(main.gallery || []).map((m, i) => {
                  const g = toImg(m, 'large')
                  return g ? (
                    <div key={g.url} className={`relative overflow-hidden rounded-[22px] bg-sand-2 ${i === 0 ? 'col-span-2 aspect-[16/9]' : 'aspect-square'}`}>
                      <Image src={g.url} alt={g.alt} fill sizes="(min-width:1024px) 40vw, 90vw" className="object-cover" />
                    </div>
                  ) : null
                })}
              </div>
              <div className="card p-6">
                <h3 className="text-lg font-extrabold">Included</h3>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {(main.includes || []).map((i) => (
                    <li key={i.id} className="flex items-start gap-2.5 text-[15px]"><Check className="mt-0.5 size-4 shrink-0 text-boga" /> {i.text}</li>
                  ))}
                </ul>
                <p className="mt-5 border-t border-sand-3 pt-4 text-sm text-ink-soft">
                  Bring sports shoes, comfortable clothing, a light sweater or rain coat, sun protection and a bathing suit.
                  Please don’t give money or goods to the community; guides are paid by us.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      <section id="inquiry" className="container-x scroll-mt-24 py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <h2 className="h-section">Plan your trek</h2>
            <p className="lead mt-4">
              Tell us your date, group size and where you’re staying. The Munti Lelana team confirms availability and
              pickup time by email or WhatsApp. No payment needed now.
            </p>
            <div className="mt-8 rounded-2xl bg-lelana/10 p-5 text-[15px] leading-relaxed">
              <p className="font-bold text-lelana">Munti Lelana trekking team</p>
              <p className="mt-1 text-ink-soft">{lelana?.whatsapp} · {lelana?.inquiryEmail}</p>
            </div>
          </div>
          <div className="card p-6 sm:p-8">
            <TrekForm experiences={experiences.map((x) => ({ name: x.name }))} />
          </div>
        </div>
      </section>
    </>
  )
}
