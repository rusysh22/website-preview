'use client'
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export type QuoteItem = {
  key: string
  productId: number
  slug: string
  name: string
  code: string
  enterprise: { slug: string; name: string; color: string }
  image: string | null
  variant: string | null
  finish: string | null
  qty: number
  moq: number | null
  unit: string
}

type QuoteState = {
  items: QuoteItem[]
  drawerOpen: boolean
  lastAddedKey: string | null
  add: (item: Omit<QuoteItem, 'key'>, opts?: { silent?: boolean }) => void
  setQty: (key: string, qty: number) => void
  remove: (key: string) => void
  clear: () => void
  openDrawer: (open: boolean) => void
}

const keyOf = (i: Pick<QuoteItem, 'productId' | 'variant' | 'finish'>) =>
  `${i.productId}|${i.variant || ''}|${i.finish || ''}`

export const useQuote = create<QuoteState>()(
  persist(
    (set, get) => ({
      items: [],
      drawerOpen: false,
      lastAddedKey: null,
      add: (item, opts) =>
        set((s) => {
          const key = keyOf(item)
          const exists = s.items.find((i) => i.key === key)
          const items = exists
            ? s.items.map((i) => (i.key === key ? { ...i, qty: i.qty + item.qty } : i))
            : [...s.items, { ...item, key }]
          return { items, lastAddedKey: key, drawerOpen: opts?.silent ? s.drawerOpen : true }
        }),
      setQty: (key, qty) =>
        set((s) => ({ items: s.items.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(99999, qty)) } : i)) })),
      remove: (key) => set((s) => ({ items: s.items.filter((i) => i.key !== key) })),
      clear: () => set({ items: [] }),
      // Guard: every set() writes to localStorage, so a no-op set before rehydration would wipe the saved list.
      openDrawer: (open) => {
        if (get().drawerOpen !== open) set({ drawerOpen: open })
      },
    }),
    {
      name: 'mg-quote-list',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ items: s.items }),
      skipHydration: true,
    },
  ),
)

export const groupByEnterprise = (items: QuoteItem[]) => {
  const map = new Map<string, { enterprise: QuoteItem['enterprise']; items: QuoteItem[] }>()
  for (const i of items) {
    const g = map.get(i.enterprise.slug) || { enterprise: i.enterprise, items: [] }
    g.items.push(i)
    map.set(i.enterprise.slug, g)
  }
  return [...map.values()]
}

export const totalUnits = (items: QuoteItem[]) => items.reduce((n, i) => n + i.qty, 0)
