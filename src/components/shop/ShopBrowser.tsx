'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState, useTransition } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import type { CategoryLite, EnterpriseLite, ProductLite } from '@/lib/types'
import { ProductCard } from './ProductCard'

const USES = [
  { v: 'hotels', l: 'Hotels & resorts' },
  { v: 'gifts', l: 'Corporate gifts' },
  { v: 'retail', l: 'Retail & stockists' },
  { v: 'custom', l: 'Custom production' },
]
const SORTS = [
  { v: 'featured', l: 'Featured' },
  { v: 'az', l: 'Name A–Z' },
  { v: 'newest', l: 'Newest' },
]

type Props = {
  products: ProductLite[]
  enterprises: EnterpriseLite[]
  categories: CategoryLite[]
  lockedEnterprise?: string
}

const list = (v: string | null) => (v ? v.split(',').filter(Boolean) : [])

export function ShopBrowser({ products, enterprises, categories, lockedEnterprise }: Props) {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const [, start] = useTransition()
  const [sheet, setSheet] = useState(false)

  const qs = params.toString()
  const { ent, cats, mats, uses } = useMemo(() => {
    const sp = new URLSearchParams(qs)
    return {
      ent: lockedEnterprise ? [lockedEnterprise] : list(sp.get('enterprise')),
      cats: list(sp.get('category')),
      mats: list(sp.get('material')),
      uses: list(sp.get('use')),
    }
  }, [qs, lockedEnterprise])
  const moqOnly = params.get('moq') === '1'
  const sort = params.get('sort') || 'featured'
  const urlQ = params.get('q') || ''
  const [q, setQ] = useState(urlQ)
  const [prevUrlQ, setPrevUrlQ] = useState(urlQ)
  if (prevUrlQ !== urlQ) {
    setPrevUrlQ(urlQ)
    setQ(urlQ)
  }

  const update = (patch: Record<string, string | null>) => {
    const sp = new URLSearchParams(params.toString())
    for (const [k, v] of Object.entries(patch)) {
      if (v) sp.set(k, v)
      else sp.delete(k)
    }
    start(() => router.replace(`${pathname}${sp.toString() ? `?${sp}` : ''}`, { scroll: false }))
  }
  const toggle = (key: string, current: string[], v: string) =>
    update({ [key]: (current.includes(v) ? current.filter((x) => x !== v) : [...current, v]).join(',') || null })

  useEffect(() => {
    const t = setTimeout(() => {
      if (q !== urlQ) update({ q: q.trim() || null })
    }, 250)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q])

  const scope = useMemo(
    () => (lockedEnterprise ? products.filter((p) => p.enterprise.slug === lockedEnterprise) : products),
    [products, lockedEnterprise],
  )
  const visibleCats = categories.filter((c) => (ent.length ? ent.includes(c.enterprise) : true))
  const materials = useMemo(() => {
    const m = new Map<string, number>()
    for (const p of scope) {
      const key = materialKey(p.material)
      if (key) m.set(key, (m.get(key) || 0) + 1)
    }
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k]) => k)
  }, [scope])

  const results = useMemo(() => {
    const term = urlQ.toLowerCase().trim()
    let r = scope.filter(
      (p) =>
        (!ent.length || ent.includes(p.enterprise.slug)) &&
        (!cats.length || cats.includes(p.category.slug)) &&
        (!mats.length || mats.includes(materialKey(p.material))) &&
        (!uses.length || uses.some((u) => p.forBusiness.includes(u as ProductLite['forBusiness'][number]))) &&
        (!moqOnly || p.moq) &&
        (!term ||
          term.split(/\s+/).every((w) =>
            `${p.name} ${p.code} ${p.short} ${p.category.name} ${p.material} ${p.tags.join(' ')}`.toLowerCase().includes(w),
          )),
    )
    if (sort === 'az') r = [...r].sort((a, b) => a.name.localeCompare(b.name))
    else if (sort === 'newest') r = [...r].sort((a, b) => Number(b.isNew) - Number(a.isNew) || b.createdAt.localeCompare(a.createdAt))
    else r = [...r].sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order)
    return r
  }, [scope, ent, cats, mats, uses, moqOnly, urlQ, sort])

  const activeChips = [
    ...(!lockedEnterprise ? ent.map((v) => ({ k: 'enterprise', v, l: enterprises.find((e) => e.slug === v)?.name || v, cur: ent })) : []),
    ...cats.map((v) => ({ k: 'category', v, l: categories.find((c) => c.slug === v)?.name || v, cur: cats })),
    ...mats.map((v) => ({ k: 'material', v, l: v, cur: mats })),
    ...uses.map((v) => ({ k: 'use', v, l: USES.find((u) => u.v === v)?.l || v, cur: uses })),
  ]
  const clearAll = () =>
    update({ enterprise: null, category: null, material: null, use: null, moq: null, q: null })

  const Filters = (
    <div className="space-y-7">
      {!lockedEnterprise && (
        <Group title="Enterprise">
          {enterprises.map((e) => (
            <Check key={e.slug} checked={ent.includes(e.slug)} onChange={() => toggle('enterprise', ent, e.slug)}>
              <span className="size-2.5 rounded-full" style={{ background: e.color }} /> {e.name}
              <Count n={products.filter((p) => p.enterprise.slug === e.slug).length} />
            </Check>
          ))}
        </Group>
      )}
      <Group title="Category">
        {visibleCats.map((c) => (
          <Check key={c.slug} checked={cats.includes(c.slug)} onChange={() => toggle('category', cats, c.slug)}>
            {c.name}
            <Count n={scope.filter((p) => p.category.slug === c.slug).length} />
          </Check>
        ))}
      </Group>
      <Group title="Good for">
        {USES.map((u) => (
          <Check key={u.v} checked={uses.includes(u.v)} onChange={() => toggle('use', uses, u.v)}>
            {u.l}
          </Check>
        ))}
      </Group>
      <Group title="Material">
        {materials.map((m) => (
          <Check key={m} checked={mats.includes(m)} onChange={() => toggle('material', mats, m)}>
            {m}
          </Check>
        ))}
      </Group>
      <Group title="Minimum order">
        <Check checked={moqOnly} onChange={() => update({ moq: moqOnly ? null : '1' })}>
          Has a confirmed MOQ
        </Check>
      </Group>
    </div>
  )

  return (
    <div className="grid gap-10 lg:grid-cols-[250px_1fr]">
      <aside className="hidden lg:block">
        <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto pr-2 pb-8 no-scrollbar">{Filters}</div>
      </aside>

      <div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search products</span>
            <Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-soft" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, code or material" className="field rounded-full pl-11" />
          </label>
          <div className="flex gap-2">
            <button onClick={() => setSheet(true)} className="btn-light flex-1 lg:hidden">
              <SlidersHorizontal className="size-4" /> Filters{activeChips.length ? ` (${activeChips.length})` : ''}
            </button>
            <label className="relative">
              <span className="sr-only">Sort</span>
              <select value={sort} onChange={(e) => update({ sort: e.target.value === 'featured' ? null : e.target.value })} className="field h-12 cursor-pointer appearance-none rounded-full pr-10 font-semibold">
                {SORTS.map((s) => (
                  <option key={s.v} value={s.v}>Sort: {s.l}</option>
                ))}
              </select>
              <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xs">▾</span>
            </label>
          </div>
        </div>

        <div className="mt-4 flex min-h-9 flex-wrap items-center gap-2">
          <p className="mr-2 text-sm font-semibold text-ink-soft" aria-live="polite">
            {results.length} product{results.length === 1 ? '' : 's'}
          </p>
          {activeChips.map((c) => (
            <button key={c.k + c.v} onClick={() => toggle(c.k, c.cur, c.v)} className="chip bg-sand-2 hover:border-ink/30">
              {c.l} <X className="size-3.5" />
            </button>
          ))}
          {moqOnly && (
            <button onClick={() => update({ moq: null })} className="chip bg-sand-2">Has MOQ <X className="size-3.5" /></button>
          )}
          {(activeChips.length > 0 || moqOnly || urlQ) && (
            <button onClick={clearAll} className="ml-1 text-sm font-bold text-maroon underline-offset-4 hover:underline">Clear all</button>
          )}
        </div>

        {results.length ? (
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 md:grid-cols-3">
            {results.map((p, i) => (
              <ProductCard key={p.id} p={p} priority={i < 3} sizes="(min-width:1280px) 24vw, (min-width:768px) 30vw, 48vw" />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-[24px] border border-dashed border-sand-3 bg-white/50 px-6 py-16 text-center">
            <p className="text-xl font-extrabold">Nothing matches those filters</p>
            <p className="mx-auto mt-2 max-w-md text-ink-soft">
              Try removing a filter, or tell us what you’re looking for. Many pieces can be made to order.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button onClick={clearAll} className="btn-primary">Clear filters</button>
              <a href="/contact" className="btn-light">Ask the team</a>
            </div>
          </div>
        )}
      </div>

      {/* Mobile bottom sheet */}
      <div className={`fixed inset-0 z-[56] lg:hidden ${sheet ? '' : 'pointer-events-none'}`} aria-hidden={!sheet}>
        <div className={`absolute inset-0 bg-ink/40 transition-opacity ${sheet ? 'opacity-100' : 'opacity-0'}`} onClick={() => setSheet(false)} />
        <div
          role="dialog"
          aria-label="Filters"
          className={`absolute inset-x-0 bottom-0 flex max-h-[86dvh] flex-col rounded-t-[28px] bg-sand shadow-2xl transition-transform duration-300 ${sheet ? 'translate-y-0' : 'translate-y-full'}`}
        >
          <div className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-sand-3" />
          <div className="flex items-center justify-between px-5 pt-3 pb-2">
            <h2 className="text-lg font-extrabold">Filters</h2>
            <button onClick={() => setSheet(false)} className="grid size-11 place-items-center rounded-full hover:bg-sand-2" aria-label="Close filters">
              <X className="size-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 pb-6">{Filters}</div>
          <div className="flex gap-3 border-t border-sand-3 p-4">
            <button onClick={clearAll} className="btn-light flex-1">Clear</button>
            <button onClick={() => setSheet(false)} className="btn-primary flex-[2]">Show {results.length} products</button>
          </div>
        </div>
      </div>
    </div>
  )
}

function materialKey(m: string) {
  const s = m.toLowerCase()
  if (s.includes('organic')) return 'Organic cotton'
  if (s.includes('endek')) return 'Endek'
  if (s.includes('cotton')) return 'Cotton'
  if (s.includes('lontar')) return 'Lontar'
  if (s.includes('cashew')) return 'Cashew'
  if (s.includes('rosella')) return 'Rosella'
  if (s.includes('salt')) return 'Sea salt'
  if (s.includes('moringa')) return 'Moringa'
  if (s.includes('mango')) return 'Mango'
  return ''
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2.5 text-xs font-bold tracking-[0.14em] text-ink-soft uppercase">{title}</legend>
      <div className="space-y-0.5">{children}</div>
    </fieldset>
  )
}

function Check({ checked, onChange, children }: { checked: boolean; onChange: () => void; children: React.ReactNode }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-2 text-[15px] hover:bg-sand-2/70">
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span className="grid size-5 shrink-0 place-items-center rounded-md border-[1.5px] border-ink/25 bg-white transition peer-checked:border-maroon peer-checked:bg-maroon peer-focus-visible:ring-4 peer-focus-visible:ring-gold/30">
        <svg viewBox="0 0 12 12" className={`size-3 text-white ${checked ? '' : 'opacity-0'}`}>
          <path d="M2 6.5l2.5 2.5L10 3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </span>
      <span className="flex flex-1 items-center gap-2">{children}</span>
    </label>
  )
}

const Count = ({ n }: { n: number }) => <span className="ml-auto text-xs font-semibold text-ink-soft">{n}</span>
