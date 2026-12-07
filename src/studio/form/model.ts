import type { SField } from '../types'

export type Path = (string | number)[]
export type Data = Record<string, unknown>
export type Refs = Record<string, Data>

export const refKey = (relationTo: string, id: unknown) => `${relationTo}:${String(id)}`

/** Layout fields (row, collapsible, unnamed tabs) keep their children on the same data level. */
export function isLayout(field: SField) {
  return field.kind === 'row' || field.kind === 'collapsible' || (field.kind === 'tabs' && !field.name)
}

/** Children of a layout field (tabs flattened). */
export function layoutChildren(field: SField): SField[] {
  if (field.kind === 'tabs') return (field.tabs ?? []).flatMap((tab) => tab.fields)
  return field.fields ?? []
}

/** All data fields on one level, looking through layout fields. */
export function dataFields(fields: SField[]): SField[] {
  return fields.flatMap((f) => (isLayout(f) ? dataFields(layoutChildren(f)) : f.name ? [f] : []))
}

/** Finds a field by a dotted path (`trek.date`), looking through layout fields. */
export function findField(fields: SField[], path: string): SField | undefined {
  const [head, ...rest] = path.split('.')
  const hit = dataFields(fields).find((f) => f.name === head)
  if (!hit || !rest.length) return hit
  return hit.fields ? findField(hit.fields, rest.join('.')) : undefined
}

export function getIn(data: unknown, path: Path): unknown {
  let cur = data
  for (const key of path) {
    if (cur === null || cur === undefined) return undefined
    cur = (cur as Record<string | number, unknown>)[key]
  }
  return cur
}

export function setIn<T>(data: T, path: Path, value: unknown): T {
  if (!path.length) return value as T
  const [key, ...rest] = path
  const base = (data ?? (typeof key === 'number' ? [] : {})) as Record<string | number, unknown>
  const copy = (Array.isArray(base) ? [...base] : { ...base }) as Record<string | number, unknown>
  copy[key] = setIn(base[key], rest, value)
  return copy as T
}

/** Payload validation paths: `variants.0.label`. */
export const pathKey = (path: Path) => path.join('.')

export function newRowId() {
  const bytes = new Uint8Array(12)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

/** Default value for a new record / row. */
export function initialData(fields: SField[]): Data {
  const out: Data = {}
  for (const f of dataFields(fields)) {
    if (!f.name) continue
    if (f.defaultValue !== undefined) out[f.name] = f.defaultValue
    else if (f.kind === 'group') out[f.name] = initialData(f.fields ?? [])
    else if (f.kind === 'array' || (f.hasMany && (f.kind === 'upload' || f.kind === 'relationship' || f.kind === 'select' || f.kind === 'text')))
      out[f.name] = []
    else if (f.kind === 'checkbox') out[f.name] = false
  }
  return out
}

function asId(value: unknown): unknown {
  if (value && typeof value === 'object' && 'id' in (value as Data)) return (value as Data).id
  return value
}

/**
 * Replaces populated relationship/upload objects with their ids (what the API
 * expects back) and collects the populated docs into `refs` for display.
 */
export function normalize(fields: SField[], data: Data, refs: Refs): Data {
  const out: Data = { ...data }
  for (const f of dataFields(fields)) {
    if (!f.name || !(f.name in data)) continue
    const value = data[f.name]
    if ((f.kind === 'upload' || f.kind === 'relationship') && f.relationTo) {
      const collect = (v: unknown) => {
        if (v && typeof v === 'object' && 'id' in (v as Data)) refs[refKey(f.relationTo!, (v as Data).id)] = v as Data
        return asId(v)
      }
      out[f.name] = Array.isArray(value) ? value.map(collect) : value === undefined ? undefined : collect(value)
    } else if (f.kind === 'group' && value && typeof value === 'object') {
      out[f.name] = normalize(f.fields ?? [], value as Data, refs)
    } else if (f.kind === 'array' && Array.isArray(value)) {
      out[f.name] = value.map((row) => normalize(f.fields ?? [], (row ?? {}) as Data, refs))
    }
  }
  return out
}

export function visible(field: SField, sibling: Data, root: Data) {
  if (!field.showIf) return true
  const { field: name, equals } = field.showIf
  return (name in sibling ? sibling[name] : root[name]) === equals
}

function isEmpty(f: SField, value: unknown) {
  if (f.kind === 'checkbox') return false
  if (Array.isArray(value)) return value.length === 0
  return value === undefined || value === null || value === ''
}

/** Required fields left empty, as Payload-style paths. */
export function missingRequired(fields: SField[], data: Data, root: Data = data, base: Path = []): Path[] {
  const out: Path[] = []
  for (const f of dataFields(fields)) {
    if (!f.name || f.readOnly || !visible(f, data, root)) continue
    const path = [...base, f.name]
    const value = data[f.name]
    if (f.required && isEmpty(f, value)) out.push(path)
    if (f.kind === 'group' && value && typeof value === 'object') out.push(...missingRequired(f.fields ?? [], value as Data, root, path))
    if (f.kind === 'array' && Array.isArray(value))
      value.forEach((row, i) => out.push(...missingRequired(f.fields ?? [], (row ?? {}) as Data, root, [...path, i])))
  }
  return out
}

/** Strips read-only fields so saving never tries to overwrite them. */
export function writable(fields: SField[], data: Data): Data {
  const out: Data = {}
  for (const f of dataFields(fields)) {
    if (!f.name || f.readOnly || !(f.name in data)) continue
    const value = data[f.name]
    if (f.kind === 'group' && value && typeof value === 'object') out[f.name] = writable(f.fields ?? [], value as Data)
    else if (f.kind === 'array' && Array.isArray(value))
      out[f.name] = value.map((row) => {
        const r = (row ?? {}) as Data
        return r.id ? { id: r.id, ...writable(f.fields ?? [], r) } : writable(f.fields ?? [], r)
      })
    else out[f.name] = value
  }
  return out
}
