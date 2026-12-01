import Link from 'next/link'
import type { SiteSetting } from '@/payload-types'
import type { EnterpriseLite } from '@/lib/types'
import { Emblem } from '@/components/ui/Emblem'

export function Footer({ settings, enterprises }: { settings: SiteSetting; enterprises: EnterpriseLite[] }) {
  const col = 'space-y-2.5 text-[15px] text-sand/75'
  const link = 'hover:text-sand transition'
  return (
    <footer className="mt-24 bg-maroon-dark text-sand">
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.2fr]">
        <div>
          <div className="flex items-center gap-3">
            <Emblem className="h-11 w-auto text-maroon" />
            <span className="text-lg font-extrabold tracking-[0.14em]">MUNTIGUNUNG</span>
          </div>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-sand/70">{settings.footerBlurb}</p>
        </div>
        <div>
          <h3 className="col-title mb-4 text-gold-soft">Enterprises</h3>
          <ul className={col}>
            {enterprises.map((e) => (
              <li key={e.slug}>
                <Link className={link} href={e.type === 'experiences' ? '/experiences' : `/shop/${e.slug}`}>
                  {e.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="col-title mb-4 text-gold-soft">Shop & order</h3>
          <ul className={col}>
            <li><Link className={link} href="/shop">All products</Link></li>
            <li><Link className={link} href="/quote">Quote list</Link></li>
            <li><Link className={link} href="/business">For business</Link></li>
            <li><Link className={link} href="/experiences">Book a group trek</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="col-title mb-4 text-gold-soft">Company</h3>
          <ul className={col}>
            <li><Link className={link} href="/about">About us</Link></li>
            <li><Link className={link} href="/impact">Impact</Link></li>
            <li><Link className={link} href="/contact">Contact</Link></li>
            {(settings.socials || []).map((s) => (
              <li key={s.id}><a className={link} href={s.url} target="_blank" rel="noreferrer">{s.label}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="col-title mb-4 text-gold-soft">Visit</h3>
          <div className="space-y-4 text-[15px] leading-relaxed text-sand/75">
            <p className="whitespace-pre-line">{settings.productionAddress}</p>
            <p className="whitespace-pre-line">{settings.shopAddress}</p>
            {settings.officeHours && <p className="text-sm text-sand/55">{settings.officeHours}</p>}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-6 text-[13px] text-sand/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} PT Munti Cahaya Sejahtera · Muntigunung Community Social Enterprise</p>
          <p>Prices are shared in your quote. English · <span className="opacity-70">Bahasa Indonesia coming soon</span></p>
        </div>
      </div>
    </footer>
  )
}
