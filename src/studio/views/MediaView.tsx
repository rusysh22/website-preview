'use client'

import { useEffect, useRef, useState } from 'react'
import { Save, Trash2, Upload } from 'lucide-react'
import { api, ApiError, mediaUrl, shrinkImage, type Doc, type PageResult } from '../api'
import { useStudio, useTitle } from '../context'
import { docTitle, formatDate } from '../display'
import { dataFields } from '../form/model'
import { Button, Card, EmptyState, Notice, Page, Skeleton, Spinner } from '../ui/core'
import { Icon } from '../ui/icons'
import { ConfirmDialog, Dialog, InfoTip, useToast } from '../ui/overlay'
import { listWhere, PAGE_SIZE, Pagination, SearchBox, useListParams } from './list-parts'

export function MediaView({ slug }: { slug: string }) {
  const { t, L, locale, can, entity: entityOf } = useStudio()
  const entity = entityOf(slug)!
  const toast = useToast()
  const { params } = useListParams()
  const [result, setResult] = useState<PageResult | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [uploading, setUploading] = useState(0)
  const [editing, setEditing] = useState<Doc | null>(null)
  const [alt, setAlt] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const page = Math.max(1, Number(params.get('page')) || 1)
  const query = params.toString()
  const titleField = dataFields(entity.fields).find((f) => f.name === (entity.studio.titleField ?? entity.useAsTitle))
  useTitle(L(entity.label.plural))

  useEffect(() => {
    let live = true
    api.find(slug, { where: listWhere(entity, new URLSearchParams(query)), page, limit: PAGE_SIZE, sort: '-createdAt', depth: 0 }).then(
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

  async function upload(files: FileList) {
    const list = Array.from(files).filter((f) => f.type.startsWith('image/'))
    setUploading(list.length)
    for (const file of list) {
      try {
        await api.upload(await shrinkImage(file), file.name.replace(/\.\w+$/, '').replace(/[-_]+/g, ' ').trim())
      } catch {
        toast.error(`${t('uploadFailed')} (${file.name})`)
      }
    }
    setUploading(0)
    setAttempt((a) => a + 1)
  }

  async function saveAlt() {
    if (!editing || !titleField?.name) return
    setSaving(true)
    try {
      await api.update(slug, editing.id, { [titleField.name]: alt })
      toast.success(t('saved'))
      setEditing(null)
      setAttempt((a) => a + 1)
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : t('saveFailed'))
    } finally {
      setSaving(false)
    }
  }

  async function remove() {
    if (!editing) return
    setSaving(true)
    try {
      await api.remove(slug, editing.id)
      toast.success(t('deleted'))
      setConfirm(false)
      setEditing(null)
      setAttempt((a) => a + 1)
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : t('saveFailed'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Page wide>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary [&_svg]:size-5">
            <Icon name={entity.studio.icon} />
          </span>
          <div className="min-w-0">
            <h1 className="text-xl font-semibold sm:text-2xl">{L(entity.label.plural)}</h1>
            {entity.description && <p className="text-sm text-muted-foreground">{L(entity.description)}</p>}
          </div>
        </div>
        {can(slug, 'create') && (
          <>
            <Button onClick={() => input.current?.click()} disabled={uploading > 0}>
              {uploading ? <Spinner /> : <Upload />}
              {uploading ? t('uploading', { count: uploading }) : t('uploadPhotos')}
            </Button>
            <input
              ref={input}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(e) => {
                if (e.target.files) void upload(e.target.files)
                e.target.value = ''
              }}
            />
          </>
        )}
      </div>

      <Card className="p-4">
        <SearchBox placeholder={t('searchIn', { entity: L(entity.label.plural).toLowerCase() })} />
      </Card>

      {failed ? (
        <Notice tone="danger" title={t('loadFailed')}>
          <button type="button" className="font-semibold underline" onClick={() => setAttempt((a) => a + 1)}>
            {t('retry')}
          </button>
        </Notice>
      ) : !result ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 18 }, (_, i) => (
            <Skeleton key={i} className="aspect-square" />
          ))}
        </div>
      ) : result.docs.length === 0 ? (
        <Card>
          <EmptyState icon={<Icon name={entity.studio.icon} />} title={params.has('q') ? t('emptyFiltered') : t('empty', { entity: L(entity.label.plural).toLowerCase() })} />
        </Card>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {result.docs.map((doc) => (
            <li key={String(doc.id)}>
              <button
                type="button"
                onClick={() => {
                  setEditing(doc)
                  setAlt(titleField?.name ? String(doc[titleField.name] ?? '') : '')
                }}
                className="group relative block aspect-square w-full overflow-hidden rounded-lg border bg-muted text-left"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mediaUrl(doc, 'thumb') ?? ''} alt={docTitle(entity, doc)} loading="lazy" className="size-full object-cover transition-transform group-hover:scale-105" />
                <span className="absolute inset-x-0 bottom-0 truncate bg-black/55 px-2 py-1 text-xs text-white">{docTitle(entity, doc)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {result && result.totalDocs > 0 && <Pagination page={result.page} pages={result.totalPages} total={result.totalDocs} />}

      <Dialog
        open={editing !== null && !confirm}
        onClose={() => setEditing(null)}
        size="lg"
        title={L(entity.label.singular)}
        footer={
          editing && (
            <>
              {can(slug, 'delete') && (
                <Button variant="dangerGhost" className="mr-auto" onClick={() => setConfirm(true)}>
                  <Trash2 />
                  {t('delete')}
                </Button>
              )}
              <Button variant="outline" onClick={() => setEditing(null)}>
                {t('cancel')}
              </Button>
              {can(slug, 'update') && (
                <Button onClick={() => void saveAlt()} disabled={saving || !alt.trim()}>
                  {saving ? <Spinner /> : <Save />}
                  {t('save')}
                </Button>
              )}
            </>
          )
        }
      >
        {editing && (
          <div className="space-y-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mediaUrl(editing, 'large') ?? ''} alt={docTitle(entity, editing)} className="max-h-[50dvh] w-full rounded-lg bg-muted object-contain" />
            <p className="text-xs text-muted-foreground">
              {String(editing.filename ?? '')} · {String(editing.width ?? '')}×{String(editing.height ?? '')} · {formatDate(editing.createdAt, locale)}
            </p>
            {titleField && (
              <div className="space-y-1.5">
                <div className="flex items-start gap-1">
                  <label htmlFor="media-alt" className="text-sm font-medium">
                    {L(titleField.label)}
                  </label>
                  {titleField.required && <span aria-hidden="true" className="-ml-0.5 font-semibold text-danger">*</span>}
                  <InfoTip functional={L(titleField.help)} technical={titleField.name} label={t('information')} technicalLabel={t('technicalName')} />
                </div>
                <input id="media-alt" value={alt} readOnly={!can(slug, 'update')} onChange={(e) => setAlt(e.target.value)} className="field-control" />
              </div>
            )}
          </div>
        )}
      </Dialog>
      <ConfirmDialog
        open={confirm}
        title={t('deleteTitle')}
        body={t('deleteBody')}
        confirmLabel={t('delete')}
        cancelLabel={t('cancel')}
        busy={saving}
        onConfirm={() => void remove()}
        onCancel={() => setConfirm(false)}
      />
    </Page>
  )
}
