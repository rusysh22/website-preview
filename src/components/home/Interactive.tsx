'use client'

import { useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export function Carousel({ children, label }: { children: React.ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const scroll = (dir: number) => {
    const el = ref.current
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' })
  }
  return (
    <div className="relative">
      <div className="absolute -top-16 right-0 hidden gap-2 md:flex">
        <button onClick={() => scroll(-1)} className="grid size-11 place-items-center rounded-full border border-sand-3 bg-white hover:border-ink/30" aria-label={`Previous ${label}`}>
          <ChevronLeft className="size-5" />
        </button>
        <button onClick={() => scroll(1)} className="grid size-11 place-items-center rounded-full border border-sand-3 bg-white hover:border-ink/30" aria-label={`Next ${label}`}>
          <ChevronRight className="size-5" />
        </button>
      </div>
      <div ref={ref} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 sm:-mx-6 sm:gap-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:scroll-px-0 lg:px-0" aria-label={label}>
        {children}
      </div>
    </div>
  )
}
