'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { LayoutGrid, Plus, Rows3 } from 'lucide-react'
import { api, type PageResult } from '../api'
import { useStudio, useTitle } from '../context'
import { docTitle, optionLabel, optionTone } from '../display'
import { findField } from '../form/model'
import { entityHref } from '../shell/AppShell'
import { Badge, buttonClass, Card, cx, EmptyState, Notice, Page, Skeleton } from '../ui/core'
import { Icon } from '../ui/icons'
import { Cell, FilterBar, PAGE_SIZE, Pagination, SearchBox, Thumb, thumbOf, useListParams, listWhere } from './list-parts'

export function ListView({ slug }: { slug: string }) {
  const { t, L, locale, can, entity: entityOf } = useStudio()
  const entity = entityOf(slug)!
  const router = useRouter()
  const { params, set } = useListParams()
  const [result, setResult] = useState<PageResult | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const page = Math.max(1, Number(params.get('page')) || 1)
  const defaultView = entity.studio.view === 'cards' ? 'cards' : 'table'
  const view = params.get('view') === 'cards' || params.get('view') === 'table' ? (params.get('view') as 'cards' | 'table') : defaultView
  const query = params.toString()
  useTitle(L(entity.label.plural))

  useEffect(() => {
    let live = true
    api
      .find(slug, {
        where: listWhere(entity, new URLSearchParams(query)),
        page,
        limit: PAGE_SIZE,
        sort: entity.defaultSort ?? '-updatedAt',
        depth: 1,
      })
      .then(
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

  const titleKey = entity.studio.titleField ?? entity.useAsTitle
  const status = entity.studio.statusField ? findField(entity.fields, entity.studio.statusField) : undefined
  const columns = entity.studio.columns ?? [titleKey, entity.studio.statusField, 'updatedAt'].filter((c): c is string => Boolean(c))
  const href = (id: string | number) => `${entityHref(slug)}/${id}`
  const plural = L(entity.label.plural)
  const filtered = params.has('q') || (entity.studio.filters ?? []).some((f) => params.has(f))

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

      <Card className="space-y-4 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SearchBox placeholder={t('searchIn', { entity: plural.toLowerCase() })} />
          <div role="group" aria-label={t('viewTable')} className="inline-flex rounded-md border bg-surface-2 p-0.5">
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
                className={cx('rounded px-2.5 py-1.5', view === v ? 'bg-surface text-primary shadow-xs' : 'text-muted-foreground hover:text-foreground')}
              >
                <I className="size-4" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
        <FilterBar entity={entity} />
      </Card>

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
      ) : result.docs.length === 0 ? (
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
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {result.docs.map((doc) => {
            const sub = entity.studio.subtitleField ? doc[entity.studio.subtitleField] : null
            const st = status?.name ? doc[status.name] : null
            return (
              <li key={String(doc.id)}>
                <Link
                  href={href(doc.id)}
                  className="group block h-full overflow-hidden rounded-xl border bg-surface shadow-xs transition-shadow hover:border-border-strong hover:shadow-md"
                >
                  <div className="relative">
                    <Thumb src={thumbOf(doc, entity.studio.imageField)} alt={docTitle(entity, doc)} className="aspect-[4/5] w-full transition-transform group-hover:scale-[1.02]" />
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
              </li>
            )
          })}
        </ul>
      ) : (
        <Card className="overflow-hidden">
          <div className="scroll-thin overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface-2 text-left text-xs font-semibold text-muted-foreground">
                <tr>
                  {entity.studio.imageField && <th className="w-14 px-4 py-2.5" aria-hidden="true" />}
                  {columns.map((c) => {
                    const f = findField(entity.fields, c)
                    return (
                      <th key={c} scope="col" className="px-4 py-2.5 whitespace-nowrap">
                        {f ? L(f.label) : c === 'updatedAt' ? t('updated') : c === 'createdAt' ? t('received') : c}
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody className="divide-y">
                {result.docs.map((doc) => (
                  <tr key={String(doc.id)} onClick={() => router.push(href(doc.id))} className="cursor-pointer transition-colors hover:bg-surface-2">
                    {entity.studio.imageField && (
                      <td className="px-4 py-2">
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
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {result && result.totalDocs > 0 && <Pagination page={result.page} pages={result.totalPages} total={result.totalDocs} />}
    </Page>
  )
}
