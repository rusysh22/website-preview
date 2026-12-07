import type { Bilingual, Tone } from '@/lib/l10n'
import type { StudioMeta, StudioModuleDef } from './modules'

/** A label as Payload stores it: plain string or per-language record. */
export type Text = string | Bilingual | Record<string, string>

export type FieldKind =
  | 'text'
  | 'textarea'
  | 'email'
  | 'number'
  | 'checkbox'
  | 'select'
  | 'relationship'
  | 'upload'
  | 'date'
  | 'array'
  | 'group'
  | 'row'
  | 'collapsible'
  | 'tabs'
  | 'unsupported'

export type SOption = { value: string; label: Text }

/** Serialisable description of one Payload field, consumed by the Studio form engine. */
export type SField = {
  kind: FieldKind
  name?: string
  label?: Text
  help?: Text
  required?: boolean
  readOnly?: boolean
  hasMany?: boolean
  sidebar?: boolean
  options?: SOption[]
  tones?: Record<string, Tone>
  widget?: string
  relationTo?: string
  /** Static Payload `filterOptions` (a where query) for relationship pickers. */
  where?: Record<string, unknown>
  min?: number
  max?: number
  minRows?: number
  maxRows?: number
  defaultValue?: unknown
  showIf?: { field: string; equals: string }
  labels?: { singular?: Text; plural?: Text }
  fields?: SField[]
  tabs?: { label: Text; description?: Text; fields: SField[] }[]
}

export type SEntity = {
  kind: 'collection' | 'global'
  slug: string
  label: { singular: Text; plural: Text }
  description?: Text
  useAsTitle?: string
  searchable: string[]
  defaultSort?: string
  auth: boolean
  upload: boolean
  studio: StudioMeta
  fields: SField[]
}

export type SModule = StudioModuleDef & { id: string; entities: string[] }

export type StudioSchema = {
  modules: SModule[]
  entities: Record<string, SEntity>
}

export type StudioUser = { id: string | number; name: string; email: string; role: string }

export type Permission = { create: boolean; read: boolean; update: boolean; delete: boolean }
