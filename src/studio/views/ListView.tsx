'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Archive, ChevronDown, Download, LayoutGrid, Plus, Rows3, Trash2, X } from 'lucide-react'
import { api, ApiError, type Doc, type PageResult } from '../api'
import { useStudio, useTitle } from '../context'
import { docTitle, optionLabel, optionTone } from '../display'
import { findField } from '../form/model'
import { entityHref } from '../shell/AppShell'
import type { SEntity } from '../types'
import { Badge, buttonClass, Card, cx, EmptyState, Notice, Page, PillButton, Skeleton, Spinner } from '../ui/core'
import { Icon } from '../ui/icons'
import { ConfirmDialog, Popover, useToast } from '../ui/overlay'
import { downloadCsv } from './export'
import { ActiveFilters, Cell, ColumnHeader, FilterButton, listColumns, listSort, listWhere, PAGE_SIZE, Pagination, SearchBox, Thumb, thumbOf, useListParams } from './list-parts'

type Id = string | number

export function ListView({ slug }: { slug: string }) {
  const { t, L, locale, can, entity: entityOf } = useStudio()
  const entity = entityOf(slug)!
  const router = useRouter()
  const toast = useToast()
  const { params, set } = useListParams()
  const [result, setResult] = useState<PageResult | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [selected, setSelected] = useState<Map<Id, Doc>>(new Map())
  const [exporting, setExporting] = useState(false)
  const page = Math.max(1, Number(params.get('page')) || 1)
  const defaultView = entity.studio.view === 'cards' ? 'cards' : 'table'
  const view = params.get('view') === 'cards' || params.get('view') === 'table' ? (params.get('view') as 'cards' | 'table') : defaultView
  const query = params.toString()
  useTitle(L(entity.label.plural))

  // A new search, filter, sort or page starts with an empty selection.
  const [lastQuery, setLastQuery] = useState(query)
  if (query !== lastQuery) {
    setLastQuery(query)
    setSelected(new Map())
  }

  useEffect(() => {
    let live = true
    const p = new URLSearchParams(query)
    api.find(slug, { where: listWhere(entity, p), page, limit: PAGE_SIZE, sort: listSort(entity, p), depth: 1 }).then(
      (r) => {
        if (!live) return
        setResult(r)
        setFailed(false)
      },
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [slug, entity, query, page, attempt])

  const status = entity.studio.statusField ? findField(entity.fields, entity.studio.statusField) : undefined
  const columns = listColumns(entity)
  const href = (id: Id) => `${entityHref(slug)}/${id}`
  const plural = L(entity.label.plural)
  const filtered = [...params.keys()].some((k) => k !== 'view' && k !== 'sort' && k !== 'page')
  const docs = result?.docs ?? []
  const allOnPage = docs.length > 0 && docs.every((d) => selected.has(d.id))
  const someOnPage = docs.some((d) => selected.has(d.id))

  const toggle = (doc: Doc) =>
    setSelected((m) => {
      const next = new Map(m)
      if (next.has(doc.id)) next.delete(doc.id)
      else next.set(doc.id, doc)
      return next
    })
  const togglePage = () =>
    setSelected((m) => {
      const next = new Map(m)
      if (allOnPage) docs.forEach((d) => next.delete(d.id))
      else docs.forEach((d) => next.set(d.id, d))
      return next
    })

  async function exportAll() {
    setExporting(true)
    try {
      const p = new URLSearchParams(query)
      const all = await api.findAll(slug, { where: listWhere(entity, p), sort: listSort(entity, p) })
      downloadCsv(entity, all, locale, entityOf)
      toast.success(t('exported', { count: all.length }))
    } catch {
      toast.error(t('loadFailed'))
    } finally {
      setExporting(false)
    }
  }

  const header = (c: string) => {
    const f = findField(entity.fields, c)
    const label = f ? L(f.label) : c === 'updatedAt' ? t('updated') : c === 'createdAt' ? t('received') : c
    return <ColumnHeader entity={entity} path={c} label={label} />
  }

  return (
    <Page wide>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary [&_svg]:size-5">
            <Icon name={entity.studio.icon} />
          </span>
          <div className="min-w-0">
            <h1 className="text-xl font-semibold sm:text-2xl">{plural}</h1>
            {entity.description && <p className="text-sm text-muted-foreground">{L(entity.description)}</p>}
          </div>
        </div>
        {can(slug, 'create') && (
          <Link href={`${entityHref(slug)}/new`} className={buttonClass('primary')}>
            <Plus />
            {t('create', { entity: L(entity.label.singular).toLowerCase() })}
          </Link>
        )}
      </div>

      {/* One compact toolbar row: search · filter · active chips · export · view. */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <SearchBox placeholder={t('searchIn', { entity: plural.toLowerCase() })} />
          <FilterButton entity={entity} />
          <div className="ml-auto flex items-center gap-1.5">
            <PillButton
              icon={exporting ? <Spinner /> : <Download />}
              label={exporting ? t('exporting') : t('exportAll', { count: result?.totalDocs ?? 0 })}
              disabled={exporting || !result?.totalDocs}
              onClick={() => void exportAll()}
            />
            <div role="group" aria-label={t('viewTable')} className="inline-flex rounded-md border bg-surface p-0.5">
              {(
                [
                  ['table', Rows3, t('viewTable')],
                  ['cards', LayoutGrid, t('viewCards')],
                ] as const
              ).map(([v, I, label]) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  title={label}
                  aria-label={label}
                  onClick={() => set({ view: v === defaultView ? null : v }, false)}
                  className={cx('rounded px-2 py-1.5', view === v ? 'bg-primary-soft text-primary' : 'text-muted-foreground hover:text-foreground')}
                >
                  <I className="size-4" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </div>
        <ActiveFilters entity={entity} />
      </div>

      {failed ? (
        <Notice tone="danger" title={t('loadFailed')}>
          <button type="button" className="font-semibold underline" onClick={() => setAttempt((a) => a + 1)}>
            {t('retry')}
          </button>
        </Notice>
      ) : !result ? (
        <div className={view === 'cards' ? 'grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5' : 'space-y-2'}>
          {Array.from({ length: 10 }, (_, i) => (
            <Skeleton key={i} className={view === 'cards' ? 'aspect-[4/5]' : 'h-14'} />
          ))}
        </div>
      ) : docs.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Icon name={entity.studio.icon} />}
            title={filtered ? t('emptyFiltered') : t('empty', { entity: plural.toLowerCase() })}
            action={
              !filtered && can(slug, 'create') ? (
                <Link href={`${entityHref(slug)}/new`} className={buttonClass('primary')}>
                  <Plus />
                  {t('create', { entity: L(entity.label.singular).toLowerCase() })}
                </Link>
              ) : undefined
            }
          />
        </Card>
      ) : view === 'cards' ? (
        <>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
            <PageCheckbox all={allOnPage} some={someOnPage} onChange={togglePage} label={t('selectAll')} />
            {t('selectAll')}
          </label>
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
            {docs.map((doc) => {
              const sub = entity.studio.subtitleField ? doc[entity.studio.subtitleField] : null
              const st = status?.name ? doc[status.name] : null
              const on = selected.has(doc.id)
              return (
                <li key={String(doc.id)} className="group relative">
                  <Link
                    href={href(doc.id)}
                    className={cx(
                      'block h-full overflow-hidden rounded-xl border bg-surface shadow-xs transition-shadow hover:border-border-strong hover:shadow-md',
                      on && 'border-primary ring-2 ring-primary/30',
                    )}
                  >
                    <div className="relative">
                      <Thumb src={thumbOf(doc, entity.studio.imageField)} alt={docTitle(entity, doc)} className="aspect-[4/5] w-full" />
                      {status && st ? (
                        <Badge tone={optionTone(status, st)} dot className="absolute top-2 left-2 bg-surface/95 shadow-xs">
                          {optionLabel(status, st, locale)}
                        </Badge>
                      ) : null}
                    </div>
                    <div className="space-y-0.5 p-3">
                      <p className="line-clamp-2 text-sm leading-5 font-semibold">{docTitle(entity, doc)}</p>
                      {sub ? <p className="truncate text-xs text-muted-foreground">{String(sub)}</p> : null}
                    </div>
                  </Link>
                  <span
                    className={cx(
                      'absolute top-2 right-2 flex size-7 items-center justify-center rounded-md bg-surface/95 shadow-xs transition-opacity',
                      on || selected.size ? 'opacity-100' : 'opacity-100 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100',
                    )}
                  >
                    <RowCheckbox checked={on} onChange={() => toggle(doc)} label={t('selectRow', { title: docTitle(entity, doc) })} />
                  </span>
                </li>
              )
            })}
          </ul>
        </>
      ) : (
        <Card className="overflow-hidden">
          <div className="scroll-thin overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface-2 text-left text-xs font-semibold text-muted-foreground">
                <tr>
                  <th scope="col" className="w-10 py-2.5 pr-1 pl-4">
                    <PageCheckbox all={allOnPage} some={someOnPage} onChange={togglePage} label={t('selectAll')} />
                  </th>
                  {entity.studio.imageField && <th className="w-14 px-2 py-2.5" aria-hidden="true" />}
                  {columns.map((c) => (
                    <th key={c} scope="col" className="px-4 py-1.5">
                      {header(c)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {docs.map((doc) => {
                  const on = selected.has(doc.id)
                  return (
                    <tr
                      key={String(doc.id)}
                      onClick={() => router.push(href(doc.id))}
                      aria-selected={on}
                      className={cx('cursor-pointer transition-colors', on ? 'bg-primary-soft/60 hover:bg-primary-soft' : 'hover:bg-surface-2')}
                    >
                      <td className="py-2 pr-1 pl-4" onClick={(e) => e.stopPropagation()}>
                        <RowCheckbox checked={on} onChange={() => toggle(doc)} label={t('selectRow', { title: docTitle(entity, doc) })} />
                      </td>
                      {entity.studio.imageField && (
                        <td className="px-2 py-2">
                          <Thumb src={thumbOf(doc, entity.studio.imageField)} alt="" className="size-10 rounded-md" />
                        </td>
                      )}
                      {columns.map((c, i) => (
                        <td key={c} className={cx('px-4 py-3 align-middle', i === 0 && 'font-semibold')}>
                          {i === 0 ? (
                            <Link href={href(doc.id)} onClick={(e) => e.stopPropagation()} className="hover:text-primary hover:underline">
                              {docTitle(entity, doc)}
                            </Link>
                          ) : (
                            <Cell entity={entity} doc={doc} path={c} />
                          )}
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {result && result.totalDocs > 0 && <Pagination page={result.page} pages={result.totalPages} total={result.totalDocs} />}

      {selected.size > 0 && (
        <BulkBar
          entity={entity}
          selected={selected}
          onClear={() => setSelected(new Map())}
          onDone={() => {
            setSelected(new Map())
            setAttempt((a) => a + 1)
          }}
        />
      )}
      {/* Keeps the last rows reachable above the floating bar. */}
      {selected.size > 0 && <div aria-hidden="true" className="h-16" />}
    </Page>
  )
}

function RowCheckbox({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <input
      type="checkbox"
      checked={checked}
      onChange={onChange}
      onClick={(e) => e.stopPropagation()}
      aria-label={label}
      className="size-4 cursor-pointer rounded accent-[var(--primary)]"
    />
  )
}

function PageCheckbox({ all, some, onChange, label }: { all: boolean; some: boolean; onChange: () => void; label: string }) {
  return (
    <input
      type="checkbox"
      checked={all}
      ref={(el) => {
        if (el) el.indeterminate = some && !all
      }}
      onChange={onChange}
      aria-label={label}
      className="size-4 cursor-pointer rounded accent-[var(--primary)]"
    />
  )
}

/**
 * Floating bar for the selected rows. Actions come from the config: export
 * always; archive when `studio.archiveValue` is set; status change when there is
 * a `statusField`; delete only with delete permission.
 */
function BulkBar({ entity, selected, onClear, onDone }: { entity: SEntity; selected: Map<Id, Doc>; onClear: () => void; onDone: () => void }) {
  const { t, L, locale, can, entity: entityOf } = useStudio()
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const status = entity.studio.statusField ? findField(entity.fields, entity.studio.statusField) : undefined
  const canUpdate = can(entity.slug, 'update')
  const ids = [...selected.keys()]

  async function run(work: () => Promise<{ docs: Doc[]; errors: unknown[] }>, message: 'bulkUpdated' | 'bulkDeleted') {
    setBusy(true)
    try {
      const r = await work()
      if (r.docs.length) toast.success(t(message, { count: r.docs.length }))
      if (r.errors?.length) toast.error(t('bulkFailed', { count: r.errors.length }))
      onDone()
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : t('saveFailed'))
    } finally {
      setBusy(false)
      setConfirm(false)
    }
  }
  const setStatus = (value: string) => run(() => api.updateMany(entity.slug, ids, { [status!.name!]: value }), 'bulkUpdated')

  return (
    <>
      <div role="toolbar" aria-label={t('selected', { count: selected.size })} className="fixed inset-x-0 bottom-4 z-[60] flex justify-center px-3">
        <div className="animate-pop flex max-w-full flex-wrap items-center gap-1 rounded-full border bg-foreground py-1.5 pr-1.5 pl-4 text-background shadow-lg">
          <span className="mr-2 text-sm font-semibold whitespace-nowrap">{t('selected', { count: selected.size })}</span>
          {busy && <Spinner className="mr-1" />}
          <BarButton
            icon={<Download />}
            label={t('exportCsv')}
            disabled={busy}
            onClick={() => {
              downloadCsv(entity, [...selected.values()], locale, entityOf)
              toast.success(t('exported', { count: selected.size }))
            }}
          />
          {canUpdate && status?.name && entity.studio.archiveValue && (
            <BarButton icon={<Archive />} label={t('archive')} disabled={busy} onClick={() => void setStatus(entity.studio.archiveValue!)} />
          )}
          {canUpdate && status?.options && (
            <Popover
              label={t('setStatus', { field: L(status.label).toLowerCase() })}
              align="start"
              width={220}
              trigger={({ toggle, ...aria }) => (
                <button type="button" onClick={toggle} {...aria} disabled={busy} className={barButtonClass}>
                  {t('setStatus', { field: L(status.label).toLowerCase() })}
                  <ChevronDown aria-hidden="true" className="size-3.5" />
                </button>
              )}
            >
              {(close) =>
                status.options!.map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      close()
                      void setStatus(o.value)
                    }}
                    className="flex w-full items-center rounded-md px-2 py-1.5 hover:bg-muted"
                  >
                    <Badge tone={optionTone(status, o.value)} dot>
                      {optionLabel(status, o.value, locale)}
                    </Badge>
                  </button>
                ))
              }
            </Popover>
          )}
          {can(entity.slug, 'delete') && (
            <BarButton icon={<Trash2 />} label={t('delete')} danger disabled={busy} onClick={() => setConfirm(true)} />
          )}
          <button type="button" onClick={onClear} aria-label={t('clearSelection')} title={t('clearSelection')} className="ml-1 rounded-full p-2 hover:bg-background/15">
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
      <ConfirmDialog
        open={confirm}
        title={t('bulkDeleteTitle', { count: selected.size })}
        body={t('deleteBody')}
        confirmLabel={t('delete')}
        cancelLabel={t('cancel')}
        busy={busy}
        onConfirm={() => void run(() => api.removeMany(entity.slug, ids), 'bulkDeleted')}
        onCancel={() => setConfirm(false)}
      />
    </>
  )
}

const barButtonClass =
  'inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium whitespace-nowrap transition-colors hover:bg-background/15 disabled:opacity-50 [&_svg]:size-4'

function BarButton({ icon, label, danger, ...props }: { icon: React.ReactNode; label: string; danger?: boolean } & Omit<React.ComponentProps<'button'>, 'children'>) {
  return (
    <button type="button" className={cx(barButtonClass, danger && 'text-danger-soft hover:bg-danger/30')} {...props}>
      {icon}
      {label}
    </button>
  )
}
