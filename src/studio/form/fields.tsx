'use client'

import { useEffect, useId, useMemo, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { resolveText } from '@/lib/l10n'
import { api, type Doc } from '../api'
import { useStudio } from '../context'
import { docTitle, optionTone } from '../display'
import type { SField } from '../types'
import { Button, cx, toneClasses } from '../ui/core'
import { Combobox } from '../ui/combobox'
import { InfoTip } from '../ui/overlay'
import { useForm } from './context'
import { getIn, layoutChildren, newRowId, initialData, pathKey, refKey, visible, type Data, type Path } from './model'
import { UploadField } from './upload'

/* ───────────── Field chrome: label + required + info tip + error ───────────── */

export function FieldShell({
  field,
  path,
  id,
  children,
  inline = false,
}: {
  field: SField
  path: Path
  id: string
  children: ReactNode
  inline?: boolean
}) {
  const { L, t } = useStudio()
  const { errors } = useForm()
  const error = errors[pathKey(path)]
  return (
    <div className={cx(inline ? 'flex items-start justify-between gap-4' : 'space-y-1.5')}>
      <div className="flex items-start gap-1">
        <label id={`${id}-label`} htmlFor={id} className="text-sm font-medium text-foreground">
          {L(field.label)}
        </label>
        {field.required && (
          <span aria-hidden="true" className="-ml-0.5 font-semibold text-danger" title={t('required')}>
            *
          </span>
        )}
        <InfoTip
          functional={L(field.help) || L(field.label)}
          technical={path.filter((p) => typeof p === 'string').join('.')}
          label={t('information')}
          technicalLabel={t('technicalName')}
          describedBy={`${id}-label`}
        />
      </div>
      <div className={cx('min-w-0 space-y-1', inline && 'shrink-0')}>
        {children}
        {error && (
          <p id={`${id}-error`} className="text-xs leading-5 font-semibold text-danger">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}

function useFieldId() {
  return `f${useId().replace(/[^a-zA-Z0-9]/g, '')}`
}

/* ───────────── Renderer ───────────── */

export function Fields({ fields, base, sibling }: { fields: SField[]; base: Path; sibling: Data }) {
  return (
    <div className="space-y-5">
      {fields.map((field, i) => (
        <FieldRenderer key={field.name ?? `${field.kind}-${i}`} field={field} base={base} sibling={sibling} />
      ))}
    </div>
  )
}

export function FieldRenderer({ field, base, sibling }: { field: SField; base: Path; sibling: Data }) {
  const { L } = useStudio()
  const form = useForm()
  if (!visible(field, sibling, form.data)) return null

  if (field.kind === 'row') {
    const children = (field.fields ?? []).filter((f) => visible(f, sibling, form.data))
    return (
      <div className={cx('grid gap-x-4 gap-y-5', children.length >= 3 ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2')}>
        {children.map((child, i) => (
          <FieldRenderer key={child.name ?? i} field={child} base={base} sibling={sibling} />
        ))}
      </div>
    )
  }
  if (field.kind === 'collapsible' || (field.kind === 'tabs' && !field.name)) {
    return (
      <section className="space-y-4 rounded-lg border bg-surface-2/60 p-4">
        {field.label && <h3 className="text-sm font-semibold">{L(field.label)}</h3>}
        <Fields fields={layoutChildren(field)} base={base} sibling={sibling} />
      </section>
    )
  }
  if (!field.name) return null
  const path = [...base, field.name]

  if (field.kind === 'group') {
    const value = (sibling[field.name] ?? {}) as Data
    return (
      <fieldset className="space-y-4 rounded-lg border bg-surface-2/60 p-4">
        <legend className="px-1 text-sm font-semibold">{L(field.label)}</legend>
        {field.help && <p className="-mt-2 text-xs text-muted-foreground">{L(field.help)}</p>}
        <Fields fields={field.fields ?? []} base={path} sibling={value} />
      </fieldset>
    )
  }
  if (field.kind === 'array') return <ArrayField field={field} path={path} />
  return <LeafField field={field} path={path} />
}

/* ───────────── Leaf widgets ───────────── */

function LeafField({ field, path }: { field: SField; path: Path }) {
  const { t, L, locale } = useStudio()
  const form = useForm()
  const id = useFieldId()
  const value = getIn(form.data, path)
  const set = (v: unknown) => form.setValue(path, v)
  const readOnly = form.readOnly || field.readOnly
  const invalid = Boolean(form.errors[pathKey(path)])
  const common = {
    id,
    'aria-invalid': invalid || undefined,
    'aria-readonly': readOnly || undefined,
    readOnly,
    required: field.required,
  }

  if (field.kind === 'checkbox') {
    return (
      <FieldShell field={field} path={path} id={id} inline>
        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={Boolean(value)}
          disabled={readOnly}
          onClick={() => set(!value)}
          className={cx(
            'relative inline-flex h-6 w-11 items-center rounded-full transition-colors disabled:opacity-50',
            value ? 'bg-success' : 'bg-border-strong',
          )}
        >
          <span className={cx('inline-block size-5 rounded-full bg-white shadow transition-transform', value ? 'translate-x-5.5' : 'translate-x-0.5')} />
        </button>
      </FieldShell>
    )
  }

  if (field.kind === 'select') {
    const options = field.options ?? []
    // Few single choices → segmented buttons coloured by tone; otherwise a searchable picker.
    if (!field.hasMany && options.length <= 5) {
      return (
        <FieldShell field={field} path={path} id={id}>
          <div id={id} role="radiogroup" aria-labelledby={`${id}-label`} className="flex flex-wrap gap-1.5">
            {options.map((o) => {
              const on = value === o.value
              return (
                <button
                  key={o.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={readOnly}
                  onClick={() => set(o.value)}
                  className={cx(
                    'inline-flex min-h-9 items-center gap-1.5 rounded-md border px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed',
                    on ? cx(toneClasses[optionTone(field, o.value)].soft, 'border-current') : 'border-border-strong bg-surface hover:bg-surface-2',
                  )}
                >
                  {on && <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />}
                  {resolveText(o.label, locale)}
                </button>
              )
            })}
          </div>
        </FieldShell>
      )
    }
    return (
      <FieldShell field={field} path={path} id={id}>
        <Combobox
          id={id}
          multiple={field.hasMany}
          options={options.map((o) => ({ value: o.value, label: resolveText(o.label, locale) }))}
          value={(value as string | string[] | null) ?? (field.hasMany ? [] : null)}
          onChange={set}
          disabled={readOnly}
          invalid={invalid}
          placeholder={t('choose')}
          searchPlaceholder={t('searchOptions')}
          emptyText={t('noOptions')}
        />
      </FieldShell>
    )
  }

  if (field.kind === 'relationship') return <RelationField field={field} path={path} id={id} />
  if (field.kind === 'upload') return <UploadField field={field} path={path} id={id} />

  if (field.kind === 'text' && field.hasMany) {
    return (
      <FieldShell field={field} path={path} id={id}>
        <TagsInput id={id} value={(value as string[]) ?? []} onChange={set} disabled={readOnly} placeholder={t('addTag')} />
      </FieldShell>
    )
  }

  if (field.kind === 'textarea') {
    return (
      <FieldShell field={field} path={path} id={id}>
        <textarea
          {...common}
          rows={Math.min(10, Math.max(3, Math.ceil(String(value ?? '').length / 90)))}
          value={(value as string) ?? ''}
          onChange={(e) => set(e.target.value)}
          className="field-control min-h-20 resize-y"
        />
      </FieldShell>
    )
  }

  if (field.kind === 'number') {
    return (
      <FieldShell field={field} path={path} id={id}>
        <input
          {...common}
          type="number"
          inputMode="numeric"
          min={field.min}
          max={field.max}
          value={value === null || value === undefined ? '' : String(value)}
          onChange={(e) => set(e.target.value === '' ? null : Number(e.target.value))}
          className="field-control max-w-48"
        />
      </FieldShell>
    )
  }

  if (field.widget === 'color') {
    const hex = typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : '#000000'
    return (
      <FieldShell field={field} path={path} id={id}>
        <div className="flex items-center gap-2">
          <input
            type="color"
            aria-label={L(field.label)}
            value={hex}
            disabled={readOnly}
            onChange={(e) => set(e.target.value.toUpperCase())}
            className="h-10 w-12 cursor-pointer rounded-md border border-border-strong bg-surface p-1"
          />
          <input {...common} value={(value as string) ?? ''} onChange={(e) => set(e.target.value)} placeholder={t('colorHint')} className="field-control max-w-44 font-mono" />
        </div>
      </FieldShell>
    )
  }

  return (
    <FieldShell field={field} path={path} id={id}>
      <input
        {...common}
        type={field.kind === 'email' ? 'email' : field.widget === 'phone' ? 'tel' : field.kind === 'date' ? 'date' : 'text'}
        inputMode={field.widget === 'phone' ? 'tel' : undefined}
        value={(value as string) ?? ''}
        onChange={(e) => set(e.target.value)}
        className="field-control"
      />
    </FieldShell>
  )
}

function TagsInput({ id, value, onChange, disabled, placeholder }: { id: string; value: string[]; onChange: (v: string[]) => void; disabled?: boolean; placeholder: string }) {
  const [draft, setDraft] = useState('')
  const add = () => {
    const v = draft.trim()
    if (v && !value.includes(v)) onChange([...value, v])
    setDraft('')
  }
  return (
    <div className="field-control flex flex-wrap items-center gap-1.5">
      {value.map((tag) => (
        <span key={tag} className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs font-semibold">
          {tag}
          {!disabled && (
            <button type="button" aria-label={`× ${tag}`} onClick={() => onChange(value.filter((t) => t !== tag))} className="hover:text-danger">
              ×
            </button>
          )}
        </span>
      ))}
      {!disabled && (
        <input
          id={id}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault()
              add()
            }
            if (e.key === 'Backspace' && !draft && value.length) onChange(value.slice(0, -1))
          }}
          onBlur={add}
          placeholder={value.length ? '' : placeholder}
          className="min-w-32 flex-1 bg-transparent text-sm outline-none"
        />
      )}
    </div>
  )
}

/* ───────────── Relationship ───────────── */

const relationCache = new Map<string, Promise<Doc[]>>()

export function loadOptions(relationTo: string, where?: Record<string, unknown>, sort?: string) {
  const key = `${relationTo}|${JSON.stringify(where ?? {})}`
  if (!relationCache.has(key)) {
    const promise = api.find(relationTo, { where, limit: 300, depth: 0, sort }).then((r) => r.docs)
    promise.catch(() => relationCache.delete(key))
    relationCache.set(key, promise)
  }
  return relationCache.get(key)!
}

function RelationField({ field, path, id }: { field: SField; path: Path; id: string }) {
  const { t, entity } = useStudio()
  const form = useForm()
  const [docs, setDocs] = useState<Doc[] | null>(null)
  const target = entity(field.relationTo ?? '')
  const value = getIn(form.data, path)

  useEffect(() => {
    if (!field.relationTo) return
    let live = true
    loadOptions(field.relationTo, field.where, target?.defaultSort).then(
      (d) => live && setDocs(d),
      () => live && setDocs([]),
    )
    return () => {
      live = false
    }
  }, [field.relationTo, field.where, target?.defaultSort])

  const options = useMemo(() => {
    const list = (docs ?? []).map((d) => ({ value: String(d.id), label: docTitle(target, d) }))
    // Keep current values visible even if outside the filtered option list.
    const current = (Array.isArray(value) ? value : value ? [value] : []).map(String)
    for (const v of current)
      if (!list.some((o) => o.value === v)) {
        const ref = form.refs[refKey(field.relationTo ?? '', v)]
        list.push({ value: v, label: ref ? docTitle(target, ref) : `#${v}` })
      }
    return list
  }, [docs, target, value, form.refs, field.relationTo])

  // Ids may be numbers (SQLite/Postgres): convert back from the picker's strings.
  const original = (Array.isArray(value) ? value : value ? [value] : []) as unknown[]
  const numeric = typeof original[0] === 'number' || typeof docs?.[0]?.id === 'number'
  const cast = (v: string) => (numeric ? Number(v) : v)

  return (
    <FieldShell field={field} path={path} id={id}>
      <Combobox
        id={id}
        multiple={field.hasMany}
        loading={docs === null}
        options={options}
        value={field.hasMany ? original.map(String) : value === null || value === undefined ? null : String(value)}
        onChange={(v) => form.setValue(path, Array.isArray(v) ? v.map(cast) : v === null ? null : cast(v))}
        disabled={form.readOnly || field.readOnly}
        invalid={Boolean(form.errors[pathKey(path)])}
        placeholder={t('choose')}
        searchPlaceholder={t('searchOptions')}
        emptyText={t('noOptions')}
      />
    </FieldShell>
  )
}

/* ───────────── Array (repeating rows) ───────────── */

function ArrayField({ field, path }: { field: SField; path: Path }) {
  const { t, L } = useStudio()
  const form = useForm()
  const rows = ((getIn(form.data, path) as Data[] | undefined) ?? []).filter(Boolean)
  const readOnly = form.readOnly || field.readOnly
  const item = L(field.labels?.singular) || L(field.label)
  const full = field.maxRows !== undefined && rows.length >= field.maxRows
  const move = (from: number, to: number) => {
    const next = [...rows]
    const [row] = next.splice(from, 1)
    next.splice(to, 0, row)
    form.setValue(path, next)
  }
  const error = form.errors[pathKey(path)]

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="flex items-start gap-1">
          <h3 className="text-sm font-semibold">{L(field.label)}</h3>
          {field.required && <span aria-hidden="true" className="font-semibold text-danger">*</span>}
          <InfoTip functional={L(field.help) || L(field.label)} technical={path.filter((p) => typeof p === 'string').join('.')} label={t('information')} technicalLabel={t('technicalName')} />
        </div>
        {field.maxRows !== undefined && <span className="text-xs text-muted-foreground">{t('rowsMax', { count: field.maxRows })}</span>}
      </div>
      {error && <p className="text-xs font-semibold text-danger">{error}</p>}
      {rows.length === 0 && <p className="rounded-lg border border-dashed px-4 py-5 text-center text-sm text-muted-foreground">{t('noRows')}</p>}
      <ol className="space-y-3">
        {rows.map((row, i) => (
          <li key={String(row.id ?? i)} className="rounded-lg border bg-surface-2/60">
            <div className="flex items-center gap-1 border-b px-3 py-1.5">
              <span className="text-xs font-semibold text-muted-foreground">
                {item} {i + 1}
              </span>
              {!readOnly && (
                <div className="ml-auto flex items-center">
                  <Button variant="ghost" size="iconSm" aria-label={t('moveUp')} title={t('moveUp')} disabled={i === 0} onClick={() => move(i, i - 1)}>
                    <ArrowUp />
                  </Button>
                  <Button variant="ghost" size="iconSm" aria-label={t('moveDown')} title={t('moveDown')} disabled={i === rows.length - 1} onClick={() => move(i, i + 1)}>
                    <ArrowDown />
                  </Button>
                  <Button
                    variant="dangerGhost"
                    size="iconSm"
                    aria-label={t('removeRow')}
                    title={t('removeRow')}
                    onClick={() => form.setValue(path, rows.filter((_, j) => j !== i))}
                  >
                    <Trash2 />
                  </Button>
                </div>
              )}
            </div>
            <div className="p-3">
              <Fields fields={field.fields ?? []} base={[...path, i]} sibling={row} />
            </div>
          </li>
        ))}
      </ol>
      {!readOnly && !full && (
        <Button variant="outline" size="sm" onClick={() => form.setValue(path, [...rows, { id: newRowId(), ...initialData(field.fields ?? []) }])}>
          <Plus />
          {t('addRow', { item: item.toLowerCase() })}
        </Button>
      )}
    </section>
  )
}
