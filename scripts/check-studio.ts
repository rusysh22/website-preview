/**
 * Enforces docs/STUDIO_UI_STANDARDS.md on the Payload config.
 * Run: npm run check:studio   (exits 1 when a rule is broken)
 */
import type { Field } from 'payload'
import config from '@payload-config'
import { locales } from '@/lib/l10n'
import { studioModules, type StudioMeta } from '@/studio/modules'

const errors: string[] = []
const fail = (where: string, rule: string) => errors.push(`${where}: ${rule}`)

/** Labels Payload itself adds as translation functions (auth fields). */
const PAYLOAD_LABELS = new Set(['email'])
const TONES = new Set(['gray', 'blue', 'green', 'amber', 'red', 'violet', 'brand'])

const bilingual = (v: unknown) =>
  Boolean(v && typeof v === 'object' && locales.every((l) => typeof (v as Record<string, unknown>)[l] === 'string' && (v as Record<string, string>)[l].trim()))

type AnyField = Field & Record<string, unknown>

/** Named data fields on one level (looking through rows, collapsibles and unnamed tabs). */
function levelNames(fields: Field[]): string[] {
  return fields.flatMap((f) => {
    const a = f as AnyField
    if (typeof a.name === 'string') return [a.name]
    if (Array.isArray(a.fields)) return levelNames(a.fields as Field[])
    if (Array.isArray(a.tabs)) return (a.tabs as { fields: Field[] }[]).flatMap((t) => levelNames(t.fields))
    return []
  })
}

function findNamed(fields: Field[], name: string): AnyField | undefined {
  for (const f of fields as AnyField[]) {
    if (f.name === name) return f
    if (typeof f.name !== 'string' && Array.isArray(f.fields)) {
      const hit = findNamed(f.fields as Field[], name)
      if (hit) return hit
    }
    if (Array.isArray(f.tabs))
      for (const t of f.tabs as { fields: Field[] }[]) {
        const hit = findNamed(t.fields, name)
        if (hit) return hit
      }
  }
}

function checkFields(fields: Field[], where: string, siblings: string[], root: string[]) {
  for (const field of fields) {
    const f = field as AnyField
    const admin = (f.admin ?? {}) as Record<string, unknown>
    if (admin.hidden || f.hidden || admin.disabled || f.type === 'ui') continue
    const name = typeof f.name === 'string' ? f.name : undefined
    const at = name ? `${where}.${name}` : `${where}[${f.type}]`
    const custom = (f.custom ?? {}) as Record<string, unknown>

    if (name && !(PAYLOAD_LABELS.has(name) && typeof f.label === 'function')) {
      if (!bilingual(f.label)) fail(at, 'label must be bilingual: l(en, id)')
      if (!bilingual(admin.description)) fail(at, 'admin.description (help text) must be bilingual')
    }
    if (f.type === 'collapsible' && !bilingual(f.label)) fail(at, 'section label must be bilingual')
    if (Array.isArray(f.options)) {
      const values = new Set<string>()
      for (const o of f.options as unknown[]) {
        if (typeof o === 'string') fail(at, `option "${o}" needs a bilingual label`)
        else {
          values.add(String((o as { value: string }).value))
          if (!bilingual((o as { label: unknown }).label)) fail(at, `option "${(o as { value: string }).value}" label must be bilingual`)
        }
      }
      const tones = custom.tones as Record<string, string> | undefined
      if (tones)
        for (const [k, tone] of Object.entries(tones)) {
          if (!values.has(k)) fail(at, `tone for unknown option "${k}"`)
          if (!TONES.has(tone)) fail(at, `unknown tone "${tone}"`)
        }
    }
    if (f.labels) {
      const labels = f.labels as { singular?: unknown; plural?: unknown }
      if (!bilingual(labels.singular) || !bilingual(labels.plural)) fail(at, 'row labels (singular/plural) must be bilingual')
    }
    const showIf = custom.showIf as { field?: string } | undefined
    if (showIf?.field && !siblings.includes(showIf.field) && !root.includes(showIf.field)) fail(at, `showIf refers to unknown field "${showIf.field}"`)

    if (Array.isArray(f.tabs))
      for (const tab of f.tabs as { label?: unknown; fields: Field[] }[]) {
        if (!bilingual(tab.label)) fail(at, 'tab label must be bilingual')
        checkFields(tab.fields, where, siblings, root)
      }
    if (Array.isArray(f.fields)) {
      const nested = f.type === 'group' || f.type === 'array'
      checkFields(f.fields as Field[], nested ? at : where, nested ? levelNames(f.fields as Field[]) : siblings, root)
    }
  }
}

function checkMeta(slug: string, custom: Record<string, unknown> | undefined, fields: Field[], kind: 'collection' | 'global') {
  const meta = custom?.studio as StudioMeta | undefined
  if (!meta) return fail(slug, 'missing custom: studio({...}) (every collection/global must appear in the Studio)')
  if (!(meta.module in studioModules)) fail(slug, `unknown module "${meta.module}" (see src/studio/modules.ts)`)
  const names = levelNames(fields)
  const has = (path?: string) => !path || names.includes(path.split('.')[0]) || path === 'createdAt' || path === 'updatedAt'
  for (const key of ['titleField', 'subtitleField', 'imageField', 'statusField', 'notesField'] as const)
    if (!has(meta[key])) fail(slug, `studio.${key} refers to unknown field "${meta[key]}"`)
  for (const key of ['columns', 'filters'] as const) for (const path of meta[key] ?? []) if (!has(path)) fail(slug, `studio.${key} has unknown field "${path}"`)
  if (meta.archiveValue) {
    const status = meta.statusField ? findNamed(fields, meta.statusField) : undefined
    const values = (status?.options as { value: string }[] | undefined)?.map((o) => (typeof o === 'string' ? o : o.value)) ?? []
    if (!values.includes(meta.archiveValue)) fail(slug, `studio.archiveValue "${meta.archiveValue}" is not an option of studio.statusField`)
  }
  if (kind === 'global' && meta.view) fail(slug, 'globals always open as a form: remove studio.view')
}

const sanitized = await config
for (const c of sanitized.collections) {
  if (c.slug.startsWith('payload-')) continue
  if (!bilingual(c.labels?.singular) || !bilingual(c.labels?.plural)) fail(c.slug, 'collection labels must be bilingual')
  if (!bilingual(c.admin?.description)) fail(c.slug, 'collection admin.description must be bilingual')
  checkMeta(c.slug, c.custom, c.fields, 'collection')
  checkFields(c.fields, c.slug, levelNames(c.fields), levelNames(c.fields))
}
for (const g of sanitized.globals) {
  if (!bilingual(g.label)) fail(g.slug, 'global label must be bilingual')
  if (!bilingual(g.admin?.description)) fail(g.slug, 'global admin.description must be bilingual')
  checkMeta(g.slug, g.custom, g.fields, 'global')
  checkFields(g.fields, g.slug, levelNames(g.fields), levelNames(g.fields))
}

if (errors.length) {
  console.error(`✖ Studio standard: ${errors.length} problem(s)\n` + errors.map((e) => `  - ${e}`).join('\n'))
  process.exit(1)
}
console.log('✓ Studio standard: all collections and globals pass')
process.exit(0)
