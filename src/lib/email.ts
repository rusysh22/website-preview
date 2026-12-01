import 'server-only'
import { Resend } from 'resend'

type Mail = { to: string[]; subject: string; html: string; replyTo?: string }

const esc = (s: unknown) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

/** Sends through Resend when RESEND_API_KEY is set; otherwise logs (development / preview). */
export async function sendMail(mail: Mail) {
  const to = mail.to.filter(Boolean)
  if (!to.length) return
  const key = process.env.RESEND_API_KEY
  const from = process.env.INQUIRY_FROM || 'Muntigunung <onboarding@resend.dev>'
  const cc = process.env.INQUIRY_CC ? [process.env.INQUIRY_CC] : undefined
  if (!key) {
    console.info(`\n[email:dev] to=${to.join(', ')} | ${mail.subject}\n`)
    return
  }
  try {
    const resend = new Resend(key)
    await resend.emails.send({ from, to, cc, subject: mail.subject, html: mail.html, replyTo: mail.replyTo })
  } catch (err) {
    console.error('[email] failed', err)
  }
}

export function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#FBF6EF;font-family:Helvetica,Arial,sans-serif;color:#2A1A18">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
  <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:18px;overflow:hidden">
  <tr><td style="background:#8B2329;color:#FBF6EF;padding:22px 28px;font-size:13px;letter-spacing:.14em;font-weight:700">MUNTIGUNUNG</td></tr>
  <tr><td style="padding:28px"><h1 style="margin:0 0 14px;font-size:22px">${esc(title)}</h1>${body}</td></tr>
  <tr><td style="padding:18px 28px;background:#F4ECE1;font-size:12px;color:#6B5B57">Muntigunung Community Social Enterprise · North-East Bali</td></tr>
  </table></td></tr></table></body></html>`
}

export function detailsTable(rows: [string, unknown][]) {
  return `<table cellpadding="6" style="font-size:14px;border-collapse:collapse;margin:8px 0 18px">${rows
    .filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '')
    .map(
      ([k, v]) =>
        `<tr><td style="color:#6B5B57;padding-right:18px;vertical-align:top">${esc(k)}</td><td><b>${esc(v)}</b></td></tr>`,
    )
    .join('')}</table>`
}

export function itemsTable(
  items: { code: string; product: string; variant?: string | null; finish?: string | null; qty: number; unit: string; belowMoq: boolean }[],
) {
  const head = ['Code', 'Product', 'Option', 'Qty', '']
    .map((h) => `<th align="left" style="padding:8px;border-bottom:2px solid #E8DCCB;font-size:12px;color:#6B5B57">${h}</th>`)
    .join('')
  const rows = items
    .map(
      (i) => `<tr>
      <td style="padding:8px;border-bottom:1px solid #F0E6D8">${esc(i.code)}</td>
      <td style="padding:8px;border-bottom:1px solid #F0E6D8">${esc(i.product)}</td>
      <td style="padding:8px;border-bottom:1px solid #F0E6D8">${esc([i.variant, i.finish].filter(Boolean).join(' · '))}</td>
      <td style="padding:8px;border-bottom:1px solid #F0E6D8"><b>${i.qty}</b> ${esc(i.unit)}</td>
      <td style="padding:8px;border-bottom:1px solid #F0E6D8;color:#B4541F;font-size:12px">${i.belowMoq ? 'Below MOQ' : ''}</td></tr>`,
    )
    .join('')
  return `<table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;border-collapse:collapse;margin:8px 0 18px"><tr>${head}</tr>${rows}</table>`
}

export { esc }
