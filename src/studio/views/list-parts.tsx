'use client'

import { useEffect, useMemo, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Images, Search, X } from 'lucide-react'
import { mediaUrl, type Doc, type Where } from '../api'
import { useStudio } from '../context'
import { docTitle, formatDate, optionLabel, optionTone } from '../display'
import { loadOptions } from '../form/fields'
import { findField } from '../form/model'
import type { SEntity, SField } from '../types'
import { Badge, Button, cx } from '../ui/core'
import { Combobox } from '../ui/combobox'

/** The standard page size for every Studio list (UI standard §Lists). */
export const PAGE_SIZE = 50
const RESERVED = new Set(['q', 'page', 'view', 'open'])

/** List state lives in the URL so it survives reloads and can be shared. */
export function useListParams() {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const set = (changes: Record<string, string | null>, resetPage = true) => {
    const next = new URLSearchParams(params.toString())
    for (const [k, v] of Object.entries(changes)) {
      if (v === null || v === '') next.delete(k)
      else next.set(k, v)
    }
    if (resetPage && !('page' in changes)) next.delete('page')
    const qs = next.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }
  return { params, set }
}

/** Builds the Payload `where` from URL params: search across searchable fields AND each filter. */
export function listWhere(entity: SEntity, params: URLSearchParams, extra?: Where): Where | undefined {
  const and: Where[] = []
  const q = params.get('q')?.trim()
  if (q) {
    const fields = entity.searchable.length ? entity.searchable : [entity.useAsTitle ?? 'id']
    and.push({ or: fields.map((f) => ({ [f]: { like: q } })) })
  }
  for (const name of entity.studio.filters ?? []) {
    const value = params.get(name)
    if (value === null || RESERVED.has(name)) continue
    const field = findField(entity.fields, name)
    if (!field) continue
    if (field.kind === 'checkbox') and.push({ [name]: { equals: value === 'true' } })
    else and.push({ [name]: { equals: value } })
  }
  if (extra) and.push(extra)
  return and.length ? { and } : undefined
}

export function SearchBox({ placeholder }: { placeholder: string }) {
  const { params, set } = useListParams()
  const urlValue = params.get('q') ?? ''
  const [value, setValue] = useState(urlValue)
  const [lastUrl, setLastUrl] = useState(urlValue)
  // Follow external URL changes (back button, clear filters) without an effect.
  if (urlValue !== lastUrl) {
    setLastUrl(urlValue)
    setValue(urlValue)
  }
  useEffect(() => {
    if (value === urlValue) return
    const timer = window.setTimeout(() => set({ q: value || null }), 300)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])
  return (
    <div className="relative min-w-0 flex-1 sm:max-w-sm">
      <Search aria-hidden="true" className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle-foreground" />
      <input type="search" value={value} onChange={(e) => setValue(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="field-control pl-9" />
    </div>
  )
}

function FilterControl({ field }: { field: SField }) {
  const { t, L, locale, entity } = useStudio()
  const { params, set } = useListParams()
  const [docs, setDocs] = useState<Doc[] | null>(null)
  const target = field.relationTo ? entity(field.relationTo) : undefined

  useEffect(() => {
    if (field.kind !== 'relationship' || !field.relationTo) return
    let live = true
    loadOptions(field.relationTo, field.where, target?.defaultSort).then(
      (d) => live && setDocs(d),
      () => live && setDocs([]),
    )
    return () => {
      live = false
    }
  }, [field, target?.defaultSort])

  const options = useMemo(() => {
    if (field.kind === 'checkbox')
      return [
        { value: 'true', label: t('yes') },
        { value: 'false', label: t('no') },
      ]
    if (field.kind === 'relationship') return (docs ?? []).map((d) => ({ value: String(d.id), label: docTitle(target, d) }))
    return (field.options ?? []).map((o) => ({ value: o.value, label: optionLabel(field, o.value, locale) }))
  }, [field, docs, target, t, locale])

  const name = field.name!
  return (
    <label className="block min-w-40 flex-1 space-y-1 sm:max-w-56 sm:flex-none">
      <span className="text-xs font-medium text-muted-foreground">{L(field.label)}</span>
      <Combobox
        options={[{ value: '', label: t('allValues') }, ...options]}
        value={params.get(name) ?? ''}
        onChange={(v) => set({ [name]: (v as string) || null })}
        loading={field.kind === 'relationship' && docs === null}
        placeholder={t('allValues')}
        searchPlaceholder={t('searchOptions')}
        emptyText={t('noOptions')}
      />
    </label>
  )
}

export function FilterBar({ entity, exclude = [] }: { entity: SEntity; exclude?: string[] }) {
  const { t } = useStudio()
  const { params, set } = useListParams()
  const fields = (entity.studio.filters ?? []).filter((n) => !exclude.includes(n)).map((n) => findField(entity.fields, n)).filter((f): f is SField => Boolean(f?.name))
  if (!fields.length) return null
  const active = fields.some((f) => params.has(f.name!)) || params.has('q')
  return (
    <div className="flex flex-wrap items-end gap-3">
      {fields.map((f) => (
        <FilterControl key={f.name} field={f} />
      ))}
      {active && (
        <Button variant="ghost" size="sm" onClick={() => set(Object.fromEntries([['q', null], ...fields.map((f) => [f.name!, null])]))}>
          <X />
          {t('clearFilters')}
        </Button>
      )}
    </div>
  )
}

export function Pagination({ page, pages, total }: { page: number; pages: number; total: number }) {
  const { t } = useStudio()
  const { set } = useListParams()
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
      <span className="text-muted-foreground">{t('results', { count: total })}</span>
      {pages > 1 && (
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => set({ page: page > 2 ? String(page - 1) : null }, false)}>
            {t('previous')}
          </Button>
          <span className="text-muted-foreground">{t('pageOf', { page, pages })}</span>
          <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => set({ page: String(page + 1) }, false)}>
            {t('next')}
          </Button>
        </div>
      )}
    </div>
  )
}

/** First photo of an upload field value (single or many, populated). */
export function thumbOf(doc: Doc, field?: string) {
  if (!field) return null
  const v = doc[field]
  return mediaUrl(Array.isArray(v) ? v[0] : v, 'card')
}

export function Thumb({ src, alt, className }: { src: string | null; alt: string; className?: string }) {
  return (
    <div className={cx('overflow-hidden bg-muted', className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading="lazy" className="size-full object-cover" />
      ) : (
        <div className="flex size-full items-center justify-center text-subtle-foreground">
          <Images aria-hidden="true" className="size-5" />
        </div>
      )}
    </div>
  )
}

const SYSTEM_DATES = new Set(['createdAt', 'updatedAt'])

/** Formats one value for a table cell according to its field kind. */
export function Cell({ entity, doc, path }: { entity: SEntity; doc: Doc; path: string }) {
  const { t, locale, entity: entityOf } = useStudio()
  const value = path.split('.').reduce<unknown>((cur, k) => (cur && typeof cur === 'object' ? (cur as Record<string, unknown>)[k] : undefined), doc)
  if (SYSTEM_DATES.has(path)) return <span className="text-muted-foreground">{formatDate(value, locale)}</span>
  const field = findField(entity.fields, path)
  const empty = <span className="text-subtle-foreground">{t('emDash')}</span>
  if (value === null || value === undefined || value === '' || (Array.isArray(value) && !value.length)) return field?.kind === 'checkbox' ? <span>{t('no')}</span> : empty
  switch (field?.kind) {
    case 'select': {
      const values = Array.isArray(value) ? value : [value]
      return (
        <span className="flex flex-wrap gap-1">
          {values.map((v) =>
            field.tones ? (
              <Badge key={String(v)} tone={optionTone(field, v)} dot>
                {optionLabel(field, v, locale)}
              </Badge>
            ) : (
              <span key={String(v)}>{optionLabel(field, v, locale)}</span>
            ),
          )}
        </span>
      )
    }
    case 'checkbox':
      return <Badge tone={value ? 'green' : 'gray'}>{value ? t('yes') : t('no')}</Badge>
    case 'relationship': {
      const target = entityOf(field.relationTo ?? '')
      const values = Array.isArray(value) ? value : [value]
      return <span>{values.map((v) => (v && typeof v === 'object' ? docTitle(target, v as Doc) : `#${String(v)}`)).join(', ')}</span>
    }
    case 'upload':
      return <Thumb src={mediaUrl(Array.isArray(value) ? value[0] : value, 'thumb')} alt="" className="size-10 rounded-md" />
    case 'date':
      return <span>{formatDate(value, locale)}</span>
    default:
      return <span className="line-clamp-2">{Array.isArray(value) ? value.join(', ') : String(value)}</span>
  }
}
