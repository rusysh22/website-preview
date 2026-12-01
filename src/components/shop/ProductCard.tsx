'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { useQuote } from '@/lib/quote-store'
import type { ProductLite } from '@/lib/types'

export function addLite(p: ProductLite) {
  useQuote.getState().add({
    productId: p.id,
    slug: p.slug,
    name: p.name,
    code: p.code,
    enterprise: p.enterprise,
    image: p.thumb,
    variant: p.firstVariant,
    finish: p.firstFinish,
    qty: p.moq || 1,
    moq: p.moq,
    unit: p.unit,
  })
}

export function ProductCard({ p, priority = false, sizes }: { p: ProductLite; priority?: boolean; sizes?: string }) {
  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[20px] bg-sand-2">
        <Link href={`/product/${p.slug}`} aria-label={p.name} className="absolute inset-0">
          {p.image && (
            <Image
              src={p.image.url}
              alt={p.image.alt || p.name}
              fill
              priority={priority}
              sizes={sizes || '(min-width:1280px) 23vw, (min-width:768px) 31vw, 48vw'}
              className={`object-cover transition duration-700 ease-out group-hover:scale-[1.04] ${p.image2 ? 'group-hover:opacity-0' : ''}`}
            />
          )}
          {p.image2 && (
            <Image
              src={p.image2.url}
              alt=""
              fill
              sizes={sizes || '(min-width:1280px) 23vw, (min-width:768px) 31vw, 48vw'}
              className="object-cover opacity-0 transition duration-700 ease-out group-hover:scale-[1.04] group-hover:opacity-100"
            />
          )}
        </Link>
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="badge bg-white/92 backdrop-blur" style={{ color: p.enterprise.color }}>
            <span className="size-1.5 rounded-full" style={{ background: p.enterprise.color }} />
            {p.enterprise.name.replace('Munti ', '')}
          </span>
          {p.isNew && <span className="badge bg-gold text-white">New</span>}
        </div>
        <button
          onClick={() => addLite(p)}
          className="absolute right-3 bottom-3 flex h-11 items-center gap-1.5 rounded-full bg-white/95 px-3.5 text-sm font-semibold shadow-[var(--shadow-soft)] backdrop-blur transition hover:bg-maroon hover:text-sand sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:focus-visible:translate-y-0 sm:focus-visible:opacity-100"
          aria-label={`Add ${p.name} to quote list`}
        >
          <Plus className="size-4" />
          <span className="hidden sm:inline">Quote</span>
        </button>
      </div>
      <div className="mt-3.5 px-0.5">
        <p className="text-[12px] font-semibold tracking-wide text-ink-soft uppercase">{p.category.name}</p>
        <h3 className="mt-1 text-[15.5px] leading-snug font-bold sm:text-base">
          <Link href={`/product/${p.slug}`} className="hover:text-maroon">{p.name}</Link>
        </h3>
        <p className="mt-1.5 flex flex-wrap gap-x-2 text-[13px] text-ink-soft">
          {p.moq ? <span>MOQ {p.moq} {p.unit}</span> : <span>Flexible quantities</span>}
          {p.options > 1 && <span>· {p.options} options</span>}
        </p>
      </div>
    </article>
  )
}
