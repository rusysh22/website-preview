'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Check, Mail, MessageCircle, PencilLine, Save } from 'lucide-react'
import { api, ApiError, type Doc, type PageResult } from '../api'
import { useStudio, useTitle } from '../context'
import { docTitle, formatDate, optionLabel, optionTone, whatsappHref } from '../display'
import { findField } from '../form/model'
import { entityHref } from '../shell/AppShell'
import type { SEntity, SField } from '../types'
import { Badge, Button, buttonClass, Card, cx, EmptyState, Notice, Skeleton, Spinner, toneClasses } from '../ui/core'
import { Icon } from '../ui/icons'
import { InfoTip, useToast } from '../ui/overlay'
import { ActiveFilters, FilterButton, listWhere, PAGE_SIZE, Pagination, SearchBox, useListParams } from './list-parts'
import { ReadFields } from './ReadFields'

/** Every field, through layouts and groups (the inbox finds reply channels from the config, not by name). */
const allFields = (fields: SField[]): SField[] =>
  fields.flatMap((f) => [f, ...allFields(f.fields ?? []), ...(f.tabs ?? []).flatMap((tb) => allFields(tb.fields))])
const firstField = (entity: SEntity, test: (f: SField) => boolean) => allFields(entity.fields).find((f) => f.name && test(f))

export function InboxView({ slug }: { slug: string }) {
  const { t, L, locale, entity: entityOf } = useStudio()
  const entity = entityOf(slug)!
  const { params, set } = useListParams()
  const [result, setResult] = useState<PageResult | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const page = Math.max(1, Number(params.get('page')) || 1)
  const open = params.get('open')
  const status = entity.studio.statusField ? findField(entity.fields, entity.studio.statusField) : undefined
  const statusName = status?.name
  const query = useMemo(() => {
    const p = new URLSearchParams(params.toString())
    p.delete('open')
    return p.toString()
  }, [params])
  useTitle(L(entity.label.plural))

  useEffect(() => {
    let live = true
    api
      .find(slug, { where: listWhere(entity, new URLSearchParams(query)), page, limit: PAGE_SIZE, sort: entity.defaultSort ?? '-createdAt', depth: 0 })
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

  // Secondary badge in the list: first toned select filter that is not the status.
  const kindField = (entity.studio.filters ?? []).map((n) => findField(entity.fields, n)).find((f) => f?.kind === 'select' && f.tones && f.name !== statusName)

  const patchLocal = (doc: Doc) =>
    setResult((r) => (r ? { ...r, docs: r.docs.map((d) => (d.id === doc.id ? { ...d, ...doc } : d)) } : r))

  return (
    <div className="mx-auto flex lg:h-[calc(100dvh-3rem)] max-lg:min-h-[calc(100dvh-3rem)] max-w-[90rem] flex-col gap-4 px-4 py-4 sm:px-6 lg:py-6">
      <div className={cx('flex flex-wrap items-start justify-between gap-3', open && 'max-lg:hidden')}>
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary [&_svg]:size-5">
            <Icon name={entity.studio.icon} />
          </span>
          <div className="min-w-0">
            <h1 className="text-xl font-semibold sm:text-2xl">{L(entity.label.plural)}</h1>
            {entity.description && <p className="text-sm text-muted-foreground">{L(entity.description)}</p>}
          </div>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[24rem_minmax(0,1fr)]">
        {/* List */}
        <Card className={cx('flex min-h-0 flex-col overflow-hidden', open && 'max-lg:hidden')}>
          <div className="space-y-3 border-b p-3">
            <div className="flex items-center gap-2">
              <SearchBox placeholder={t('searchIn', { entity: L(entity.label.plural).toLowerCase() })} />
              <FilterButton entity={entity} exclude={statusName ? [statusName] : []} />
            </div>
            {status?.options && statusName && (
              <div role="group" aria-label={L(status.label)} className="scroll-thin -mx-1 flex gap-1 overflow-x-auto px-1 pb-0.5">
                {[{ value: '', label: t('allValues') }, ...status.options].map((o) => {
                  const on = (params.get(statusName) ?? '') === o.value
                  return (
                    <button
                      key={o.value || 'all'}
                      type="button"
                      aria-pressed={on}
                      onClick={() => set({ [statusName]: o.value || null, open: null })}
                      className={cx(
                        'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
                        on ? (o.value ? cx(toneClasses[optionTone(status, o.value)].soft, 'border-current') : 'border-foreground bg-foreground text-background') : 'hover:bg-muted',
                      )}
                    >
                      {o.value && <span aria-hidden="true" className={cx('size-1.5 rounded-full', toneClasses[optionTone(status, o.value)].solid)} />}
                      {o.value ? optionLabel(status, o.value, locale) : o.label as string}
                    </button>
                  )
                })}
              </div>
            )}
            <ActiveFilters entity={entity} exclude={statusName ? [statusName] : []} />
          </div>
          <div className="scroll-thin min-h-0 flex-1 overflow-y-auto">
            {failed ? (
              <div className="p-3">
                <Notice tone="danger" title={t('loadFailed')}>
                  <button type="button" className="font-semibold underline" onClick={() => setAttempt((a) => a + 1)}>
                    {t('retry')}
                  </button>
                </Notice>
              </div>
            ) : !result ? (
              <div className="space-y-2 p-3">
                {Array.from({ length: 8 }, (_, i) => (
                  <Skeleton key={i} className="h-16" />
                ))}
              </div>
            ) : result.docs.length === 0 ? (
              <EmptyState icon={<Icon name={entity.studio.icon} />} title={t('noRequests')} />
            ) : (
              <ul className="divide-y">
                {result.docs.map((doc) => {
                  const st = statusName ? doc[statusName] : null
                  const kind = kindField?.name ? doc[kindField.name] : null
                  const selected = open === String(doc.id)
                  const isNew = status?.options?.[0]?.value === st
                  return (
                    <li key={String(doc.id)}>
                      <button
                        type="button"
                        aria-current={selected || undefined}
                        onClick={() => set({ open: String(doc.id) }, false)}
                        className={cx(
                          'relative block w-full px-4 py-3 text-left transition-colors',
                          selected ? 'bg-primary-soft' : 'hover:bg-surface-2',
                        )}
                      >
                        {selected && <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-primary" />}
                        <div className="flex items-start justify-between gap-2">
                          <p className={cx('truncate text-sm', isNew ? 'font-bold' : 'font-semibold')}>{docTitle(entity, doc)}</p>
                          <span className="shrink-0 text-xs text-muted-foreground">{formatDate(doc.createdAt, locale)}</span>
                        </div>
                        <p className="truncate text-xs text-muted-foreground">
                          {entity.studio.subtitleField ? String(doc[entity.studio.subtitleField] ?? '') : ''}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {kindField && kind ? <Badge tone={optionTone(kindField, kind)}>{optionLabel(kindField, kind, locale)}</Badge> : null}
                          {status && st ? (
                            <Badge tone={optionTone(status, st)} dot>
                              {optionLabel(status, st, locale)}
                            </Badge>
                          ) : null}
                        </div>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
          {result && result.totalDocs > 0 && (
            <div className="border-t px-4 py-2.5">
              <Pagination page={result.page} pages={result.totalPages} total={result.totalDocs} />
            </div>
          )}
        </Card>

        {/* Detail */}
        <Card className={cx('min-h-0 overflow-hidden', !open && 'max-lg:hidden')}>
          {open ? (
            <InboxDetail key={open} entity={entity} id={open} onChange={patchLocal} onBack={() => set({ open: null }, false)} />
          ) : (
            <EmptyState icon={<Icon name={entity.studio.icon} />} title={t('inboxSelect')} />
          )}
        </Card>
      </div>
    </div>
  )
}

function InboxDetail({ entity, id, onChange, onBack }: { entity: SEntity; id: string; onChange: (doc: Doc) => void; onBack: () => void }) {
  const { t, L, locale, can } = useStudio()
  const toast = useToast()
  const [doc, setDoc] = useState<Doc | null>(null)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)
  const [notes, setNotes] = useState('')
  const status = entity.studio.statusField ? findField(entity.fields, entity.studio.statusField) : undefined
  const notesField = entity.studio.notesField ? findField(entity.fields, entity.studio.notesField) : undefined
  const emailField = firstField(entity, (f) => f.kind === 'email')
  const phoneField = firstField(entity, (f) => f.widget === 'phone')
  const canEdit = can(entity.slug, 'update')

  useEffect(() => {
    let live = true
    api.get(entity.slug, id).then(
      (d) => {
        if (!live) return
        setDoc(d)
        setNotes(notesField?.name ? String(d[notesField.name] ?? '') : '')
      },
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [entity.slug, id, notesField?.name])

  async function patch(data: Record<string, unknown>, key: string, message: string) {
    setBusy(key)
    try {
      const next = await api.update(entity.slug, id, data)
      setDoc(next)
      onChange(next)
      toast.success(message)
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : t('saveFailed'))
    } finally {
      setBusy(null)
    }
  }

  if (failed) return <div className="p-5"><Notice tone="danger" title={t('loadFailed')} /></div>
  if (!doc)
    return (
      <div className="space-y-4 p-5">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-10" />
        <Skeleton className="h-64" />
      </div>
    )

  const title = docTitle(entity, doc)
  const reference = String(doc[entity.useAsTitle ?? 'id'] ?? doc.id)
  const email = emailField?.name ? (doc[emailField.name] as string | undefined) : undefined
  const phone = phoneField?.name ? doc[phoneField.name] : undefined
  const greeting = t('replyGreeting', { name: title })
  const mailHref = email ? `mailto:${email}?subject=${encodeURIComponent(t('replySubject', { reference }))}&body=${encodeURIComponent(`${greeting}\n\n`)}` : null
  const waHref = whatsappHref(phone, `${greeting} (${reference})`)
  const current = status?.name ? doc[status.name] : undefined
  const currentIndex = status?.options?.findIndex((o) => o.value === current) ?? -1
  const savedNotes = notesField?.name ? String(doc[notesField.name] ?? '') : ''

  return (
    <div className="flex h-full flex-col">
      <div className="space-y-4 border-b p-4 sm:p-5">
        <div className="flex flex-wrap items-start gap-3">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={onBack} aria-label={t('back')}>
            <ArrowLeft />
          </Button>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-semibold sm:text-xl">{title}</h2>
            <p className="text-sm text-muted-foreground">
              {reference} · {t('received')} {formatDate(doc.createdAt, locale, true)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {mailHref && (
              <a href={mailHref} className={buttonClass('primary', 'sm')}>
                <Mail />
                {t('replyEmail')}
              </a>
            )}
            {waHref && (
              <a href={waHref} target="_blank" rel="noreferrer" className={buttonClass('success', 'sm')}>
                <MessageCircle />
                {t('replyWhatsapp')}
              </a>
            )}
            <Link href={`${entityHref(entity.slug)}/${id}`} className={buttonClass('outline', 'sm')}>
              <PencilLine />
              {t('editAll')}
            </Link>
          </div>
        </div>

        {status?.options && status.name && (
          <div>
            <div className="mb-1.5 flex items-center gap-1 text-xs font-medium text-muted-foreground">
              {L(status.label)}
              <InfoTip functional={L(status.help)} technical={status.name} label={t('information')} technicalLabel={t('technicalName')} />
            </div>
            <ol className="grid grid-cols-2 gap-1.5 sm:flex sm:gap-0">
              {status.options.map((o, i) => {
                const on = o.value === current
                const done = currentIndex >= 0 && i < currentIndex
                const tone = toneClasses[optionTone(status, o.value)]
                return (
                  <li key={o.value} className="sm:flex-1">
                    <button
                      type="button"
                      disabled={!canEdit || on || busy !== null}
                      aria-current={on ? 'step' : undefined}
                      onClick={() =>
                        void patch({ [status.name!]: o.value }, 'status', t('statusChanged', { status: optionLabel(status, o.value, locale) }))
                      }
                      className={cx(
                        'flex h-9 w-full items-center justify-center gap-1.5 border px-2 text-xs font-semibold transition-colors disabled:cursor-default max-sm:rounded-md sm:first:rounded-l-md sm:last:rounded-r-md sm:[&:not(:first-child)]:-ml-px',
                        on ? cx(tone.solid, 'relative z-10 border-transparent') : done ? 'bg-surface-2 text-muted-foreground' : 'bg-surface hover:bg-muted',
                      )}
                    >
                      {busy === 'status' && on ? <Spinner className="size-3" /> : done ? <Check className="size-3.5" aria-hidden="true" /> : null}
                      <span className="truncate">{optionLabel(status, o.value, locale)}</span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>
        )}
      </div>

      <div className="scroll-thin min-h-0 flex-1 space-y-6 overflow-y-auto p-4 sm:p-5">
        <ReadFields fields={entity.fields} data={doc} skip={[status?.name, notesField?.name].filter((n): n is string => Boolean(n))} />

        {notesField?.name && (
          <div className="space-y-2 rounded-lg border border-warning/30 bg-warning-soft/50 p-4">
            <div className="flex items-center gap-1">
              <label htmlFor="inbox-notes" className="text-sm font-semibold">
                {L(notesField.label)}
              </label>
              <InfoTip functional={L(notesField.help)} technical={notesField.name} label={t('information')} technicalLabel={t('technicalName')} />
            </div>
            {notesField.help && <p className="text-xs text-muted-foreground">{L(notesField.help)}</p>}
            <textarea
              id="inbox-notes"
              rows={4}
              value={notes}
              readOnly={!canEdit}
              onChange={(e) => setNotes(e.target.value)}
              className="field-control resize-y bg-surface"
            />
            {canEdit && (
              <div className="flex justify-end">
                <Button size="sm" disabled={notes === savedNotes || busy !== null} onClick={() => void patch({ [notesField.name!]: notes }, 'notes', t('notesSaved'))}>
                  {busy === 'notes' ? <Spinner /> : <Save />}
                  {t('save')}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
