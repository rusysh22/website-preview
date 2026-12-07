import type { Locale, Tone } from '@/lib/l10n'
import { resolveText } from '@/lib/l10n'
import type { SEntity, SField } from './types'

type AnyDoc = Record<string, unknown> | null | undefined

/** Record title from the entity config (titleField → useAsTitle → common names). */
export function docTitle(entity: SEntity | undefined, doc: AnyDoc): string {
  if (!doc) return ''
  const keys = [entity?.studio.titleField, entity?.useAsTitle, 'name', 'title', 'alt', 'email', 'reference'].filter(Boolean) as string[]
  for (const key of keys) {
    const value = doc[key]
    if (typeof value === 'string' && value.trim()) return value
  }
  return String(doc.id ?? '')
}

export function optionLabel(field: SField | undefined, value: unknown, locale: Locale): string {
  if (value === null || value === undefined || value === '') return ''
  const option = field?.options?.find((o) => o.value === String(value))
  return option ? resolveText(option.label, locale) : String(value)
}

export function optionTone(field: SField | undefined, value: unknown): Tone {
  return (field?.tones?.[String(value)] as Tone | undefined) ?? 'gray'
}

export function formatDate(value: unknown, locale: Locale, withTime = false): string {
  if (typeof value !== 'string' || !value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(date)
}

/** Fills `{field}` placeholders of a public path from a record. */
export function publicHref(template: string | undefined, doc: AnyDoc): string | null {
  if (!template) return null
  let missing = false
  const href = template.replace(/\{(\w+)\}/g, (_, key: string) => {
    const value = doc?.[key]
    if (typeof value !== 'string' || !value) missing = true
    return encodeURIComponent(String(value ?? ''))
  })
  return missing ? null : href
}

/** Digits-only WhatsApp link (Indonesian 0-prefix numbers become 62…). */
export function whatsappHref(phone: unknown, text?: string): string | null {
  if (typeof phone !== 'string') return null
  let digits = phone.replace(/\D/g, '')
  if (!digits) return null
  if (digits.startsWith('0')) digits = `62${digits.slice(1)}`
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}
