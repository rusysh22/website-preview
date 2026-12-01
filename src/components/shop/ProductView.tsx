'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, ClipboardList, Expand, Info, Send, X } from 'lucide-react'
import { useQuote } from '@/lib/quote-store'
import type { Img, ProductFull } from '@/lib/types'
import { QtyStepper } from '@/components/quote/MiniCart'

export function ProductView({ p }: { p: ProductFull }) {
  const router = useRouter()
  const add = useQuote((s) => s.add)
  const [variant, setVariant] = useState(p.variants[0]?.label ?? null)
  const [finish, setFinish] = useState(p.finishes[0]?.label ?? null)
  const [qty, setQty] = useState(p.moq || 1)
  const [active, setActive] = useState(0)
  const [lightbox, setLightbox] = useState(false)
  const [added, setAdded] = useState(false)
  const buyRef = useRef<HTMLDivElement>(null)
  const [showSticky, setShowSticky] = useState(false)

  // Variant images go first in the gallery when selected
  const gallery: Img[] = useMemo(() => {
    const v = p.variants.find((x) => x.label === variant)
    if (v?.image && !p.images.some((i) => i.url === v.image!.url)) return [v.image, ...p.images]
    return p.images
  }, [p, variant])

  const selectVariant = (label: string) => {
    setVariant(label)
    const v = p.variants.find((x) => x.label === label)
    if (v?.image) {
      const i = p.images.findIndex((im) => im.url === v.image!.url)
      setActive(i >= 0 ? i : 0)
    }
  }

  useEffect(() => {
    const el = buyRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setShowSticky(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const doAdd = (silent = false) => {
    add(
      {
        productId: p.id,
        slug: p.slug,
        name: p.name,
        code: p.code,
        enterprise: p.enterprise,
        image: p.thumb,
        variant,
        finish,
        qty,
        moq: p.moq,
        unit: p.unit,
      },
      { silent },
    )
    setAdded(true)
    setTimeout(() => setAdded(false), 2200)
  }

  const moqMsg = p.moq
    ? qty < p.moq
      ? { tone: 'warn', text: `Below the wholesale minimum of ${p.moq} ${p.unit}. We will quote retail pricing.` }
      : { tone: 'ok', text: `Wholesale pricing applies from ${p.moq} ${p.unit}.` }
    : { tone: 'info', text: 'Flexible quantities. Your quote confirms the minimum.' }

  const current = gallery[Math.min(active, gallery.length - 1)]

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
      {/* Gallery */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="flex flex-col-reverse gap-3 md:flex-row">
          <div className="hidden flex-col gap-3 md:flex">
            {gallery.map((img, i) => (
              <button
                key={img.url + i}
                onClick={() => setActive(i)}
                className={`relative size-20 overflow-hidden rounded-2xl bg-sand-2 ring-offset-2 ring-offset-sand transition ${i === active ? 'ring-2 ring-maroon' : 'opacity-75 hover:opacity-100'}`}
                aria-label={`Show image ${i + 1}`}
                aria-current={i === active}
              >
                <Image src={img.url} alt="" fill sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>

          {/* Desktop main image */}
          <button
            onClick={() => setLightbox(true)}
            className="group relative hidden aspect-[4/5] flex-1 cursor-zoom-in overflow-hidden rounded-[26px] bg-sand-2 md:block"
            aria-label="Open image viewer"
          >
            {current && <Image key={current.url} src={current.url} alt={current.alt || p.name} fill priority sizes="(min-width:1024px) 50vw, 100vw" className="animate-[fade-up_.4s_ease] object-cover" />}
            <span className="absolute right-4 bottom-4 grid size-11 place-items-center rounded-full bg-white/90 opacity-0 shadow transition group-hover:opacity-100">
              <Expand className="size-4" />
            </span>
          </button>

          {/* Mobile swipe gallery */}
          <div className="relative md:hidden">
            <div
              className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-[22px]"
              onScroll={(e) => {
                const el = e.currentTarget
                setActive(Math.round(el.scrollLeft / el.clientWidth))
              }}
            >
              {gallery.map((img, i) => (
                <button key={img.url + i} onClick={() => setLightbox(true)} className="relative aspect-[4/5] w-full shrink-0 snap-center bg-sand-2" aria-label="Open image viewer">
                  <Image src={img.url} alt={img.alt || p.name} fill priority={i === 0} sizes="100vw" className="object-cover" />
                </button>
              ))}
            </div>
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
              {gallery.map((_, i) => (
                <span key={i} className={`h-1.5 rounded-full bg-white transition-all ${i === active ? 'w-5' : 'w-1.5 opacity-60'}`} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Buy box */}
      <div>
        <Link href={`/shop/${p.enterprise.slug}`} className="badge text-white" style={{ background: p.enterprise.color }}>
          {p.enterprise.name}
        </Link>
        <h1 className="mt-4 text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[1.08] font-extrabold">{p.name}</h1>
        <p className="mt-2 text-sm font-semibold tracking-wide text-ink-soft">CODE {p.code} · {p.category.name}</p>
        <p className="mt-5 text-[17px] leading-relaxed text-ink/80">{p.short}</p>

        <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-sand-3 text-sm">
          {[
            ['Material', p.material],
            ['Size', p.size],
            ['Minimum order', p.moq ? `${p.moq} ${p.unit}` : 'Confirmed in your quote'],
            ['Lead time', p.leadTime || 'Confirmed in your quote'],
          ].map(([k, v]) => (
            <div key={k} className="bg-white p-3.5">
              <dt className="text-xs font-semibold text-ink-soft">{k}</dt>
              <dd className="mt-0.5 font-semibold">{v || '—'}</dd>
            </div>
          ))}
        </dl>

        <div ref={buyRef} className="mt-7 space-y-6">
          {p.variants.length > 0 && (
            <fieldset>
              <legend className="mb-3 text-sm font-semibold">
                Colour / option: <span className="font-normal text-ink-soft">{variant}</span>
              </legend>
              <div className="flex flex-wrap gap-2.5">
                {p.variants.map((v) =>
                  v.swatch ? (
                    <button
                      key={v.id}
                      onClick={() => selectVariant(v.label)}
                      className={`group flex min-h-11 items-center gap-2.5 rounded-full border bg-white py-1.5 pr-4 pl-1.5 text-sm font-medium transition ${
                        variant === v.label ? 'border-maroon ring-1 ring-maroon' : 'border-sand-3 hover:border-ink/30'
                      }`}
                      aria-pressed={variant === v.label}
                    >
                      <span className="size-8 rounded-full ring-1 ring-black/10" style={{ background: v.swatch }} />
                      {v.label}
                    </button>
                  ) : (
                    <button
                      key={v.id}
                      onClick={() => selectVariant(v.label)}
                      className={`min-h-11 rounded-full border bg-white px-4 text-sm font-medium transition ${
                        variant === v.label ? 'border-maroon bg-maroon text-sand' : 'border-sand-3 hover:border-ink/30'
                      }`}
                      aria-pressed={variant === v.label}
                    >
                      {v.label}
                    </button>
                  ),
                )}
              </div>
            </fieldset>
          )}

          {p.finishes.length > 0 && (
            <fieldset>
              <legend className="mb-3 text-sm font-semibold">Finish</legend>
              <div className="flex flex-wrap gap-2.5">
                {p.finishes.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setFinish(f.label)}
                    className={`min-h-11 rounded-full border bg-white px-4 text-sm font-medium transition ${
                      finish === f.label ? 'border-maroon ring-1 ring-maroon' : 'border-sand-3 hover:border-ink/30'
                    }`}
                    aria-pressed={finish === f.label}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <div>
            <p className="mb-3 text-sm font-semibold">Quantity ({p.unit})</p>
            <div className="flex flex-wrap items-center gap-4">
              <QtyStepper value={qty} onChange={setQty} />
              <p
                aria-live="polite"
                className={`flex flex-1 items-start gap-2 text-sm font-medium ${
                  moqMsg.tone === 'warn' ? 'text-lelana' : moqMsg.tone === 'ok' ? 'text-boga' : 'text-ink-soft'
                }`}
              >
                {moqMsg.tone === 'ok' ? <Check className="mt-0.5 size-4 shrink-0" /> : <Info className="mt-0.5 size-4 shrink-0" />}
                {moqMsg.text}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button onClick={() => doAdd()} className="btn-primary h-14 flex-[1.4] text-base">
              {added ? <Check className="size-5" /> : <ClipboardList className="size-5" />}
              {added ? 'Added to quote list' : 'Add to quote list'}
            </button>
            <button
              onClick={() => {
                doAdd(true)
                router.push('/quote/request')
              }}
              className="btn-light h-14 flex-1 text-base"
            >
              <Send className="size-4" /> Request a quote
            </button>
          </div>
          <p className="text-[13px] leading-relaxed text-ink-soft">
            Prices aren’t shown online: the {p.enterpriseTeam} replies with pricing for your quantity and specification,
            usually within 1–2 working days.
          </p>
        </div>

        <div className="mt-9 divide-y divide-sand-3 border-y border-sand-3">
          <Acc title="Description" open>
            <p>{p.description}</p>
          </Acc>
          <Acc title="Specifications">
            <ul className="space-y-1.5">
              <li><b>Code:</b> {p.code}</li>
              {p.material && <li><b>Material:</b> {p.material}</li>}
              {p.size && <li><b>Size:</b> {p.size}</li>}
              {p.variants.length > 0 && <li><b>Options:</b> {p.variants.map((v) => v.label).join(', ')}</li>}
              {p.finishes.length > 0 && <li><b>Finishes:</b> {p.finishes.map((v) => v.label).join(', ')}</li>}
            </ul>
          </Acc>
          <Acc title="Lead time & ordering">
            <p>{p.leadTime || 'Confirmed in your quote.'} {p.moq ? `Wholesale pricing from ${p.moq} ${p.unit}; smaller quantities are quoted at retail price.` : 'Quantities are flexible.'}</p>
          </Acc>
          {p.care && (
            <Acc title="Care">
              <p>{p.care}</p>
            </Acc>
          )}
          {p.enterpriseStory && (
            <Acc title={`About ${p.enterprise.name}`}>
              <p>{p.enterpriseStory}</p>
            </Acc>
          )}
        </div>
      </div>

      {/* Mobile sticky add bar */}
      <div
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-sand-3 bg-sand/95 p-3 backdrop-blur-xl transition-transform duration-300 lg:hidden ${
          showSticky ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{p.name}</p>
            <p className="truncate text-xs text-ink-soft">{[variant, `${qty} ${p.unit}`].filter(Boolean).join(' · ')}</p>
          </div>
          <button onClick={() => doAdd()} className="btn-primary h-12 px-5">
            <ClipboardList className="size-4" /> Add
          </button>
        </div>
      </div>

      {lightbox && <Lightbox images={gallery} start={active} onClose={() => setLightbox(false)} name={p.name} />}
    </div>
  )
}

function Acc({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details className="group" open={open}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-bold">
        {title}
        <span className="grid size-8 place-items-center rounded-full bg-sand-2 text-lg leading-none transition group-open:rotate-45">+</span>
      </summary>
      <div className="pb-5 text-[15px] leading-relaxed text-ink/80">{children}</div>
    </details>
  )
}

function Lightbox({ images, start, onClose, name }: { images: Img[]; start: number; onClose: () => void; name: string }) {
  const [i, setI] = useState(start)
  const [zoom, setZoom] = useState(false)
  const n = images.length
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setI((x) => (x + 1) % n)
      if (e.key === 'ArrowLeft') setI((x) => (x - 1 + n) % n)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [n, onClose])
  const img = images[i]
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/95" role="dialog" aria-modal="true" aria-label={`${name} images`}>
      <button onClick={onClose} className="absolute top-4 right-4 z-10 grid size-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Close">
        <X className="size-5" />
      </button>
      <p className="absolute top-6 left-6 text-sm font-semibold text-white/70">{i + 1} / {n}</p>
      <div className={`relative h-[86dvh] w-[94vw] overflow-hidden ${zoom ? 'cursor-zoom-out' : 'cursor-zoom-in'}`} onClick={() => setZoom((z) => !z)}>
        <Image src={img.url} alt={img.alt || name} fill sizes="94vw" className={`object-contain transition-transform duration-300 ${zoom ? 'scale-[1.8]' : ''}`} />
      </div>
      {n > 1 && (
        <>
          <button onClick={() => setI((x) => (x - 1 + n) % n)} className="absolute left-3 grid size-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Previous image">
            <ChevronLeft className="size-6" />
          </button>
          <button onClick={() => setI((x) => (x + 1) % n)} className="absolute right-3 grid size-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Next image">
            <ChevronRight className="size-6" />
          </button>
        </>
      )}
    </div>
  )
}
