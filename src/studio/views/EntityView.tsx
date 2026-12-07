'use client'

import { Suspense } from 'react'
import { useStudio } from '../context'
import { EmptyState, Notice, Page, Skeleton } from '../ui/core'
import { InboxView } from './InboxView'
import { ListView } from './ListView'
import { MediaView } from './MediaView'
import { RecordForm } from './RecordForm'

/** Picks the screen for an entity from its `custom.studio.view` (globals always open their form). */
export function EntityView({ slug, id }: { slug: string; id?: string }) {
  const { t, entity, can, permissions } = useStudio()
  const e = entity(slug)
  if (!e)
    return (
      <Page>
        <EmptyState title={t('notFound')} />
      </Page>
    )
  if (permissions && !can(slug, 'read'))
    return (
      <Page>
        <Notice tone="warning" title={t('forbidden')} />
      </Page>
    )
  if (e.kind === 'global') return <RecordForm key={slug} slug={slug} id={null} />
  if (id !== undefined) return <RecordForm key={`${slug}/${id}`} slug={slug} id={id === 'new' ? null : id} />
  const fallback = (
    <Page>
      <Skeleton className="h-96" />
    </Page>
  )
  return (
    <Suspense fallback={fallback}>
      {e.studio.view === 'inbox' ? <InboxView slug={slug} /> : e.studio.view === 'media' ? <MediaView slug={slug} /> : <ListView slug={slug} />}
    </Suspense>
  )
}
