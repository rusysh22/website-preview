'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Search, X } from 'lucide-react'
import type { EnterpriseLite, ProductLite } from '@/lib/types'

type Props = {
  open: boolean
  onClose: () => void
  products: ProductLite[]
  enterprises: EnterpriseLite[]
}

// The panel only mounts while open, so its query state starts fresh every time.
export function SearchDialog(props: Props) {
  return props.open ? <SearchPanel {...props} /> : null
}

function SearchPanel({ onClose, products, enterprises }: Props) {
  const [q, setQ] = useState('')
  const [idx, setIdx] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const router = useRouter()

  useEffect(() => {
    input.current?.focus()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return products.filter((p) => p.featured).slice(0, 6)
    const words = term.split(/\s+/)
    return products
      .map((p) => {
        const hay = `${p.name} ${p.code} ${p.category.name} ${p.enterprise.name} ${p.material} ${p.tags.join(' ')}`.toLowerCase()
        const ok = words.every((w) => hay.includes(w))
        const score = (p.name.toLowerCase().startsWith(term) ? 3 : 0) + (p.code.toLowerCase() === term ? 5 : 0)
        return ok ? { p, score } : null
      })
      .filter(Boolean)
      .sort((a, b) => b!.score - a!.score)
      .slice(0, 8)
      .map((r) => r!.p)
  }, [q, products])

  const go = (href: string) => {
    onClose()
    router.push(href)
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center p-3 pt-[8vh] sm:p-6 sm:pt-[12vh]" role="dialog" aria-modal="true" aria-label="Search">
      <div className="absolute inset-0 animate-[fade-up_.2s_ease] bg-ink/45 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl animate-[fade-up_.25s_ease] overflow-hidden rounded-[24px] bg-sand shadow-2xl">
        <div className="flex items-center gap-3 border-b border-sand-3 px-5">
          <Search className="size-5 text-ink-soft" />
          <input
            ref={input}
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setIdx(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => Math.min(i + 1, results.length - 1)) }
              if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)) }
              if (e.key === 'Enter') {
                if (results[idx]) go(`/product/${results[idx].slug}`)
                else if (q.trim()) go(`/shop?q=${encodeURIComponent(q.trim())}`)
              }
              if (e.key === 'Escape') onClose()
            }}
            placeholder="Search hammocks, shawls, cashews, codes…"
            className="h-16 flex-1 bg-transparent text-[17px] outline-none placeholder:text-ink-soft/70"
            aria-label="Search products"
          />
          <button onClick={onClose} className="grid size-10 place-items-center rounded-full hover:bg-sand-2" aria-label="Close search">
            <X className="size-5" />
          </button>
        </div>

        {!q && (
          <div className="flex flex-wrap gap-2 px-5 pt-4">
            {enterprises.map((e) => (
              <button key={e.slug} onClick={() => go(`/shop/${e.slug}`)} className="chip hover:border-ink/30">
                <span className="size-2 rounded-full" style={{ background: e.color }} /> {e.name}
              </button>
            ))}
          </div>
        )}

        <p className="px-5 pt-4 pb-2 text-xs font-bold tracking-wider text-ink-soft uppercase">
          {q ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'Popular'}
        </p>
        <ul className="max-h-[52vh] overflow-y-auto px-2 pb-2">
          {results.map((p, i) => (
            <li key={p.id}>
              <Link
                href={`/product/${p.slug}`}
                onClick={onClose}
                onMouseEnter={() => setIdx(i)}
                className={`flex items-center gap-4 rounded-2xl p-2.5 ${i === idx ? 'bg-white shadow-[var(--shadow-soft)]' : ''}`}
              >
                <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-sand-2">
                  {p.thumb && <Image src={p.thumb} alt="" fill sizes="56px" className="object-cover" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{p.name}</span>
                  <span className="text-sm text-ink-soft">
                    <span style={{ color: p.enterprise.color }} className="font-semibold">{p.enterprise.name}</span> · {p.code}
                  </span>
                </span>
                <ArrowRight className="size-4 text-ink-soft" />
              </Link>
            </li>
          ))}
          {q && !results.length && <li className="px-4 py-8 text-center text-ink-soft">No products match “{q}”. Try another word.</li>}
        </ul>
        {q && (
          <button onClick={() => go(`/shop?q=${encodeURIComponent(q.trim())}`)} className="flex w-full items-center justify-center gap-2 border-t border-sand-3 py-4 text-sm font-bold text-maroon hover:bg-sand-2">
            See all results in the shop <ArrowRight className="size-4" />
          </button>
        )}
      </div>
    </div>
  )
}
