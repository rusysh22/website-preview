import 'server-only'
import type { Field, SanitizedCollectionConfig, SanitizedConfig, SanitizedGlobalConfig } from 'payload'
import { l, type Tone } from '@/lib/l10n'
import { studioModules, type StudioMeta } from './modules'
import type { FieldKind, SEntity, SField, StudioSchema, Text } from './types'

/**
 * Turns the Payload config into the Studio schema. The config is the single
 * source of truth: labels, help texts, options, tones, menus and views all come
 * from it, so a new field or collection appears in the Studio without touching
 * Studio code (see docs/STUDIO_UI_STANDARDS.md).
 */

const KNOWN_KINDS: FieldKind[] = [
  'text',
  'textarea',
  'email',
  'number',
  'checkbox',
  'select',
  'relationship',
  'upload',
  'date',
  'array',
  'group',
  'row',
  'collapsible',
  'tabs',
]

/** Payload adds some labels as translation functions (e.g. auth `email`). */
const FALLBACK_LABELS: Record<string, Text> = { email: l('Email', 'Email') }

function words(name: string) {
  return name.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase())
}

function text(value: unknown, name?: string): Text | undefined {
  if (typeof value === 'string' || (value && typeof value === 'object' && !Array.isArray(value))) return value as Text
  if (name) return FALLBACK_LABELS[name] ?? words(name)
  return undefined
}

function serializable(value: unknown) {
  if (value === undefined || typeof value === 'function') return undefined
  try {
    return JSON.parse(JSON.stringify(value))
  } catch {
    return undefined
  }
}

function serializeFields(fields: Field[]): SField[] {
  const out: SField[] = []
  for (const field of fields) {
    const f = field as Field & Record<string, unknown>
    const admin = (f.admin ?? {}) as Record<string, unknown>
    if (admin.hidden || f.hidden || admin.disabled) continue
    const kind = (KNOWN_KINDS as string[]).includes(f.type) ? (f.type as FieldKind) : 'unsupported'
    if (kind === 'unsupported' && f.type === 'ui') continue
    const custom = (f.custom ?? {}) as Record<string, unknown>
    const name = typeof f.name === 'string' ? f.name : undefined
    const s: SField = { kind, name }
    if (kind !== 'row') s.label = text(f.label, name)
    s.help = text(admin.description)
    if (f.required) s.required = true
    if (admin.readOnly) s.readOnly = true
    if (f.hasMany) s.hasMany = true
    if (admin.position === 'sidebar') s.sidebar = true
    if (Array.isArray(f.options))
      s.options = (f.options as unknown[]).map((o) =>
        typeof o === 'string' ? { value: o, label: o } : { value: String((o as { value: string }).value), label: text((o as { label: unknown }).label, String((o as { value: string }).value)) as Text },
      )
    if (custom.tones) s.tones = custom.tones as Record<string, Tone>
    if (typeof custom.widget === 'string') s.widget = custom.widget
    if (custom.showIf) s.showIf = custom.showIf as SField['showIf']
    if (typeof f.relationTo === 'string') s.relationTo = f.relationTo
    const where = serializable(f.filterOptions)
    if (where) s.where = where
    for (const key of ['min', 'max', 'minRows', 'maxRows'] as const)
      if (typeof f[key] === 'number') s[key] = f[key] as number
    const def = serializable(f.defaultValue)
    if (def !== undefined) s.defaultValue = def
    if (f.labels) {
      const labels = f.labels as { singular?: unknown; plural?: unknown }
      s.labels = { singular: text(labels.singular), plural: text(labels.plural) }
    }
    if (Array.isArray(f.fields)) s.fields = serializeFields(f.fields as Field[])
    if (Array.isArray(f.tabs))
      s.tabs = (f.tabs as { label?: unknown; description?: unknown; fields: Field[] }[]).map((tab) => ({
        label: text(tab.label) ?? '',
        description: text(tab.description),
        fields: serializeFields(tab.fields),
      }))
    out.push(s)
  }
  return out
}

function meta(config: { custom?: Record<string, unknown> }): StudioMeta | null {
  const m = config.custom?.studio
  return m && typeof m === 'object' ? (m as StudioMeta) : null
}

function collectionEntity(c: SanitizedCollectionConfig, studio: StudioMeta): SEntity {
  const admin = c.admin ?? {}
  return {
    kind: 'collection',
    slug: c.slug,
    label: {
      singular: text(c.labels?.singular, c.slug) as Text,
      plural: text(c.labels?.plural, c.slug) as Text,
    },
    description: text(admin.description),
    useAsTitle: admin.useAsTitle,
    searchable: admin.listSearchableFields ?? (admin.useAsTitle ? [admin.useAsTitle] : []),
    defaultSort: typeof c.defaultSort === 'string' ? c.defaultSort : undefined,
    auth: Boolean(c.auth),
    upload: Boolean(c.upload),
    studio,
    fields: serializeFields(c.fields),
  }
}

function globalEntity(g: SanitizedGlobalConfig, studio: StudioMeta): SEntity {
  return {
    kind: 'global',
    slug: g.slug,
    label: { singular: text(g.label, g.slug) as Text, plural: text(g.label, g.slug) as Text },
    description: text(g.admin?.description),
    searchable: [],
    auth: false,
    upload: false,
    studio,
    fields: serializeFields(g.fields),
  }
}

export function buildStudioSchema(config: SanitizedConfig): StudioSchema {
  const entities: StudioSchema['entities'] = {}
  for (const c of config.collections) {
    const m = meta(c)
    if (m) entities[c.slug] = collectionEntity(c, m)
  }
  for (const g of config.globals) {
    const m = meta(g)
    if (m) entities[g.slug] = globalEntity(g, m)
  }
  const modules = Object.entries(studioModules)
    .map(([id, def]) => ({
      ...def,
      id,
      entities: Object.values(entities)
        .filter((e) => e.studio.module === id)
        .sort((a, b) => a.studio.order - b.studio.order)
        .map((e) => e.slug),
    }))
    .filter((m) => m.entities.length > 0)
    .sort((a, b) => a.order - b.order)
  return { modules, entities }
}
