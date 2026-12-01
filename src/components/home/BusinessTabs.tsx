'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Check, ClipboardList } from 'lucide-react'
import { ProductCard, addLite } from '@/components/shop/ProductCard'
import { useQuote } from '@/lib/quote-store'
import type { Img, ProductLite } from '@/lib/types'

export type Solution = {
  key: string
  title: string
  description: string
  image: Img | null
  bullets: string[]
  starter: ProductLite[]
  related: ProductLite[]
}

export function BusinessTabs({ solutions }: { solutions: Solution[] }) {
  const [tab, setTab] = useState(0)
  const [added, setAdded] = useState<string | null>(null)
  const s = solutions[tab]

  const addStarter = () => {
    s.starter.forEach((p) => addLite(p))
    // keep drawer open once at the end
    useQuote.getState().openDrawer(true)
    setAdded(s.key)
    setTimeout(() => setAdded(null), 2500)
  }

  return (
    <div>
      <div role="tablist" aria-label="Business solutions" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {solutions.map((x, i) => (
          <button
            key={x.key}
            role="tab"
            aria-selected={i === tab}
            aria-controls={`panel-${x.key}`}
            onClick={() => setTab(i)}
            className={`min-h-12 shrink-0 rounded-full px-5 text-[15px] font-semibold transition ${
              i === tab ? 'bg-maroon text-sand' : 'bg-white ring-1 ring-sand-3 hover:ring-ink/30'
            }`}
          >
            {x.title}
          </button>
        ))}
      </div>

      <div id={`panel-${s.key}`} role="tabpanel" key={s.key} className="mt-8 animate-fade-up">
        <div className="grid gap-8 overflow-hidden rounded-[30px] bg-white shadow-[var(--shadow-soft)] lg:grid-cols-2">
          <div className="relative min-h-72 lg:min-h-full">
            {s.image && <Image src={s.image.url} alt={s.image.alt} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />}
          </div>
          <div className="p-7 sm:p-10">
            <h3 className="text-3xl font-extrabold">{s.title}</h3>
            <p className="mt-3 text-lg leading-relaxed text-ink-soft">{s.description}</p>
            <ul className="mt-6 space-y-3">
              {s.bullets.map((b) => (
                <li key={b} className="flex items-start gap-3 font-medium">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-boga/12 text-boga"><Check className="size-3.5" /></span>
                  {b}
                </li>
              ))}
            </ul>
            {s.starter.length > 0 && (
              <div className="mt-8 rounded-2xl bg-sand p-5">
                <p className="text-sm font-bold">Starter set · {s.starter.length} products</p>
                <p className="mt-1 text-sm text-ink-soft">{s.starter.map((p) => p.name).join(' · ')}</p>
                <button onClick={addStarter} className="btn-primary mt-4 w-full sm:w-auto">
                  {added === s.key ? <Check className="size-4" /> : <ClipboardList className="size-4" />}
                  {added === s.key ? 'Added to quote list' : 'Add starter set to quote list'}
                </button>
              </div>
            )}
          </div>
        </div>

        {s.related.length > 0 && (
          <div className="mt-12">
            <h4 className="text-xl font-extrabold">Popular for {s.title.toLowerCase()}</h4>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">
              {s.related.slice(0, 8).map((p) => (
                <ProductCard key={p.id} p={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
