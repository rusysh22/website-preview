/**
 * Bilingual text for the CMS (Payload admin + Studio). Every collection, global,
 * field, tab and option label is written once here-style, as `l(english, indonesian)`,
 * and both admin UIs read it. See docs/STUDIO_UI_STANDARDS.md.
 */
export const locales = ['id', 'en'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'id'

export type Bilingual = { en: string; id: string }

export const l = (en: string, id: string): Bilingual => ({ en, id })

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value)
}

/** Resolves a Payload-style label (string or per-language record) for a locale. */
export function resolveText(value: unknown, locale: Locale): string {
  if (!value) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'object') {
    const record = value as Record<string, unknown>
    const hit = record[locale] ?? record.en ?? Object.values(record)[0]
    return typeof hit === 'string' ? hit : ''
  }
  return ''
}

/** Semantic tones (match the Studio badge tones). */
export type Tone = 'gray' | 'blue' | 'green' | 'amber' | 'red' | 'violet' | 'brand'

/**
 * Declarative "show this field only when …" rule. Payload gets a condition
 * function, the Studio gets the serialisable `custom.showIf` copy.
 */
export function showIf(field: string, equals: string) {
  return {
    admin: { condition: (data: Record<string, unknown> | undefined) => data?.[field] === equals },
    custom: { showIf: { field, equals } },
  }
}
