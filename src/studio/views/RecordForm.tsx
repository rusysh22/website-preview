'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ExternalLink, Save, Trash2, Undo2 } from 'lucide-react'
import { api, ApiError, type Doc } from '../api'
import { useStudio, useTitle } from '../context'
import { docTitle, formatDate, optionLabel, optionTone, publicHref } from '../display'
import { FormContext, type FormApi } from '../form/context'
import { Fields } from '../form/fields'
import { dataFields, findField, initialData, missingRequired, normalize, pathKey, setIn, writable, type Data, type Path, type Refs } from '../form/model'
import { entityHref } from '../shell/AppShell'
import type { SEntity, SField } from '../types'
import { Badge, Button, buttonClass, Card, CardHeader, cx, Notice, Page, PillButton, PillLabel, pillClass, Skeleton, Spinner } from '../ui/core'
import { ConfirmDialog, InfoTip, useToast } from '../ui/overlay'

type Loaded = { data: Data; refs: Refs; doc: Doc | null }

function load(entity: SEntity, id: string | null): Promise<Loaded> {
  const refs: Refs = {}
  if (entity.kind === 'global')
    return api.global(entity.slug).then((doc) => ({ doc, refs, data: normalize(entity.fields, doc, refs) }))
  if (!id) return Promise.resolve({ doc: null, refs, data: initialData(entity.fields) })
  return api.get(entity.slug, id).then((doc) => ({ doc, refs, data: normalize(entity.fields, doc, refs) }))
}

/** Field names (top level) a group of fields owns, for flagging tabs with errors. */
function ownedNames(fields: SField[]) {
  return new Set(dataFields(fields).map((f) => f.name!))
}

export function RecordForm({ slug, id }: { slug: string; id: string | null }) {
  const studio = useStudio()
  const { t, L, locale, can } = studio
  const entity = studio.entity(slug)!
  const router = useRouter()
  const toast = useToast()
  const isNew = entity.kind === 'collection' && !id

  const [state, setState] = useState<Loaded | null>(null)
  const [failed, setFailed] = useState(false)
  const [data, setData] = useState<Data>({})
  const [snapshot, setSnapshot] = useState('')
  const [refs, setRefs] = useState<Refs>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [password, setPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [tab, setTab] = useState(0)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let live = true
    load(entity, id).then(
      (loaded) => {
        if (!live) return
        setState(loaded)
        setData(loaded.data)
        setRefs(loaded.refs)
        setSnapshot(JSON.stringify(loaded.data))
        setFailed(false)
      },
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [entity, id, attempt])

  const dirty = state !== null && (JSON.stringify(data) !== snapshot || password !== '')
  const readOnly = isNew ? !can(slug, 'create') : !can(slug, 'update')

  // Warn before closing the tab / reloading with unsaved changes.
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  const setValue = useCallback((path: Path, value: unknown) => {
    setData((d) => setIn(d, path, value))
    const key = pathKey(path)
    setErrors((e) => {
      if (!(key in e)) return e
      const next = { ...e }
      delete next[key]
      return next
    })
  }, [])

  const addRefs = useCallback((relationTo: string, docs: Data[]) => {
    setRefs((r) => {
      const next = { ...r }
      for (const d of docs) next[`${relationTo}:${String(d.id)}`] = d
      return next
    })
  }, [])

  const formApi = useMemo<FormApi>(() => ({ data, setValue, errors, refs, addRefs, readOnly }), [data, setValue, errors, refs, addRefs, readOnly])

  // Layout: sidebar fields → settings card; first top-level tabs → tab bar; the rest above the tabs.
  const { sideFields, mainFields, tabsField } = useMemo(() => {
    const side = entity.fields.filter((f) => f.sidebar)
    const rest = entity.fields.filter((f) => !f.sidebar)
    const tabs = rest.find((f) => f.kind === 'tabs' && !f.name && f.tabs?.length)
    return { sideFields: side, mainFields: rest.filter((f) => f !== tabs), tabsField: tabs }
  }, [entity])

  const title = isNew
    ? t('newRecord', { entity: L(entity.label.singular) })
    : entity.kind === 'global'
      ? L(entity.label.singular)
      : docTitle(entity, data) || L(entity.label.singular)
  useTitle(title)

  const statusField = entity.studio.statusField ? findField(entity.fields, entity.studio.statusField) : undefined
  const statusValue = statusField?.name ? data[statusField.name] : undefined
  const savedDoc = state?.doc
  const liveHref = !isNew && savedDoc ? publicHref(entity.studio.publicPath, savedDoc) : null
  const listHref = entityHref(slug)

  const save = useCallback(async () => {
    if (readOnly || saving) return
    const missing = missingRequired(entity.fields, data)
    if (entity.auth && isNew && !password) missing.push(['password'])
    if (missing.length) {
      const next: Record<string, string> = {}
      for (const path of missing) {
        const field = findField(entity.fields, path.filter((p) => typeof p === 'string').join('.'))
        next[pathKey(path)] = t('requiredMissing', { field: field ? L(field.label) : t('password') })
      }
      setErrors(next)
      toast.error(t('saveFailed'))
      return
    }
    setSaving(true)
    try {
      const body: Data = writable(entity.fields, data)
      if (entity.auth && password) body.password = password
      const doc =
        entity.kind === 'global'
          ? await api.saveGlobal(slug, body)
          : isNew
            ? await api.create(slug, body)
            : await api.update(slug, id!, body)
      const nextRefs: Refs = { ...refs }
      const normalized = normalize(entity.fields, doc, nextRefs)
      setErrors({})
      setPassword('')
      setRefs(nextRefs)
      setData(normalized)
      setSnapshot(JSON.stringify(normalized))
      setState({ doc, refs: nextRefs, data: normalized })
      if (isNew) {
        toast.success(t('created'))
        router.replace(`${listHref}/${doc.id}`)
      } else toast.success(t('saved'))
    } catch (error) {
      if (error instanceof ApiError && Object.keys(error.fields).length) setErrors(error.fields)
      toast.error(error instanceof ApiError && !Object.keys(error.fields).length ? error.message : t('saveFailed'))
    } finally {
      setSaving(false)
    }
  }, [readOnly, saving, entity, data, isNew, password, t, L, toast, slug, id, refs, router, listHref])

  // Ctrl/Cmd + S saves.
  const saveRef = useRef(save)
  useEffect(() => {
    saveRef.current = save
  }, [save])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        void saveRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  async function remove() {
    if (!id) return
    setDeleting(true)
    try {
      await api.remove(slug, id)
      toast.success(t('deleted'))
      setSnapshot(JSON.stringify(data))
      router.push(listHref)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('loadFailed'))
      setDeleting(false)
      setConfirmDelete(false)
    }
  }

  const leave = (e: React.MouseEvent) => {
    if (dirty && !window.confirm(t('leaveConfirm'))) e.preventDefault()
  }

  if (failed)
    return (
      <Page>
        <Notice tone="danger" title={t('loadFailed')}>
          <Button variant="outline" size="sm" className="mt-2" onClick={() => setAttempt((a) => a + 1)}>
            {t('retry')}
          </Button>
        </Notice>
      </Page>
    )

  if (!state)
    return (
      <Page>
        <Skeleton className="h-10 w-72" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <Skeleton className="h-96" />
          <Skeleton className="h-64" />
        </div>
      </Page>
    )

  const errorKeys = Object.keys(errors).map((k) => k.split('.')[0])
  const tabHasError = (fields: SField[]) => {
    const names = ownedNames(fields)
    return errorKeys.some((k) => names.has(k))
  }
  const currentTab = tabsField?.tabs?.[Math.min(tab, (tabsField.tabs?.length ?? 1) - 1)]

  return (
    <FormContext.Provider value={formApi}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void save()
        }}
        noValidate
      >
        {/* Sticky record header: identity left, actions right. */}
        <div className="sticky top-12 z-20 border-b bg-background/95 backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
            {entity.kind === 'collection' && (
              <Link href={listHref} onClick={leave} className={buttonClass('ghost', 'icon')} aria-label={t('back')} title={t('back')}>
                <ArrowLeft />
              </Link>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-muted-foreground">
                {entity.kind === 'global' ? L(studio.schema.modules.find((m) => m.id === entity.studio.module)?.label) : L(entity.label.plural)}
              </p>
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <h1 className="truncate text-lg font-semibold sm:text-xl">{title}</h1>
                {statusField && statusValue ? (
                  <Badge tone={optionTone(statusField, statusValue)} dot>
                    {optionLabel(statusField, statusValue, locale)}
                  </Badge>
                ) : null}
                {dirty && <span className="text-xs font-medium text-warning">● {t('unsaved')}</span>}
              </div>
            </div>
            {/* Icon pills; the label slides open on hover/focus (UI standard §Record form). */}
            <div className="flex items-center gap-1.5">
              {liveHref && (
                <a href={liveHref} target="_blank" rel="noreferrer" aria-label={t('openOnWebsite')} title={t('openOnWebsite')} className={pillClass('neutral')}>
                  <ExternalLink />
                  <PillLabel>{t('openOnWebsite')}</PillLabel>
                </a>
              )}
              {!isNew && entity.kind === 'collection' && can(slug, 'delete') && (
                <PillButton tone="danger" icon={<Trash2 />} label={t('delete')} onClick={() => setConfirmDelete(true)} />
              )}
              {dirty && !isNew && (
                <PillButton
                  tone="soft"
                  icon={<Undo2 />}
                  label={t('discard')}
                  onClick={() => {
                    setData(JSON.parse(snapshot))
                    setPassword('')
                    setErrors({})
                  }}
                />
              )}
              {!readOnly && (
                <button
                  type="submit"
                  disabled={saving || (!dirty && !isNew)}
                  aria-label={t('save')}
                  title={`${t('save')} (Ctrl + S)`}
                  className={pillClass('primary', 'px-3')}
                >
                  {saving ? <Spinner /> : <Save />}
                  <PillLabel open={saving || isNew}>{saving ? t('saving') : t('save')}</PillLabel>
                </button>
              )}
            </div>
          </div>
        </div>

        <Page className="pt-5">
          {entity.description && <p className="-mt-1 text-sm text-muted-foreground">{L(entity.description)}</p>}
          {readOnly && <Notice tone="info">{t('forbidden')}</Notice>}

          <div className={cx('grid items-start gap-6', sideFields.length || entity.auth ? 'lg:grid-cols-[minmax(0,1fr)_20rem]' : '')}>
            <div className="min-w-0 space-y-6">
              {mainFields.length > 0 && (
                <Card className="p-5">
                  <Fields fields={mainFields} base={[]} sibling={data} />
                </Card>
              )}

              {tabsField?.tabs && currentTab && (
                <Card>
                  <div role="tablist" aria-label={L(entity.label.singular)} className="scroll-thin flex gap-1 overflow-x-auto border-b px-3 pt-2">
                    {tabsField.tabs.map((tb, i) => {
                      const on = tb === currentTab
                      return (
                        <button
                          key={i}
                          type="button"
                          role="tab"
                          aria-selected={on}
                          onClick={() => setTab(i)}
                          className={cx(
                            '-mb-px inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors',
                            on ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground',
                          )}
                        >
                          {L(tb.label)}
                          {tabHasError(tb.fields) && <span aria-hidden="true" className="size-1.5 rounded-full bg-danger" />}
                        </button>
                      )
                    })}
                  </div>
                  <div role="tabpanel" className="space-y-4 p-5">
                    {currentTab.description && <p className="text-sm text-muted-foreground">{L(currentTab.description)}</p>}
                    <Fields fields={currentTab.fields} base={[]} sibling={data} />
                  </div>
                </Card>
              )}
            </div>

            {(sideFields.length > 0 || entity.auth) && (
              <aside className="space-y-6 lg:sticky lg:top-32">
                {sideFields.length > 0 && (
                  <Card>
                    <CardHeader title={t('settingsPanel')} />
                    <div className="p-5">
                      <Fields fields={sideFields} base={[]} sibling={data} />
                    </div>
                  </Card>
                )}
                {entity.auth && !readOnly && (
                  <Card>
                    <div className="space-y-1.5 p-5">
                      <div className="flex items-start gap-1">
                        <label htmlFor="studio-password" className="text-sm font-medium">
                          {t('newPassword')}
                        </label>
                        {isNew && <span aria-hidden="true" className="-ml-0.5 font-semibold text-danger">*</span>}
                        <InfoTip functional={t('newPasswordHelp')} technical="password" label={t('information')} technicalLabel={t('technicalName')} />
                      </div>
                      <input
                        id="studio-password"
                        type="password"
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value)
                          setErrors(({ password: _drop, ...rest }) => rest)
                        }}
                        aria-invalid={Boolean(errors.password) || undefined}
                        className="field-control"
                      />
                      {errors.password && <p className="text-xs font-semibold text-danger">{errors.password}</p>}
                    </div>
                  </Card>
                )}
                {savedDoc && typeof savedDoc.updatedAt === 'string' && (
                  <p className="px-1 text-xs text-muted-foreground">
                    {t('lastSaved')}: {formatDate(savedDoc.updatedAt, locale, true)}
                  </p>
                )}
              </aside>
            )}
          </div>
        </Page>
      </form>

      <ConfirmDialog
        open={confirmDelete}
        title={t('deleteTitle')}
        body={t('deleteBody')}
        confirmLabel={t('delete')}
        cancelLabel={t('cancel')}
        busy={deleting}
        onConfirm={() => void remove()}
        onCancel={() => setConfirmDelete(false)}
      />
    </FormContext.Provider>
  )
}
