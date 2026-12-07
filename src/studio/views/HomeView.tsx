'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { api, type Doc } from '../api'
import { useStudio, useTitle } from '../context'
import { docTitle, formatDate, optionLabel, optionTone } from '../display'
import { findField } from '../form/model'
import { entityHref } from '../shell/AppShell'
import type { SEntity } from '../types'
import { Badge, Card, CardHeader, cx, Page, Skeleton, toneClasses } from '../ui/core'
import { Icon } from '../ui/icons'

/** Everything on this screen comes from the schema: modules, glance entities, status options and tones. */
export function HomeView() {
  const { t, L, user, schema, can } = useStudio()
  useTitle(t('home'))
  const glance = Object.values(schema.entities).filter((e) => e.studio.glance && e.studio.statusField && can(e.slug, 'read'))
  const inbox = glance.find((e) => e.studio.view === 'inbox')

  return (
    <Page wide>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold sm:text-3xl">{t('homeTitle', { name: (user.name || user.email).split(' ')[0] })}</h1>
        <p className="text-muted-foreground">{t('homeIntro')}</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_26rem]">
        <ul className="grid content-start gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {schema.modules.map((mod) => {
            const entities = mod.entities.filter((slug) => can(slug, 'read'))
            if (!entities.length) return null
            return (
              <li key={mod.id}>
                <Card className="flex h-full flex-col p-5 transition-shadow hover:shadow-md">
                  <Link href={entityHref(entities[0])} className="group flex items-start gap-3">
                    <span className={cx('flex size-11 shrink-0 items-center justify-center rounded-xl [&_svg]:size-5', toneClasses[mod.tone].soft)}>
                      <Icon name={mod.icon} />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold group-hover:text-primary">{L(mod.label)}</span>
                      <span className="block text-sm text-muted-foreground">{L(mod.hint)}</span>
                    </span>
                  </Link>
                  <ul className="mt-4 space-y-0.5 border-t pt-3">
                    {entities.map((slug) => {
                      const e = schema.entities[slug]
                      return (
                        <li key={slug}>
                          <Link href={entityHref(slug)} className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-foreground/85 hover:bg-muted hover:text-foreground">
                            <Icon name={e.studio.icon} className="size-4 text-muted-foreground" />
                            <span className="flex-1 truncate">{L(e.kind === 'global' ? e.label.singular : e.label.plural)}</span>
                            <ArrowRight aria-hidden="true" className="size-3.5 text-subtle-foreground" />
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                </Card>
              </li>
            )
          })}
        </ul>

        {glance.length > 0 && (
          <div className="space-y-6">
            {glance.map((e) => (
              <StatusGlance key={e.slug} entity={e} />
            ))}
            {inbox && <LatestRecords entity={inbox} />}
          </div>
        )}
      </div>
    </Page>
  )
}

function StatusGlance({ entity }: { entity: SEntity }) {
  const { t, L, locale } = useStudio()
  const status = findField(entity.fields, entity.studio.statusField!)
  const [counts, setCounts] = useState<Record<string, number> | null>(null)

  useEffect(() => {
    if (!status?.name || !status.options) return
    let live = true
    const name = status.name
    Promise.all(status.options.map((o) => api.count(entity.slug, { [name]: { equals: o.value } }).then((n) => [o.value, n] as const))).then(
      (pairs) => live && setCounts(Object.fromEntries(pairs)),
      () => live && setCounts({}),
    )
    return () => {
      live = false
    }
  }, [entity.slug, status])

  if (!status?.options || !status.name) return null
  return (
    <Card>
      <CardHeader title={`${t('glance')} · ${L(entity.label.plural)}`} />
      <ul className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-3 xl:grid-cols-2">
        {status.options.map((o) => (
          <li key={o.value}>
            <Link
              href={`${entityHref(entity.slug)}?${status.name}=${encodeURIComponent(o.value)}`}
              className="block rounded-lg border p-3 transition-colors hover:border-border-strong hover:bg-surface-2"
            >
              <Badge tone={optionTone(status, o.value)} dot>
                {optionLabel(status, o.value, locale)}
              </Badge>
              {counts ? <p className="mt-2 text-2xl font-semibold tabular-nums">{counts[o.value] ?? 0}</p> : <Skeleton className="mt-2 h-8 w-10" />}
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  )
}

function LatestRecords({ entity }: { entity: SEntity }) {
  const { t, locale } = useStudio()
  const [docs, setDocs] = useState<Doc[] | null>(null)
  const status = entity.studio.statusField ? findField(entity.fields, entity.studio.statusField) : undefined

  useEffect(() => {
    let live = true
    api.find(entity.slug, { limit: 5, depth: 0, sort: '-createdAt' }).then(
      (r) => live && setDocs(r.docs),
      () => live && setDocs([]),
    )
    return () => {
      live = false
    }
  }, [entity.slug])

  return (
    <Card>
      <CardHeader
        title={t('latestRequests')}
        actions={
          <Link href={entityHref(entity.slug)} className="text-sm font-semibold text-primary hover:underline">
            {t('seeAll')}
          </Link>
        }
      />
      {!docs ? (
        <div className="space-y-2 p-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-12" />
          ))}
        </div>
      ) : docs.length === 0 ? (
        <p className="p-5 text-sm text-muted-foreground">{t('noRequests')}</p>
      ) : (
        <ul className="divide-y">
          {docs.map((doc) => {
            const st = status?.name ? doc[status.name] : null
            return (
              <li key={String(doc.id)}>
                <Link href={`${entityHref(entity.slug)}?open=${doc.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-surface-2">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{docTitle(entity, doc)}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {entity.studio.subtitleField ? String(doc[entity.studio.subtitleField] ?? '') : ''} · {formatDate(doc.createdAt, locale)}
                    </span>
                  </span>
                  {status && st ? (
                    <Badge tone={optionTone(status, st)} dot>
                      {optionLabel(status, st, locale)}
                    </Badge>
                  ) : null}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
