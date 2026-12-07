'use client'

import { useEffect, useMemo, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { ArrowDown, ArrowDownUp, ArrowUp, Check, ChevronDown, Filter, Images, Search, X } from 'lucide-react'
import { mediaUrl, type Doc, type Where } from '../api'
import { useStudio } from '../context'
import { docTitle, formatDate, optionLabel, optionTone } from '../display'
import { loadOptions } from '../form/fields'
import { findField } from '../form/model'
import type { SEntity, SField } from '../types'
import { Badge, Button, cx } from '../ui/core'
import { Popover } from '../ui/overlay'

/** The standard page size for every Studio list (UI standard §Lists). */
export const PAGE_SIZE = 50
const SYSTEM_DATES = new Set(['createdAt', 'updatedAt'])
const FILTER_KINDS = new Set(['text', 'email', 'textarea', 'number', 'select', 'relationship', 'checkbox'])
const SORT_KINDS = new Set(['text', 'email', 'number', 'select', 'date', 'checkbox'])
const TEXT_KINDS = new Set(['text', 'email', 'textarea'])

/* ───────────── URL state ───────────── */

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

/** Table columns: configured, or title + status + last update. */
export function listColumns(entity: SEntity): string[] {
  const title = entity.studio.titleField ?? entity.useAsTitle
  return entity.studio.columns ?? [title, entity.studio.statusField, 'updatedAt'].filter((c): c is string => Boolean(c))
}

/** Fields that can be filtered: configured filters first, then filterable table columns. */
export function filterableFields(entity: SEntity): SField[] {
  const seen = new Set<string>()
  const out: SField[] = []
  for (const path of [...(entity.studio.filters ?? []), ...listColumns(entity)]) {
    const f = findField(entity.fields, path)
    if (f?.name && FILTER_KINDS.has(f.kind) && !seen.has(f.name)) {
      seen.add(f.name)
      out.push(f)
    }
  }
  return out
}

export const isSortable = (entity: SEntity, path: string) => SYSTEM_DATES.has(path) || SORT_KINDS.has(findField(entity.fields, path)?.kind ?? '')

export function listSort(entity: SEntity, params: URLSearchParams) {
  return params.get('sort') || entity.defaultSort || '-updatedAt'
}

/** Builds the Payload `where` from URL params: search across searchable fields AND each column filter. */
export function listWhere(entity: SEntity, params: URLSearchParams, extra?: Where): Where | undefined {
  const and: Where[] = []
  const q = params.get('q')?.trim()
  if (q) {
    const fields = entity.searchable.length ? entity.searchable : [entity.useAsTitle ?? 'id']
    and.push({ or: fields.map((f) => ({ [f]: { like: q } })) })
  }
  for (const field of filterableFields(entity)) {
    const value = params.get(field.name!)
    if (value === null || value === '') continue
    if (field.kind === 'checkbox') and.push({ [field.name!]: { equals: value === 'true' } })
    else if (TEXT_KINDS.has(field.kind) && !field.hasMany) and.push({ [field.name!]: { like: value } })
    else if (field.kind === 'number') and.push({ [field.name!]: { equals: Number(value) } })
    else and.push({ [field.name!]: { equals: value } })
  }
  if (extra) and.push(extra)
  return and.length ? { and } : undefined
}

/* ───────────── Options for a filter ───────────── */

type Opt = { value: string; label: string }

/** Choices for a select / relationship / checkbox filter (null while loading; [] = free text). */
function useFilterOptions(field: SField): Opt[] | null {
  const { t, locale, entity } = useStudio()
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
  return useMemo(() => {
    if (field.kind === 'checkbox')
      return [
        { value: 'true', label: t('yes') },
        { value: 'false', label: t('no') },
      ]
    if (field.kind === 'select') return (field.options ?? []).map((o) => ({ value: o.value, label: optionLabel(field, o.value, locale) }))
    if (field.kind === 'relationship') return docs ? docs.map((d) => ({ value: String(d.id), label: docTitle(target, d) })) : null
    return []
  }, [field, docs, target, t, locale])
}

/** Value editor used by both the filter panel and column menus. */
function FilterValue({ field, value, onChange }: { field: SField; value: string | null; onChange: (v: string | null) => void }) {
  const { t } = useStudio()
  const options = useFilterOptions(field)
  const [draft, setDraft] = useState(value ?? '')
  const [query, setQuery] = useState('')
  const free = options !== null && options.length === 0 && field.kind !== 'relationship'

  if (free)
    return (
      <form
        className="flex gap-1.5"
        onSubmit={(e) => {
          e.preventDefault()
          onChange(draft.trim() || null)
        }}
      >
        <input
          autoFocus
          type={field.kind === 'number' ? 'number' : 'text'}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t('contains')}
          aria-label={t('contains')}
          className="h-8 min-w-0 flex-1 rounded-md border border-border-strong bg-surface px-2.5 text-sm outline-none focus:border-primary"
        />
        <Button type="submit" size="sm">
          {t('apply')}
        </Button>
      </form>
    )
  if (!options) return <p className="px-2 py-1.5 text-sm text-muted-foreground">…</p>
  const shown = query ? options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase())) : options
  return (
    <div className="space-y-1">
      {options.length > 8 && (
        <div className="relative">
          <Search aria-hidden="true" className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-subtle-foreground" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchOptions')}
            aria-label={t('searchOptions')}
            className="h-8 w-full rounded-md border bg-surface-2 pr-2 pl-8 text-sm outline-none focus:border-primary"
          />
        </div>
      )}
      <ul role="radiogroup" className="scroll-thin max-h-56 overflow-y-auto">
        {[{ value: '', label: t('allValues') }, ...shown].map((o) => {
          const on = (value ?? '') === o.value
          return (
            <li key={o.value || '_all'}>
              <button
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => onChange(o.value || null)}
                className={cx('flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted', on && 'font-semibold')}
              >
                <span className="flex size-4 items-center justify-center">{on && <Check aria-hidden="true" className="size-3.5 text-primary" />}</span>
                {field.kind === 'select' && field.tones && o.value ? (
                  <Badge tone={optionTone(field, o.value)} dot>
                    {o.label}
                  </Badge>
                ) : (
                  <span className="truncate">{o.label}</span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/* ───────────── Toolbar: search, filter button, active chips ───────────── */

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
      <input type="search" value={value} onChange={(e) => setValue(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="field-control h-9 pl-9" />
    </div>
  )
}

/** Compact filter button: opens a panel with one collapsible section per filter field. */
export function FilterButton({ entity, exclude = [] }: { entity: SEntity; exclude?: string[] }) {
  const { t, L } = useStudio()
  const { params, set } = useListParams()
  const fields = filterableFields(entity).filter((f) => !exclude.includes(f.name!))
  if (!fields.length) return null
  const active = fields.filter((f) => params.get(f.name!)).length
  return (
    <Popover
      label={t('filter')}
      role="dialog"
      align="start"
      width={300}
      trigger={({ toggle, ...aria }) => (
        <button
          type="button"
          onClick={toggle}
          {...aria}
          title={t('filter')}
          aria-label={t('filter')}
          className={cx(
            'relative inline-flex size-9 shrink-0 items-center justify-center rounded-md border transition-colors',
            active ? 'border-primary bg-primary-soft text-primary' : 'border-border-strong bg-surface text-muted-foreground hover:text-foreground',
          )}
        >
          <Filter aria-hidden="true" className="size-4" />
          {active > 0 && (
            <span className="absolute -top-1.5 -right-1.5 flex size-4.5 items-center justify-center rounded-full bg-primary text-[0.625rem] font-bold text-primary-foreground">
              {active}
            </span>
          )}
        </button>
      )}
    >
      {() => (
        <div className="space-y-0.5">
          {fields.map((f) => (
            <details key={f.name} className="group rounded-md" open={Boolean(params.get(f.name!))}>
              <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md px-2 py-2 text-sm font-medium hover:bg-muted [&::-webkit-details-marker]:hidden">
                <span className="flex-1">{L(f.label)}</span>
                {params.get(f.name!) && <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />}
                <ChevronDown aria-hidden="true" className="size-4 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <div className="px-1 pb-2">
                <FilterValue field={f} value={params.get(f.name!)} onChange={(v) => set({ [f.name!]: v })} />
              </div>
            </details>
          ))}
          {active > 0 && (
            <div className="border-t px-1 pt-1.5">
              <Button variant="ghost" size="sm" className="w-full" onClick={() => set(Object.fromEntries(fields.map((f) => [f.name!, null])))}>
                <X />
                {t('clearFilters')}
              </Button>
            </div>
          )}
        </div>
      )}
    </Popover>
  )
}

function FilterChip({ field, value, onClear }: { field: SField; value: string; onClear: () => void }) {
  const { t, L } = useStudio()
  const options = useFilterOptions(field)
  const label = options?.find((o) => o.value === value)?.label ?? value
  return (
    <span className="inline-flex h-7 max-w-64 items-center gap-1 rounded-full border border-primary/30 bg-primary-soft pr-1 pl-2.5 text-xs text-primary">
      <span className="truncate">
        <span className="font-medium opacity-80">{L(field.label)}:</span> <span className="font-semibold">{label}</span>
      </span>
      <button type="button" onClick={onClear} aria-label={t('clearFilter')} title={t('clearFilter')} className="rounded-full p-0.5 hover:bg-primary/15">
        <X aria-hidden="true" className="size-3" />
      </button>
    </span>
  )
}

/** Active filters as removable chips (only rendered when something is filtered). */
export function ActiveFilters({ entity, exclude = [] }: { entity: SEntity; exclude?: string[] }) {
  const { params, set } = useListParams()
  const active = filterableFields(entity).filter((f) => !exclude.includes(f.name!) && params.get(f.name!))
  if (!active.length) return null
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {active.map((f) => (
        <FilterChip key={f.name} field={f} value={params.get(f.name!)!} onClear={() => set({ [f.name!]: null })} />
      ))}
    </div>
  )
}

/* ───────────── Column header menu (sort + filter, D365 style) ───────────── */

export function ColumnHeader({ entity, path, label }: { entity: SEntity; path: string; label: string }) {
  const { t } = useStudio()
  const { params, set } = useListParams()
  const field = findField(entity.fields, path)
  const sortable = isSortable(entity, path)
  const filterable = Boolean(field?.name && FILTER_KINDS.has(field.kind))
  const sort = params.get('sort')
  const dir = sort === path ? 'asc' : sort === `-${path}` ? 'desc' : null
  const filtered = Boolean(field?.name && params.get(field.name))
  if (!sortable && !filterable) return <span>{label}</span>
  const isDate = SYSTEM_DATES.has(path) || field?.kind === 'date'

  return (
    <Popover
      label={t('columnMenu', { field: label })}
      role="dialog"
      align="start"
      width={260}
      trigger={({ toggle, ...aria }) => (
        <button
          type="button"
          onClick={toggle}
          {...aria}
          aria-label={t('columnMenu', { field: label })}
          className={cx(
            'group/col -mx-2 inline-flex items-center gap-1.5 rounded-md px-2 py-1 whitespace-nowrap transition-colors hover:bg-muted hover:text-foreground',
            (dir || filtered) && 'text-primary',
          )}
        >
          {label}
          {dir === 'asc' ? (
            <ArrowUp aria-hidden="true" className="size-3.5" />
          ) : dir === 'desc' ? (
            <ArrowDown aria-hidden="true" className="size-3.5" />
          ) : (
            <ArrowDownUp aria-hidden="true" className="size-3.5 opacity-0 transition-opacity group-hover/col:opacity-60 group-focus-visible/col:opacity-60" />
          )}
          {filtered && <Filter aria-hidden="true" className="size-3 fill-current" />}
        </button>
      )}
    >
      {(close) => (
        <div className="space-y-1 text-sm font-normal text-foreground normal-case">
          {sortable && (
            <div>
              {(
                [
                  ['asc', path, ArrowUp, isDate ? t('sortOldest') : t('sortAsc')],
                  ['desc', `-${path}`, ArrowDown, isDate ? t('sortNewest') : t('sortDesc')],
                ] as const
              ).map(([d, value, I, text]) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    set({ sort: value }, false)
                    close()
                  }}
                  className={cx('flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left hover:bg-muted', dir === d && 'font-semibold text-primary')}
                >
                  <I aria-hidden="true" className="size-4" />
                  <span className="flex-1">{text}</span>
                  {dir === d && <Check aria-hidden="true" className="size-3.5" />}
                </button>
              ))}
              {dir && (
                <button
                  type="button"
                  onClick={() => {
                    set({ sort: null }, false)
                    close()
                  }}
                  className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-muted-foreground hover:bg-muted"
                >
                  <X aria-hidden="true" className="size-4" />
                  {t('clearSort')}
                </button>
              )}
            </div>
          )}
          {sortable && filterable && <div role="separator" className="my-1 h-px bg-border" />}
          {filterable && field?.name && (
            <div className="space-y-1">
              <p className="flex items-center gap-1.5 px-2 pt-0.5 text-xs font-semibold text-muted-foreground">
                <Filter aria-hidden="true" className="size-3" />
                {t('filter')}
              </p>
              <FilterValue
                field={field}
                value={params.get(field.name)}
                onChange={(v) => {
                  set({ [field.name!]: v })
                  close()
                }}
              />
            </div>
          )}
        </div>
      )}
    </Popover>
  )
}

/* ───────────── Misc ───────────── */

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
