/**
 * Thin client for Payload's REST API (same origin, cookie auth). All Studio data
 * goes through here, so every screen talks to the same rules and access control
 * as the Payload admin.
 */
import type { Permission } from './types'

export type Doc = Record<string, unknown> & { id: string | number }
export type PageResult = { docs: Doc[]; totalDocs: number; totalPages: number; page: number; limit: number }
export type Where = Record<string, unknown>
export type FieldErrors = Record<string, string>

export class ApiError extends Error {
  status: number
  fields: FieldErrors
  constructor(status: number, message: string, fields: FieldErrors = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

/** Encodes nested objects the way Payload expects: where[field][equals]=x */
export function toQuery(params: Record<string, unknown>): string {
  const parts: string[] = []
  const walk = (value: unknown, key: string) => {
    if (value === undefined || value === null || value === '') return
    if (Array.isArray(value)) value.forEach((v, i) => walk(v, `${key}[${i}]`))
    else if (typeof value === 'object') Object.entries(value).forEach(([k, v]) => walk(v, `${key}[${k}]`))
    else parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
  }
  Object.entries(params).forEach(([k, v]) => walk(v, k))
  return parts.length ? `?${parts.join('&')}` : ''
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(path, { credentials: 'include', cache: 'no-store', ...init })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    const fields: FieldErrors = {}
    const errors = (body?.errors ?? []) as { message?: string; data?: { errors?: { path?: string; message?: string }[] } }[]
    for (const e of errors) for (const fe of e.data?.errors ?? []) if (fe.path) fields[fe.path] = fe.message ?? ''
    throw new ApiError(res.status, errors[0]?.message ?? res.statusText, fields)
  }
  return body as T
}

const json = (method: string, data: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
})

export const api = {
  find: (slug: string, params: { where?: Where; page?: number; limit?: number; sort?: string; depth?: number } = {}) =>
    request<PageResult>(`/api/${slug}${toQuery({ depth: 1, ...params })}`),
  count: async (slug: string, where?: Where) => (await api.find(slug, { where, limit: 1, depth: 0 })).totalDocs,
  get: (slug: string, id: string | number, depth = 1) => request<Doc>(`/api/${slug}/${id}${toQuery({ depth })}`),
  create: (slug: string, data: unknown) => request<{ doc: Doc }>(`/api/${slug}?depth=1`, json('POST', data)).then((r) => r.doc),
  update: (slug: string, id: string | number, data: unknown) =>
    request<{ doc: Doc }>(`/api/${slug}/${id}?depth=1`, json('PATCH', data)).then((r) => r.doc),
  remove: (slug: string, id: string | number) => request<unknown>(`/api/${slug}/${id}`, { method: 'DELETE' }),
  /** Bulk update / delete by id (one request; Payload answers with the docs it changed and any errors). */
  updateMany: (slug: string, ids: (string | number)[], data: unknown) =>
    request<{ docs: Doc[]; errors: unknown[] }>(`/api/${slug}${toQuery({ where: { id: { in: ids } }, depth: 0 })}`, json('PATCH', data)),
  removeMany: (slug: string, ids: (string | number)[]) =>
    request<{ docs: Doc[]; errors: unknown[] }>(`/api/${slug}${toQuery({ where: { id: { in: ids } }, depth: 0 })}`, { method: 'DELETE' }),
  /** Every record matching `where` (paged under the hood), for exports. */
  findAll: async (slug: string, params: { where?: Where; sort?: string } = {}) => {
    const docs: Doc[] = []
    for (let page = 1; ; page++) {
      const r = await api.find(slug, { ...params, page, limit: 200, depth: 1 })
      docs.push(...r.docs)
      if (page >= r.totalPages) return docs
    }
  },
  global: (slug: string, depth = 1) => request<Doc>(`/api/globals/${slug}${toQuery({ depth })}`),
  saveGlobal: (slug: string, data: unknown) =>
    request<{ result: Doc }>(`/api/globals/${slug}?depth=1`, json('POST', data)).then((r) => r.result),
  upload: (file: File, alt: string) => {
    const form = new FormData()
    form.append('file', file)
    form.append('_payload', JSON.stringify({ alt }))
    return request<{ doc: Doc }>('/api/media', { method: 'POST', body: form }).then((r) => r.doc)
  },
  access: async (): Promise<Record<string, Permission>> => {
    // Payload answers either `create: true` or `create: { permission: true }` depending on version.
    type Raw = Record<string, boolean | { permission?: boolean } | unknown>
    const body = await request<{ collections?: Record<string, Raw>; globals?: Record<string, Raw> }>('/api/access')
    const yes = (v: unknown) => v === true || Boolean(v && typeof v === 'object' && (v as { permission?: boolean }).permission)
    const read = (p?: Raw): Permission => ({
      create: yes(p?.create),
      read: yes(p?.read),
      update: yes(p?.update),
      delete: yes(p?.delete),
    })
    const out: Record<string, Permission> = {}
    for (const [slug, p] of Object.entries(body.collections ?? {})) out[slug] = read(p)
    for (const [slug, p] of Object.entries(body.globals ?? {})) out[slug] = { ...read(p), create: false, delete: false }
    return out
  },
  login: (email: string, password: string) => request<unknown>('/api/users/login', json('POST', { email, password })),
  logout: () => request<unknown>('/api/users/logout', { method: 'POST' }),
}

/**
 * Shrinks large photos in the browser before upload (keeps Vercel's 4.5 MB
 * request limit and speeds up uploads on mobile). Payload still makes the sizes.
 */
export async function shrinkImage(file: File, maxSide = 2400, quality = 0.86): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') return file
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
    if (scale === 1 && file.size < 3_000_000) return file
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
    if (!blob) return file
    return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' })
  } catch {
    return file
  }
}

/** Best thumbnail URL for a media doc. */
export function mediaUrl(doc: unknown, size: 'thumb' | 'card' | 'large' = 'thumb'): string | null {
  if (!doc || typeof doc !== 'object') return null
  const d = doc as { url?: string | null; sizes?: Record<string, { url?: string | null } | undefined> }
  return d.sizes?.[size]?.url || d.url || null
}
