'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, ImagePlus, Images, Search, Star, Upload, X } from 'lucide-react'
import { api, mediaUrl, shrinkImage, type Doc } from '../api'
import { useStudio } from '../context'
import { docTitle } from '../display'
import type { SField } from '../types'
import { Button, cx, Skeleton, Spinner } from '../ui/core'
import { Dialog, useToast } from '../ui/overlay'
import { useForm } from './context'
import { FieldShell } from './fields'
import { getIn, refKey, type Data, type Path } from './model'

/** Default photo description: file name in words (staff can refine it later). */
const altFromName = (name: string) =>
  name
    .replace(/\.\w+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

export function UploadField({ field, path, id }: { field: SField; path: Path; id: string }) {
  const { t, L } = useStudio()
  const form = useForm()
  const toast = useToast()
  const relationTo = field.relationTo ?? 'media'
  const raw = getIn(form.data, path)
  const ids = (Array.isArray(raw) ? raw : raw === null || raw === undefined || raw === '' ? [] : [raw]) as (string | number)[]
  const readOnly = form.readOnly || field.readOnly
  const [busy, setBusy] = useState(0)
  const [picking, setPicking] = useState(false)
  const [dragFrom, setDragFrom] = useState<number | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const max = field.hasMany ? (field.maxRows ?? Infinity) : 1

  const commit = (next: (string | number)[]) => form.setValue(path, field.hasMany ? next : (next[0] ?? null))

  async function upload(files: FileList | File[]) {
    const list = Array.from(files).filter((f) => f.type.startsWith('image/'))
    if (!list.length) return
    setBusy(list.length)
    const added: Doc[] = []
    for (const file of list) {
      try {
        const small = await shrinkImage(file)
        added.push(await api.upload(small, altFromName(file.name) || L(field.label)))
      } catch {
        toast.error(`${t('uploadFailed')} (${file.name})`)
      }
    }
    setBusy(0)
    if (!added.length) return
    form.addRefs(relationTo, added as Data[])
    const newIds = added.map((d) => d.id)
    commit(field.hasMany ? [...ids, ...newIds].slice(0, max) : newIds.slice(-1))
  }

  const move = (from: number, to: number) => {
    if (from === to) return
    const next = [...ids]
    const [item] = next.splice(from, 1)
    next.splice(to, 0, item)
    commit(next)
  }

  return (
    <FieldShell field={field} path={path} id={id}>
      <div
        className="space-y-3"
        onDragOver={(e) => {
          if (!readOnly && e.dataTransfer.types.includes('Files')) e.preventDefault()
        }}
        onDrop={(e) => {
          if (readOnly || !e.dataTransfer.files.length) return
          e.preventDefault()
          void upload(e.dataTransfer.files)
        }}
      >
        {ids.length > 0 && (
          <ul className={cx('grid gap-3', field.hasMany ? 'grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))]' : 'max-w-56 grid-cols-1')}>
            {ids.map((mediaId, i) => {
              const doc = form.refs[refKey(relationTo, mediaId)]
              const src = mediaUrl(doc, 'thumb')
              return (
                <li
                  key={String(mediaId)}
                  draggable={!readOnly && field.hasMany}
                  onDragStart={() => setDragFrom(i)}
                  onDragOver={(e) => dragFrom !== null && e.preventDefault()}
                  onDrop={(e) => {
                    if (dragFrom === null) return
                    e.preventDefault()
                    e.stopPropagation()
                    move(dragFrom, i)
                    setDragFrom(null)
                  }}
                  onDragEnd={() => setDragFrom(null)}
                  className={cx(
                    'group relative aspect-square overflow-hidden rounded-lg border bg-muted',
                    !readOnly && field.hasMany && 'cursor-grab active:cursor-grabbing',
                    dragFrom === i && 'opacity-40',
                  )}
                >
                  {src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={src} alt={docTitle(undefined, doc)} className="size-full object-cover" loading="lazy" />
                  ) : (
                    <div className="flex size-full items-center justify-center text-subtle-foreground">
                      <Images className="size-6" aria-hidden="true" />
                    </div>
                  )}
                  {field.hasMany && i === 0 && (
                    <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[0.6875rem] font-semibold text-primary-foreground">
                      <Star className="size-3" aria-hidden="true" />
                      {t('mainPhoto')}
                    </span>
                  )}
                  {!readOnly && (
                    <div className="absolute top-1.5 right-1.5 flex gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                      {field.hasMany && i > 0 && (
                        <button
                          type="button"
                          onClick={() => move(i, 0)}
                          title={t('mainPhoto')}
                          aria-label={t('mainPhoto')}
                          className="rounded-md bg-black/60 p-1 text-white hover:bg-black/80"
                        >
                          <Star className="size-3.5" aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => commit(ids.filter((_, j) => j !== i))}
                        title={t('removePhoto')}
                        aria-label={t('removePhoto')}
                        className="rounded-md bg-black/60 p-1 text-white hover:bg-danger"
                      >
                        <X className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                  {doc && <span className="absolute inset-x-0 bottom-0 truncate bg-black/55 px-2 py-1 text-[0.6875rem] text-white">{docTitle(undefined, doc)}</span>}
                </li>
              )
            })}
          </ul>
        )}

        {!readOnly && ids.length < max && (
          <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border-strong bg-surface-2/60 px-4 py-5 text-center">
            {busy ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Spinner />
                {t('uploading', { count: busy })}
              </p>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">{t('dropPhotos')}</p>
                <div className="flex flex-wrap justify-center gap-2">
                  <Button id={id} variant="outline" size="sm" onClick={() => input.current?.click()}>
                    <Upload />
                    {t('uploadPhotos')}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setPicking(true)}>
                    <ImagePlus />
                    {t('fromLibrary')}
                  </Button>
                </div>
              </>
            )}
            <input
              ref={input}
              type="file"
              accept="image/*"
              multiple={field.hasMany}
              hidden
              onChange={(e) => {
                if (e.target.files) void upload(e.target.files)
                e.target.value = ''
              }}
            />
          </div>
        )}
      </div>
      {picking && (
        <MediaPicker
          relationTo={relationTo}
          multiple={Boolean(field.hasMany)}
          limit={max - ids.length}
          exclude={ids}
          onClose={() => setPicking(false)}
          onPick={(docs) => {
            form.addRefs(relationTo, docs as Data[])
            const picked = docs.map((d) => d.id)
            commit(field.hasMany ? [...ids, ...picked] : picked)
            setPicking(false)
          }}
        />
      )}
    </FieldShell>
  )
}

const PICKER_PAGE = 30

/** Library dialog: search, paginate, pick one or many existing photos. */
export function MediaPicker({
  relationTo,
  multiple,
  limit,
  exclude,
  onPick,
  onClose,
}: {
  relationTo: string
  multiple: boolean
  limit: number
  exclude: (string | number)[]
  onPick: (docs: Doc[]) => void
  onClose: () => void
}) {
  const { t, entity, L } = useStudio()
  const target = entity(relationTo)
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [result, setResult] = useState<{ docs: Doc[]; totalPages: number } | null>(null)
  const [selected, setSelected] = useState<Doc[]>([])
  const searchField = target?.useAsTitle ?? 'alt'

  useEffect(() => {
    let live = true
    const timer = window.setTimeout(() => {
      api
        .find(relationTo, {
          page,
          limit: PICKER_PAGE,
          depth: 0,
          sort: '-createdAt',
          where: query.trim() ? { [searchField]: { like: query.trim() } } : undefined,
        })
        .then(
          (r) => live && setResult(r),
          () => live && setResult({ docs: [], totalPages: 0 }),
        )
    }, 250)
    return () => {
      live = false
      window.clearTimeout(timer)
    }
  }, [relationTo, page, query, searchField])

  const toggle = (doc: Doc) => {
    if (!multiple) return onPick([doc])
    setSelected((all) => (all.some((d) => d.id === doc.id) ? all.filter((d) => d.id !== doc.id) : all.length < limit ? [...all, doc] : all))
  }

  return (
    <Dialog
      open
      size="xl"
      onClose={onClose}
      title={t('fromLibrary')}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {t('cancel')}
          </Button>
          {multiple && (
            <Button disabled={!selected.length} onClick={() => onPick(selected)}>
              <Check />
              {t('chooseSelected', { count: selected.length })}
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-4">
        <div className="relative">
          <Search aria-hidden="true" className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle-foreground" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
            placeholder={t('searchIn', { entity: L(target?.label.plural).toLowerCase() })}
            className="field-control pl-9"
          />
        </div>
        {!result ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-3">
            {Array.from({ length: 12 }, (_, i) => (
              <Skeleton key={i} className="aspect-square" />
            ))}
          </div>
        ) : result.docs.length === 0 ? (
          <p className="py-10 text-center text-muted-foreground">{t('emptyFiltered')}</p>
        ) : (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-3">
            {result.docs.map((doc) => {
              const used = exclude.some((x) => String(x) === String(doc.id))
              const on = selected.some((d) => d.id === doc.id)
              return (
                <li key={String(doc.id)}>
                  <button
                    type="button"
                    disabled={used}
                    aria-pressed={on}
                    onClick={() => toggle(doc)}
                    className={cx(
                      'relative block aspect-square w-full overflow-hidden rounded-lg border-2 bg-muted transition-shadow disabled:opacity-35',
                      on ? 'border-primary ring-2 ring-primary/30' : 'border-transparent hover:border-border-strong',
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={mediaUrl(doc, 'thumb') ?? ''} alt={docTitle(target, doc)} loading="lazy" className="size-full object-cover" />
                    {on && (
                      <span className="absolute top-1.5 right-1.5 rounded-full bg-primary p-1 text-primary-foreground">
                        <Check className="size-3.5" aria-hidden="true" />
                      </span>
                    )}
                    <span className="absolute inset-x-0 bottom-0 truncate bg-black/55 px-2 py-1 text-left text-[0.6875rem] text-white">{docTitle(target, doc)}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        {result && result.totalPages > 1 && (
          <div className="flex items-center justify-between gap-2 text-sm">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              {t('previous')}
            </Button>
            <span className="text-muted-foreground">{t('pageOf', { page, pages: result.totalPages })}</span>
            <Button variant="outline" size="sm" disabled={page >= result.totalPages} onClick={() => setPage((p) => p + 1)}>
              {t('next')}
            </Button>
          </div>
        )}
      </div>
    </Dialog>
  )
}
