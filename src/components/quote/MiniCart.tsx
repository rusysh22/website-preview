'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { ArrowRight, ClipboardList, Minus, Plus, Trash2, X } from 'lucide-react'
import { groupByEnterprise, useQuote } from '@/lib/quote-store'

export function QuoteProvider() {
  useEffect(() => {
    useQuote.persist.rehydrate()
  }, [])
  return <MiniCart />
}

export function QtyStepper({
  value,
  onChange,
  size = 'md',
  label = 'Quantity',
}: {
  value: number
  onChange: (n: number) => void
  size?: 'sm' | 'md'
  label?: string
}) {
  const h = size === 'sm' ? 'h-10' : 'h-12'
  const w = size === 'sm' ? 'w-10' : 'w-12'
  return (
    <div className={`inline-flex ${h} items-center rounded-full border border-sand-3 bg-white`} role="group" aria-label={label}>
      <button type="button" className={`grid ${h} ${w} place-items-center rounded-full hover:bg-sand-2 disabled:opacity-40`} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease">
        <Minus className="size-4" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        value={value}
        onChange={(e) => onChange(Math.max(1, parseInt(e.target.value || '1', 10) || 1))}
        className="w-14 [appearance:textfield] bg-transparent text-center font-semibold outline-none [&::-webkit-inner-spin-button]:appearance-none"
        aria-label={label}
      />
      <button type="button" className={`grid ${h} ${w} place-items-center rounded-full hover:bg-sand-2`} onClick={() => onChange(value + 1)} aria-label="Increase">
        <Plus className="size-4" />
      </button>
    </div>
  )
}

function MiniCart() {
  const { items, drawerOpen, openDrawer, setQty, remove, lastAddedKey } = useQuote()
  const pathname = usePathname()
  const groups = groupByEnterprise(items)

  useEffect(() => {
    openDrawer(false)
  }, [pathname, openDrawer])

  useEffect(() => {
    if (!drawerOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && openDrawer(false)
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [drawerOpen, openDrawer])

  return (
    <div className={`fixed inset-0 z-[55] ${drawerOpen ? '' : 'pointer-events-none'}`} aria-hidden={!drawerOpen}>
      <div className={`absolute inset-0 bg-ink/40 transition-opacity duration-300 ${drawerOpen ? 'opacity-100' : 'opacity-0'}`} onClick={() => openDrawer(false)} />
      <aside
        role="dialog"
        aria-label="Quote list"
        className={`absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-sand shadow-2xl transition-transform duration-300 ease-out ${
          drawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-sand-3 px-5 py-4">
          <div>
            <h2 className="text-lg font-extrabold">Your quote list</h2>
            <p className="text-sm text-ink-soft">
              {items.length} item{items.length === 1 ? '' : 's'} · {groups.length} team{groups.length === 1 ? '' : 's'}
            </p>
          </div>
          <button onClick={() => openDrawer(false)} className="grid size-11 place-items-center rounded-full hover:bg-sand-2" aria-label="Close quote list">
            <X className="size-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="grid size-16 place-items-center rounded-full bg-sand-2 text-maroon">
              <ClipboardList className="size-7" />
            </span>
            <p className="mt-5 text-lg font-bold">Your quote list is empty</p>
            <p className="mt-2 text-ink-soft">Add products from any enterprise and we’ll prepare one quote for all of them.</p>
            <Link href="/shop" className="btn-primary mt-6">Browse the catalogue</Link>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
              {groups.map((g) => (
                <section key={g.enterprise.slug}>
                  <p className="mb-2.5 flex items-center gap-2 text-xs font-bold tracking-wider uppercase" style={{ color: g.enterprise.color }}>
                    <span className="size-2 rounded-full" style={{ background: g.enterprise.color }} /> {g.enterprise.name}
                  </p>
                  <ul className="space-y-3">
                    {g.items.map((i) => (
                      <li
                        key={i.key}
                        className={`flex gap-3.5 rounded-2xl bg-white p-3 ${i.key === lastAddedKey ? 'animate-slide-in ring-2 ring-gold/40' : ''}`}
                      >
                        <Link href={`/product/${i.slug}`} className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-sand-2">
                          {i.image && <Image src={i.image} alt="" fill sizes="80px" className="object-cover" />}
                        </Link>
                        <div className="min-w-0 flex-1">
                          <Link href={`/product/${i.slug}`} className="line-clamp-2 leading-snug font-semibold hover:underline">{i.name}</Link>
                          <p className="mt-0.5 truncate text-[13px] text-ink-soft">
                            {i.code}{i.variant ? ` · ${i.variant}` : ''}{i.finish ? ` · ${i.finish}` : ''}
                          </p>
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <QtyStepper size="sm" value={i.qty} onChange={(n) => setQty(i.key, n)} />
                            <button onClick={() => remove(i.key)} className="grid size-10 place-items-center rounded-full text-ink-soft hover:bg-sand-2 hover:text-maroon" aria-label={`Remove ${i.name}`}>
                              <Trash2 className="size-4" />
                            </button>
                          </div>
                          {i.moq && i.qty < i.moq ? (
                            <p className="mt-1.5 text-[12px] font-medium text-lelana">Below wholesale minimum of {i.moq} {i.unit}</p>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
            <div className="space-y-2.5 border-t border-sand-3 bg-white/60 p-5">
              <p className="text-[13px] text-ink-soft">No payment now. Each team replies with prices and lead times.</p>
              <Link href="/quote/request" className="btn-primary w-full">
                Request a quote <ArrowRight className="size-4" />
              </Link>
              <Link href="/quote" className="btn-light w-full">View quote list</Link>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
