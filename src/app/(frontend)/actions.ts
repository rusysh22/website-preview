'use server'

import { headers } from 'next/headers'
import { getPayloadClient } from '@/lib/catalog'
import { deliveryLog, detailsTable, itemsTable, layout, sendMail, esc, type MailResult } from '@/lib/email'
import {
  contactSchema,
  flattenErrors,
  quoteSchema,
  trekSchema,
  type FormState,
  type QuoteInput,
} from '@/lib/validation'

// ── simple in-memory rate limit (per server instance)
const hits = new Map<string, number[]>()
async function rateLimited(limit = 5, windowMs = 10 * 60 * 1000) {
  const h = await headers()
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'local'
  const now = Date.now()
  const list = (hits.get(ip) || []).filter((t) => now - t < windowMs)
  list.push(now)
  hits.set(ip, list)
  return list.length > limit
}

function reference(prefix: 'MG' | 'ML' | 'MC') {
  const d = new Date()
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `${prefix}-${ymd}-${rand}`
}

type Delivery = { label: string; result: MailResult }

/** Writes the per-email delivery result into the inquiry's internal notes, so the team can see it in /admin. */
async function recordDelivery(id: number | string, deliveries: Delivery[]) {
  try {
    const payload = await getPayloadClient()
    await payload.update({ collection: 'inquiries', id, overrideAccess: true, data: { internalNotes: deliveryLog(deliveries) } })
  } catch (err) {
    console.error('[inquiry] could not record email delivery', err)
  }
}

const envFor: Record<string, string | undefined> = {
  batik: process.env.INQUIRY_TO_BATIK,
  kriya: process.env.INQUIRY_TO_KRIYA,
  boga: process.env.INQUIRY_TO_BOGA,
  lelana: process.env.INQUIRY_TO_LELANA,
}

const buyerRows = (d: Partial<QuoteInput>) =>
  detailsTable([
    ['Name', d.name],
    ['Company / hotel', d.company],
    ['Email', d.email],
    ['WhatsApp', d.whatsapp],
    ['Country', d.country],
    ['Purpose', d.purpose],
    ['Needed by', d.neededBy],
    ['Notes', d.notes],
  ])

export async function submitQuote(input: QuoteInput): Promise<FormState> {
  const parsed = quoteSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: 'Please check the highlighted fields.', fieldErrors: flattenErrors(parsed.error) }
  const data = parsed.data
  if (data.website) return { ok: true, reference: reference('MG'), routed: [] } // honeypot: pretend success
  if (await rateLimited()) return { ok: false, error: 'Too many requests. Please try again in a few minutes.' }

  const payload = await getPayloadClient()
  const ids = [...new Set(data.items.map((i) => i.productId))]
  const found = await payload.find({ collection: 'products', where: { id: { in: ids } }, limit: 200, depth: 1 })
  const byId = new Map(found.docs.map((p) => [p.id, p]))

  const lines = data.items.flatMap((i) => {
    const p = byId.get(i.productId)
    if (!p) return []
    const e = typeof p.enterprise === 'object' ? p.enterprise : null
    return [
      {
        enterpriseSlug: e?.slug || 'general',
        enterpriseName: e?.name || 'Muntigunung',
        inquiryEmail: e?.inquiryEmail || '',
        code: p.code,
        product: p.name,
        variant: i.variant,
        finish: i.finish,
        qty: i.qty,
        unit: p.unit || 'pcs',
        belowMoq: Boolean(p.moqQty && i.qty < p.moqQty),
      },
    ]
  })

  if (!lines.length) return { ok: false, error: 'The products in your list are no longer available.' }

  const groups = new Map<string, typeof lines>()
  for (const l of lines) groups.set(l.enterpriseSlug, [...(groups.get(l.enterpriseSlug) || []), l])

  const ref = reference('MG')
  const routed = [...groups.values()].map((g) => ({ name: g[0].enterpriseName, count: g.length }))

  const created = await payload.create({
    collection: 'inquiries',
    overrideAccess: true,
    data: {
      reference: ref,
      type: 'quote',
      status: 'new',
      routedTo: routed.map((r) => r.name),
      name: data.name,
      company: data.company,
      email: data.email,
      whatsapp: data.whatsapp,
      country: data.country,
      purpose: data.purpose,
      neededBy: data.neededBy,
      notes: data.notes,
      items: lines.map((l) => ({
        enterprise: l.enterpriseName,
        code: l.code,
        product: l.product,
        variant: l.variant,
        finish: l.finish,
        qty: l.qty,
        unit: l.unit,
        belowMoq: l.belowMoq,
      })),
    },
  })

  // One email per team, with only that team's items
  const deliveries: Delivery[] = []
  for (const [slug, g] of groups) {
    const to = envFor[slug] || process.env.INQUIRY_TO_GENERAL || g[0].inquiryEmail
    const result = await sendMail({
      to: [to],
      replyTo: data.email,
      subject: `Quote request ${ref} · ${g[0].enterpriseName} · ${data.company || data.name}`,
      html: layout(
        `New quote request for ${g[0].enterpriseName}`,
        `<p style="margin:0 0 6px">Reference <b>${ref}</b>. Reply directly to this email to reach the buyer.</p>
         ${itemsTable(g)}${buyerRows(data)}
         ${groups.size > 1 ? `<p style="font-size:12px;color:#6B5B57">This request also included items for: ${esc(routed.filter((r) => r.name !== g[0].enterpriseName).map((r) => r.name).join(', '))}.</p>` : ''}`,
      ),
    })
    deliveries.push({ label: `${g[0].enterpriseName} team (${g.length} item${g.length === 1 ? '' : 's'})`, result })
  }

  // Confirmation to buyer
  const buyerResult = await sendMail({
    to: [data.email],
    subject: `We received your quote request ${ref}`,
    html: layout(
      'Thank you, your request is on its way',
      `<p>Hi ${esc(data.name)}, we have sent your request to ${esc(routed.map((r) => r.name).join(' and '))}. Each team will reply with pricing and lead times, usually within 1–2 working days.</p>
       <p>Your reference: <b>${ref}</b></p>${itemsTable(lines)}`,
    ),
  })
  deliveries.push({ label: 'Buyer confirmation', result: buyerResult })
  await recordDelivery(created.id, deliveries)

  return { ok: true, reference: ref, routed }
}

export async function submitTrekInquiry(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = trekSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { ok: false, error: 'Please check the highlighted fields.', fieldErrors: flattenErrors(parsed.error) }
  const d = parsed.data
  if (d.website) return { ok: true, reference: reference('ML') }
  if (await rateLimited()) return { ok: false, error: 'Too many requests. Please try again in a few minutes.' }

  const payload = await getPayloadClient()
  const ref = reference('ML')
  const lelana = (await payload.find({ collection: 'enterprises', where: { slug: { equals: 'lelana' } }, limit: 1 })).docs[0]

  const created = await payload.create({
    collection: 'inquiries',
    overrideAccess: true,
    data: {
      reference: ref,
      type: 'trek',
      status: 'new',
      routedTo: ['Munti Lelana'],
      name: d.name,
      company: d.company,
      email: d.email,
      whatsapp: d.whatsapp,
      country: d.country,
      notes: d.notes,
      trek: { experience: d.experience, date: d.date, groupSize: d.groupSize, pickupArea: d.pickupArea, hotel: d.hotel },
    },
  })

  const rows = detailsTable([
    ['Experience', d.experience],
    ['Preferred date', d.date],
    ['Group size', `${d.groupSize} people`],
    ['Pickup area', d.pickupArea],
    ['Hotel / villa', d.hotel],
    ['Name', d.name],
    ['Email', d.email],
    ['WhatsApp', d.whatsapp],
    ['Country', d.country],
    ['Notes', d.notes],
  ])
  const teamResult = await sendMail({
    to: [envFor.lelana || process.env.INQUIRY_TO_GENERAL || lelana?.inquiryEmail || ''],
    replyTo: d.email,
    subject: `Trek inquiry ${ref} · ${d.experience} · ${d.date} · ${d.groupSize} pax`,
    html: layout('New group trek inquiry', `<p>Reference <b>${ref}</b></p>${rows}`),
  })
  const guestResult = await sendMail({
    to: [d.email],
    subject: `Your trek inquiry ${ref}`,
    html: layout(
      'Thank you for your trek inquiry',
      `<p>The Munti Lelana team will confirm availability and your pickup time shortly.</p>${rows}`,
    ),
  })
  await recordDelivery(created.id, [
    { label: 'Munti Lelana team', result: teamResult },
    { label: 'Guest confirmation', result: guestResult },
  ])
  return { ok: true, reference: ref }
}

export async function submitContact(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = contactSchema.safeParse(Object.fromEntries(formData))
  if (!parsed.success) return { ok: false, error: 'Please check the highlighted fields.', fieldErrors: flattenErrors(parsed.error) }
  const d = parsed.data
  if (d.website) return { ok: true, reference: reference('MC') }
  if (await rateLimited()) return { ok: false, error: 'Too many requests. Please try again in a few minutes.' }

  const payload = await getPayloadClient()
  const e = (await payload.find({ collection: 'enterprises', where: { slug: { equals: d.topic } }, limit: 1 })).docs[0]
  const ref = reference('MC')
  const created = await payload.create({
    collection: 'inquiries',
    overrideAccess: true,
    data: {
      reference: ref,
      type: 'contact',
      status: 'new',
      topic: e?.name || d.topic,
      routedTo: [e?.name || 'General'],
      name: d.name,
      company: d.company,
      email: d.email,
      whatsapp: d.whatsapp,
      notes: d.notes,
    },
  })
  const result = await sendMail({
    to: [envFor[d.topic] || process.env.INQUIRY_TO_GENERAL || e?.inquiryEmail || ''],
    replyTo: d.email,
    subject: `Website message ${ref} · ${e?.name || d.topic}`,
    html: layout(
      'New message from the website',
      detailsTable([
        ['Reference', ref],
        ['Name', d.name],
        ['Company', d.company],
        ['Email', d.email],
        ['WhatsApp', d.whatsapp],
        ['Message', d.notes],
      ]),
    ),
  })
  await recordDelivery(created.id, [{ label: `${e?.name || 'General'} team`, result }])
  return { ok: true, reference: ref, routed: [{ name: e?.name || 'Muntigunung', count: 1 }] }
}
