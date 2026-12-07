'use client'

import type { ReactNode } from 'react'
import { mediaUrl, type Doc } from '../api'
import { useStudio } from '../context'
import { docTitle, formatDate, optionLabel, optionTone, whatsappHref } from '../display'
import { layoutChildren, visible, type Data } from '../form/model'
import type { SField } from '../types'
import { Badge } from '../ui/core'
import { InfoTip } from '../ui/overlay'
import { Thumb } from './list-parts'

const isEmpty = (v: unknown) =>
  v === null || v === undefined || v === '' || (Array.isArray(v) && v.length === 0) || (typeof v === 'object' && !Array.isArray(v) && Object.values(v as Data).every(isEmpty))

/** Read-only presentation of a record (label → value), skipping empty values and hidden branches. */
export function ReadFields({ fields, data, root, skip = [] }: { fields: SField[]; data: Data; root?: Data; skip?: string[] }) {
  const items = fields.map((f, i) => <ReadField key={f.name ?? `${f.kind}-${i}`} field={f} data={data} root={root ?? data} skip={skip} />)
  return <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">{items}</dl>
}

function Term({ field, children, wide }: { field: SField; children: ReactNode; wide?: boolean }) {
  const { L, t } = useStudio()
  return (
    <div className={wide ? 'sm:col-span-2' : undefined}>
      <dt className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
        {L(field.label)}
        <InfoTip functional={L(field.help) || L(field.label)} technical={field.name} label={t('information')} technicalLabel={t('technicalName')} />
      </dt>
      <dd className="mt-0.5 text-sm break-words text-foreground">{children}</dd>
    </div>
  )
}

function ReadField({ field, data, root, skip }: { field: SField; data: Data; root: Data; skip: string[] }) {
  const { L, t, locale, entity } = useStudio()
  if (!visible(field, data, root)) return null
  if (field.kind === 'row' || field.kind === 'collapsible' || (field.kind === 'tabs' && !field.name)) {
    const children = layoutChildren(field)
    if (field.kind === 'collapsible' && field.label)
      return (
        <div className="space-y-3 sm:col-span-2">
          <h3 className="border-b pb-1.5 text-sm font-semibold">{L(field.label)}</h3>
          <ReadFields fields={children} data={data} root={root} skip={skip} />
        </div>
      )
    return (
      <>
        {children.map((c, i) => (
          <ReadField key={c.name ?? i} field={c} data={data} root={root} skip={skip} />
        ))}
      </>
    )
  }
  if (!field.name || skip.includes(field.name)) return null
  const value = data[field.name]
  if (isEmpty(value) && field.kind !== 'checkbox') return null

  switch (field.kind) {
    case 'group':
      return (
        <div className="space-y-3 rounded-lg border bg-surface-2/60 p-4 sm:col-span-2">
          <h3 className="text-sm font-semibold">{L(field.label)}</h3>
          <ReadFields fields={field.fields ?? []} data={value as Data} root={root} skip={skip} />
        </div>
      )
    case 'array':
      return (
        <div className="space-y-2 sm:col-span-2">
          <h3 className="text-sm font-semibold">
            {L(field.label)} <span className="font-normal text-muted-foreground">· {t('items', { count: (value as Data[]).length })}</span>
          </h3>
          <ol className="space-y-2">
            {(value as Data[]).map((row, i) => (
              <li key={String(row.id ?? i)} className="rounded-lg border bg-surface-2/60 p-3">
                <ReadFields fields={field.fields ?? []} data={row} root={root} skip={skip} />
              </li>
            ))}
          </ol>
        </div>
      )
    case 'checkbox':
      if (!value) return null
      return (
        <Term field={field}>
          <Badge tone="amber">{t('yes')}</Badge>
        </Term>
      )
    case 'select': {
      const values = Array.isArray(value) ? value : [value]
      return (
        <Term field={field}>
          <span className="flex flex-wrap gap-1">
            {values.map((v) => (
              <Badge key={String(v)} tone={optionTone(field, v)} dot={Boolean(field.tones)}>
                {optionLabel(field, v, locale)}
              </Badge>
            ))}
          </span>
        </Term>
      )
    }
    case 'relationship': {
      const target = entity(field.relationTo ?? '')
      const values = Array.isArray(value) ? value : [value]
      return <Term field={field}>{values.map((v) => (v && typeof v === 'object' ? docTitle(target, v as Doc) : `#${String(v)}`)).join(', ')}</Term>
    }
    case 'upload': {
      const values = Array.isArray(value) ? value : [value]
      return (
        <Term field={field} wide>
          <span className="flex flex-wrap gap-2">
            {values.map((v, i) => (
              <Thumb key={i} src={mediaUrl(v, 'thumb')} alt="" className="size-16 rounded-md" />
            ))}
          </span>
        </Term>
      )
    }
    case 'date':
      return <Term field={field}>{formatDate(value, locale)}</Term>
    case 'email':
      return (
        <Term field={field}>
          <a href={`mailto:${String(value)}`} className="text-primary hover:underline">
            {String(value)}
          </a>
        </Term>
      )
    case 'textarea':
      return (
        <Term field={field} wide>
          <span className="block rounded-lg bg-surface-2 px-3 py-2 whitespace-pre-line">{String(value)}</span>
        </Term>
      )
    default: {
      if (field.widget === 'phone') {
        const wa = whatsappHref(value)
        return (
          <Term field={field}>
            {wa ? (
              <a href={wa} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                {String(value)}
              </a>
            ) : (
              String(value)
            )}
          </Term>
        )
      }
      return <Term field={field}>{Array.isArray(value) ? value.join(', ') : String(value)}</Term>
    }
  }
}
