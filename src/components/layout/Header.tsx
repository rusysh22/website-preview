'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ClipboardList, Menu, Search, X, ArrowRight } from 'lucide-react'
import { useQuote } from '@/lib/quote-store'
import type { CategoryLite, EnterpriseLite, ProductLite } from '@/lib/types'
import { SearchDialog } from './SearchDialog'

type Props = {
  announcement?: string | null
  enterprises: EnterpriseLite[]
  categories: CategoryLite[]
  products: ProductLite[]
}

const NAV = [
  { href: '/business', label: 'For business' },
  { href: '/experiences', label: 'Treks' },
  { href: '/impact', label: 'Impact' },
  { href: '/about', label: 'About' },
]

export function Header({ announcement, enterprises, categories, products }: Props) {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [mega, setMega] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [search, setSearch] = useState(false)
  const count = useQuote((s) => s.items.length)
  const openDrawer = useQuote((s) => s.openDrawer)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const catalogue = enterprises.filter((e) => e.type === 'catalogue')

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  // Close menus on navigation (prev-value pattern instead of setState in an effect)
  const [prevPath, setPrevPath] = useState(pathname)
  if (prevPath !== pathname) {
    setPrevPath(pathname)
    setMega(false)
    setMobile(false)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearch(true)
      }
      if (e.key === 'Escape') setMega(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    document.body.style.overflow = mobile ? 'hidden' : ''
  }, [mobile])

  const openMega = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    setMega(true)
  }
  const closeMega = () => {
    closeTimer.current = setTimeout(() => setMega(false), 140)
  }
  const active = (href: string) => pathname === href || pathname.startsWith(href + '/')

  return (
    <>
      {announcement ? (
        <div className="bg-maroon-dark text-sand">
          <p className="container-x py-2 text-center text-[12.5px] font-medium tracking-wide">{announcement}</p>
        </div>
      ) : null}

      <header
        className={`sticky top-0 z-40 border-b transition-[background,box-shadow,border-color] duration-300 ${
          scrolled || mega ? 'border-sand-3/70 bg-sand/92 shadow-[0_6px_24px_-16px_rgb(42_26_24/.35)] backdrop-blur-xl' : 'border-transparent bg-sand'
        }`}
      >
        <div className={`container-x flex items-center gap-3 transition-[height] duration-300 ${scrolled ? 'h-16' : 'h-[76px]'}`}>
          <button
            className="-ml-2 grid size-11 place-items-center rounded-full hover:bg-sand-2 lg:hidden"
            onClick={() => setMobile(true)}
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </button>

          <Link href="/" className="flex shrink-0 items-center" aria-label="Muntigunung home">
            <Image src="/logo.png" alt="Muntigunung" width={170} height={74} priority className={`w-auto transition-[height] duration-300 ${scrolled ? 'h-9' : 'h-11'}`} />
          </Link>

          <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Main">
            <div onMouseEnter={openMega} onMouseLeave={closeMega}>
              <button
                className={`flex h-11 items-center gap-1 rounded-full px-4 text-[15px] font-semibold transition hover:bg-sand-2 ${
                  active('/shop') || active('/product') ? 'text-maroon' : ''
                }`}
                aria-expanded={mega}
                aria-controls="mega-menu"
                onClick={() => setMega((v) => !v)}
              >
                Shop <ChevronDown className={`size-4 transition ${mega ? 'rotate-180' : ''}`} />
              </button>
            </div>
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`flex h-11 items-center rounded-full px-4 text-[15px] font-semibold transition hover:bg-sand-2 ${active(n.href) ? 'text-maroon' : ''}`}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <button
              onClick={() => setSearch(true)}
              className="hidden h-11 w-[260px] items-center gap-2.5 rounded-full border border-sand-3 bg-white px-4 text-left text-sm text-ink-soft transition hover:border-ink/25 md:flex"
            >
              <Search className="size-4" />
              <span className="flex-1">Search products</span>
              <kbd className="rounded-md border border-sand-3 px-1.5 py-0.5 text-[11px] font-semibold">⌘K</kbd>
            </button>
            <button onClick={() => setSearch(true)} className="grid size-11 place-items-center rounded-full hover:bg-sand-2 md:hidden" aria-label="Search">
              <Search className="size-5" />
            </button>
            <Link href="/contact" className="hidden h-11 items-center rounded-full px-4 text-[15px] font-semibold hover:bg-sand-2 xl:flex">
              Contact
            </Link>
            <button
              onClick={() => openDrawer(true)}
              className="relative flex h-11 items-center gap-2 rounded-full bg-maroon pr-4 pl-3.5 text-sand transition hover:bg-maroon-dark"
              aria-label={`Quote list, ${count} items`}
            >
              <ClipboardList className="size-[18px]" />
              <span className="hidden text-sm font-semibold sm:inline">Quote list</span>
              <span
                key={count}
                className={`grid min-w-6 place-items-center rounded-full px-1.5 text-xs font-bold ${count ? 'animate-[fade-up_.4s_ease] bg-gold-soft text-maroon-dark' : 'bg-white/15'}`}
              >
                {count}
              </span>
            </button>
          </div>
        </div>

        {/* Mega menu */}
        <div
          id="mega-menu"
          onMouseEnter={openMega}
          onMouseLeave={closeMega}
          className={`absolute inset-x-0 top-full hidden border-b border-sand-3 bg-sand shadow-[var(--shadow-lift)] transition duration-200 lg:block ${
            mega ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0'
          }`}
        >
          <div className="container-x grid grid-cols-[1fr_1fr_1fr_1.15fr] gap-8 py-9">
            {catalogue.map((e) => (
              <div key={e.slug}>
                <Link href={`/shop/${e.slug}`} className="group mb-3 flex items-center gap-2.5">
                  <span className="size-2.5 rounded-full" style={{ background: e.color }} />
                  <span className="text-[17px] font-extrabold group-hover:underline">{e.name}</span>
                </Link>
                <p className="mb-4 text-[13.5px] leading-snug text-ink-soft">{e.kind}</p>
                <ul className="space-y-1">
                  {categories
                    .filter((c) => c.enterprise === e.slug)
                    .map((c) => (
                      <li key={c.slug}>
                        <Link href={`/shop/${e.slug}?category=${c.slug}`} className="block rounded-lg py-1.5 text-[15px] font-medium text-ink/85 hover:text-maroon">
                          {c.name}
                        </Link>
                      </li>
                    ))}
                  <li>
                    <Link href={`/shop/${e.slug}`} className="mt-1 inline-flex items-center gap-1 py-1.5 text-sm font-bold" style={{ color: e.color }}>
                      All {e.name} <ArrowRight className="size-3.5" />
                    </Link>
                  </li>
                </ul>
              </div>
            ))}
            <div className="grid grid-rows-2 gap-4">
              <Link href="/shop" className="group relative overflow-hidden rounded-[20px] bg-maroon p-5 text-sand">
                <p className="text-xl font-extrabold">Shop all products</p>
                <ArrowRight className="absolute right-5 bottom-5 size-5 transition group-hover:translate-x-1" />
              </Link>
              <Link href="/business" className="group relative overflow-hidden rounded-[20px] bg-sand-2 p-5">
                <p className="text-xl font-extrabold">Hotels, gifts & custom</p>
                <ArrowRight className="absolute right-5 bottom-5 size-5 transition group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <div className={`fixed inset-0 z-50 lg:hidden ${mobile ? '' : 'pointer-events-none'}`} aria-hidden={!mobile}>
        <div className={`absolute inset-0 bg-ink/40 transition-opacity ${mobile ? 'opacity-100' : 'opacity-0'}`} onClick={() => setMobile(false)} />
        <aside
          className={`absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col bg-sand shadow-2xl transition-transform duration-300 ${mobile ? 'translate-x-0' : '-translate-x-full'}`}
          aria-label="Menu"
        >
          <div className="flex h-16 items-center justify-between border-b border-sand-3 px-4">
            <Image src="/logo.png" alt="Muntigunung" width={140} height={60} className="h-9 w-auto" />
            <button onClick={() => setMobile(false)} className="grid size-11 place-items-center rounded-full hover:bg-sand-2" aria-label="Close menu">
              <X className="size-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-5">
            <Link href="/shop" className="btn-primary w-full">Shop all products</Link>
            <div className="mt-6 space-y-2">
              {catalogue.map((e) => (
                <details key={e.slug} className="group rounded-2xl bg-white px-4">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 font-bold">
                    <span className="size-2.5 rounded-full" style={{ background: e.color }} />
                    {e.name}
                    <span className="text-sm font-medium text-ink-soft">{e.kind}</span>
                    <ChevronDown className="ml-auto size-4 transition group-open:rotate-180" />
                  </summary>
                  <ul className="pb-3">
                    {categories
                      .filter((c) => c.enterprise === e.slug)
                      .map((c) => (
                        <li key={c.slug}>
                          <Link href={`/shop/${e.slug}?category=${c.slug}`} className="flex min-h-11 items-center pl-5.5 text-[15px] text-ink/85">
                            {c.name}
                          </Link>
                        </li>
                      ))}
                    <li>
                      <Link href={`/shop/${e.slug}`} className="flex min-h-11 items-center pl-5.5 text-[15px] font-bold" style={{ color: e.color }}>
                        View all
                      </Link>
                    </li>
                  </ul>
                </details>
              ))}
            </div>
            <nav className="mt-6 border-t border-sand-3 pt-4" aria-label="Mobile">
              {[...NAV, { href: '/contact', label: 'Contact' }, { href: '/quote', label: 'Quote list' }].map((n) => (
                <Link key={n.href} href={n.href} className="flex min-h-12 items-center text-lg font-bold">
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="border-t border-sand-3 p-4">
            <button onClick={() => { setMobile(false); setSearch(true) }} className="flex h-12 w-full items-center gap-2.5 rounded-full border border-sand-3 bg-white px-4 text-ink-soft">
              <Search className="size-4" /> Search products
            </button>
          </div>
        </aside>
      </div>

      <SearchDialog open={search} onClose={() => setSearch(false)} products={products} enterprises={catalogue} />
    </>
  )
}
