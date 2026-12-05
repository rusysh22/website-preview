import 'server-only'
import { Resend } from 'resend'

type Mail = { to: string[]; subject: string; html: string; replyTo?: string }
export type MailResult = { ok: boolean; to: string; transport: 'smtp' | 'resend' | 'log'; id?: string; error?: string }

const esc = (s: unknown) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const smtpReady = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)

/**
 * Sends one email. Transport, in order of preference:
 *  1. SMTP (e.g. Gmail app password) when SMTP_HOST, SMTP_USER and SMTP_PASS are set
 *  2. Resend when RESEND_API_KEY is set (needs a verified domain in INQUIRY_FROM to reach other recipients)
 *  3. Console log (local development / preview without email)
 * Never throws: failures are logged and returned so callers can record them.
 */
export async function sendMail(mail: Mail): Promise<MailResult> {
  const to = mail.to.filter(Boolean)
  const toLabel = to.join(', ')
  if (!to.length) return { ok: false, to: '', transport: 'log', error: 'No recipient configured' }
  const cc = process.env.INQUIRY_CC ? [process.env.INQUIRY_CC] : undefined

  if (smtpReady()) {
    const from = process.env.INQUIRY_FROM || `Muntigunung <${process.env.SMTP_USER}>`
    try {
      const nodemailer = await import('nodemailer')
      const port = Number(process.env.SMTP_PORT || 465)
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      })
      const info = await transporter.sendMail({ from, to, cc, subject: mail.subject, html: mail.html, replyTo: mail.replyTo })
      return { ok: true, to: toLabel, transport: 'smtp', id: info.messageId }
    } catch (err) {
      const error = err instanceof Error ? err.message : String(err)
      console.error(`[email:smtp] failed to=${toLabel} | ${mail.subject} | ${error}`)
      return { ok: false, to: toLabel, transport: 'smtp', error }
    }
  }

  const key = process.env.RESEND_API_KEY
  if (key) {
    const from = process.env.INQUIRY_FROM || 'Muntigunung <onboarding@resend.dev>'
    if (from.includes('@resend.dev')) {
      console.warn('[email:resend] Using the resend.dev test sender: Resend only delivers to your own account email. Verify a domain and set INQUIRY_FROM.')
    }
    try {
      const resend = new Resend(key)
      // The Resend SDK does not throw on API errors; it returns { data, error }.
      const { data, error } = await resend.emails.send({ from, to, cc, subject: mail.subject, html: mail.html, replyTo: mail.replyTo })
      if (error) {
        console.error(`[email:resend] failed to=${toLabel} | ${mail.subject} | ${error.name}: ${error.message}`)
        return { ok: false, to: toLabel, transport: 'resend', error: `${error.name}: ${error.message}` }
      }
      return { ok: true, to: toLabel, transport: 'resend', id: data?.id }
    } catch (err) {
      const error = err instanceof Error ? err.message : String(err)
      console.error(`[email:resend] failed to=${toLabel} | ${mail.subject} | ${error}`)
      return { ok: false, to: toLabel, transport: 'resend', error }
    }
  }

  console.info(`\n[email:dev] to=${toLabel} | ${mail.subject}\n`)
  return { ok: true, to: toLabel, transport: 'log' }
}

/** One readable line per email, stored in the inquiry's internal notes. */
export function deliveryLog(results: { label: string; result: MailResult }[]) {
  const stamp = new Date().toISOString().replace('T', ' ').slice(0, 16)
  return [
    `Email delivery (${stamp} UTC):`,
    ...results.map(({ label, result: r }) =>
      r.transport === 'log' && r.error
        ? `- ${label}: FAILED: ${r.error}`
        : r.transport === 'log'
        ? `- ${label}: not sent (email not configured), would go to ${r.to}`
        : r.ok
          ? `- ${label}: sent to ${r.to} via ${r.transport}`
          : `- ${label}: FAILED${r.to ? ` (${r.to})` : ''} via ${r.transport}: ${r.error}`,
    ),
  ].join('\n')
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
