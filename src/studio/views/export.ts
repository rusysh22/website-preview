import { resolveText, type Locale } from '@/lib/l10n'
import type { Doc } from '../api'
import { docTitle, optionLabel } from '../display'
import { studioMessages } from '../i18n'
import { dataFields } from '../form/model'
import type { SEntity, SField } from '../types'

type Column = { header: string; value: (doc: Doc) => string }

/** Columns come from the entity's fields: labels in the active language, values as staff read them. */
function columnsFor(entity: SEntity, locale: Locale, entityOf: (slug: string) => SEntity | undefined): Column[] {
  const dict = studioMessages[locale]
  const L = (v: unknown) => resolveText(v as never, locale)
  const fmt = (field: SField, value: unknown): string => {
    if (value === null || value === undefined || value === '') return ''
    if (Array.isArray(value)) return value.map((v) => fmt({ ...field, hasMany: false }, v)).filter(Boolean).join('; ')
    switch (field.kind) {
      case 'select':
        return optionLabel(field, value, locale)
      case 'checkbox':
        return value ? dict.yes : dict.no
      case 'relationship':
        return value && typeof value === 'object' ? docTitle(entityOf(field.relationTo ?? ''), value as Doc) : String(value)
      case 'date':
        return String(value).slice(0, 10)
      default:
        return typeof value === 'object' ? '' : String(value)
    }
  }
  const out: Column[] = []
  const walk = (fields: SField[], prefix: string, get: (doc: Doc) => Record<string, unknown> | undefined) => {
    for (const f of dataFields(fields)) {
      if (!f.name || f.kind === 'array' || f.kind === 'upload' || f.kind === 'unsupported') continue
      const name = f.name
      if (f.kind === 'group') {
        walk(f.fields ?? [], `${prefix}${L(f.label)} · `, (doc) => get(doc)?.[name] as Record<string, unknown> | undefined)
        continue
      }
      out.push({ header: `${prefix}${L(f.label)}`, value: (doc) => fmt(f, get(doc)?.[name]) })
    }
  }
  walk(entity.fields, '', (doc) => doc)
  out.push({ header: entity.studio.view === 'inbox' ? dict.received : dict.createdOn, value: (doc) => String(doc.createdAt ?? '').slice(0, 16).replace('T', ' ') })
  out.push({ header: dict.updated, value: (doc) => String(doc.updatedAt ?? '').slice(0, 16).replace('T', ' ') })
  return out
}

const cell = (v: string) => (/[",\r\n;]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)

/** Builds a UTF-8 CSV (with BOM so Excel shows accents correctly) and downloads it. */
export function downloadCsv(entity: SEntity, docs: Doc[], locale: Locale, entityOf: (slug: string) => SEntity | undefined) {
  const cols = columnsFor(entity, locale, entityOf)
  const lines = [cols.map((c) => cell(c.header)).join(','), ...docs.map((d) => cols.map((c) => cell(c.value(d))).join(','))]
  const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${entity.slug}-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
