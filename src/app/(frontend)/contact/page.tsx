import type { Metadata } from 'next'
import { MapPin, Clock } from 'lucide-react'
import { ContactRouter } from '@/components/home/Forms'
import { Breadcrumbs } from '@/components/ui/Section'
import { getEnterprises, getSiteSettings } from '@/lib/catalog'

export const metadata: Metadata = { title: 'Contact', description: 'Reach the right Muntigunung team for batik, handicrafts, whole foods or treks.' }

const BLURB: Record<string, string> = {
  batik: 'Batik pieces, shawls, dye by the metre',
  kriya: 'Hammocks, bags, lontar packaging',
  boga: 'Retail and wholesale food orders',
  lelana: 'Group treks and production visits',
}

export default async function ContactPage() {
  const [enterprises, settings] = await Promise.all([getEnterprises(), getSiteSettings()])
  const routes = enterprises.map((e) => ({
    slug: e.slug,
    name: e.name,
    kind: e.kind,
    color: e.accentColor,
    teamName: e.teamName || e.name,
    whatsapp: e.whatsapp || '',
    email: e.inquiryEmail || '',
    blurb: BLURB[e.slug] || e.tagline,
  }))
  return (
    <div className="container-x pt-8 pb-10">
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Contact' }]} />
      <div className="mt-6 mb-12 max-w-2xl">
        <h1 className="h-section">Who would you like to reach?</h1>
        <p className="lead mt-4">Choose what you need and we’ll connect you with the right team, no guessing between numbers.</p>
      </div>
      <ContactRouter routes={routes} />
      <div className="mt-16 grid gap-6 md:grid-cols-3">
        {[
          ['Development Center', settings.productionAddress],
          ['Retail shop', settings.shopAddress],
        ].map(([t, a]) => (
          <div key={t} className="flex gap-4 rounded-[22px] bg-white/60 p-6">
            <MapPin className="mt-0.5 size-5 shrink-0 text-maroon" />
            <div><p className="font-bold">{t}</p><p className="mt-1 whitespace-pre-line text-ink-soft">{a}</p></div>
          </div>
        ))}
        <div className="flex gap-4 rounded-[22px] bg-white/60 p-6">
          <Clock className="mt-0.5 size-5 shrink-0 text-maroon" />
          <div><p className="font-bold">Office hours</p><p className="mt-1 text-ink-soft">{settings.officeHours}</p><p className="mt-1 text-ink-soft">{settings.generalEmail}</p></div>
        </div>
      </div>
    </div>
  )
}
