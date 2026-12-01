import Link from 'next/link'
import { ArrowRight, ChevronRight } from 'lucide-react'

export function SectionHead({
  title,
  text,
  link,
  align = 'left',
  dark = false,
}: {
  title: string
  text?: string | null
  link?: { href: string; label: string }
  align?: 'left' | 'center'
  dark?: boolean
}) {
  return (
    <div className={`flex flex-col gap-5 ${align === 'center' ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'}`}>
      <div className={align === 'center' ? 'max-w-2xl' : 'max-w-2xl'}>
        <h2 className="h-section">{title}</h2>
        {text && <p className={`mt-4 text-[17px] leading-relaxed ${dark ? 'text-sand/75' : 'text-ink-soft'}`}>{text}</p>}
      </div>
      {link && (
        <Link href={link.href} className={`group inline-flex shrink-0 items-center gap-1.5 font-bold ${dark ? 'text-sand' : 'text-maroon'}`}>
          {link.label} <ArrowRight className="size-4 transition group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  )
}

export function Breadcrumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-3.5 opacity-60" />}
            {it.href ? (
              <Link href={it.href} className="hover:text-ink hover:underline">{it.label}</Link>
            ) : (
              <span aria-current="page" className="font-medium text-ink">{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
