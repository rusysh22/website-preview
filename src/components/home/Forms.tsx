'use client'

import { useActionState, useState } from 'react'
import { CheckCircle2, Mail, MessageCircle } from 'lucide-react'
import { submitContact, submitTrekInquiry } from '@/app/(frontend)/actions'
import type { FormState } from '@/lib/validation'

const initial: FormState = { ok: false }

function Field({
  name,
  label,
  type = 'text',
  req,
  errors,
  ...rest
}: { name: string; label: string; type?: string; req?: boolean; errors?: Record<string, string> } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label} {req && <span className="text-maroon">*</span>}
      </label>
      <input id={name} name={name} type={type} required={req} className="field" aria-invalid={!!errors?.[name]} {...rest} />
      {errors?.[name] && <p className="field-error">{errors[name]}</p>}
    </div>
  )
}

const Honeypot = () => (
  <div className="hidden" aria-hidden>
    <label>Website <input name="website" tabIndex={-1} autoComplete="off" defaultValue="" /></label>
  </div>
)

function Success({ title, text, reference, onReset }: { title: string; text: string; reference?: string; onReset: () => void }) {
  return (
    <div className="flex flex-col items-center py-10 text-center" role="status">
      <span className="grid size-16 place-items-center rounded-full bg-boga/12 text-boga"><CheckCircle2 className="size-8" /></span>
      <h3 className="mt-5 text-2xl font-extrabold">{title}</h3>
      <p className="mt-2 max-w-sm text-ink-soft">{text}</p>
      {reference && <p className="mt-5 rounded-full bg-sand-2 px-4 py-2 font-mono font-bold text-maroon">{reference}</p>}
      <button onClick={onReset} className="btn-light mt-6">Send another</button>
    </div>
  )
}

export function TrekForm({ experiences, defaultExperience }: { experiences: { name: string }[]; defaultExperience?: string }) {
  const [state, action, pending] = useActionState(submitTrekInquiry, initial)
  const [size, setSize] = useState(4)
  const [key, setKey] = useState(0)
  const errors = state.fieldErrors

  if (state.ok && state.reference)
    return (
      <Success
        title="Inquiry sent"
        text="The Munti Lelana team will confirm availability and your pickup time, usually within one working day."
        reference={state.reference}
        onReset={() => setKey((k) => k + 1)}
      />
    )

  return (
    <form key={key} action={action} className="space-y-5" noValidate>
      <div>
        <p className="field-label">Experience <span className="text-maroon">*</span></p>
        <div className="grid gap-2 sm:grid-cols-3">
          {experiences.map((x, i) => (
            <label key={x.name} className="relative cursor-pointer">
              <input type="radio" name="experience" value={x.name} defaultChecked={defaultExperience ? x.name === defaultExperience : i === 0} className="peer sr-only" />
              <span className="flex min-h-12 items-center justify-center rounded-2xl border border-sand-3 bg-white px-3 text-center text-sm font-semibold transition peer-checked:border-lelana peer-checked:bg-lelana peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-gold/30">
                {x.name}
              </span>
            </label>
          ))}
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="date" label="Preferred date" type="date" req errors={errors} min={new Date().toISOString().slice(0, 10)} />
        <div>
          <label htmlFor="pickupArea" className="field-label">Pickup area</label>
          <select id="pickupArea" name="pickupArea" className="field cursor-pointer">
            {['South Bali', 'Ubud', 'North Bali', 'East Bali / Amed'].map((a) => <option key={a}>{a}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="groupSize" className="field-label">Group size: <b className="text-lelana">{size}{size >= 10 ? '+' : ''} people</b></label>
        <input id="groupSize" name="groupSize" type="range" min={2} max={10} value={size} onChange={(e) => setSize(+e.target.value)} className="h-11 w-full cursor-pointer accent-[#C8622A]" />
        <div className="flex justify-between text-xs text-ink-soft"><span>2</span><span>10+ (larger groups on request)</span></div>
      </div>
      <Field name="hotel" label="Hotel or villa" errors={errors} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field name="name" label="Full name" req autoComplete="name" errors={errors} />
        <Field name="email" label="Email" type="email" req autoComplete="email" errors={errors} />
        <Field name="whatsapp" label="WhatsApp" type="tel" autoComplete="tel" placeholder="+62 …" errors={errors} />
        <Field name="country" label="Country" autoComplete="country-name" errors={errors} />
      </div>
      <div>
        <label htmlFor="notes" className="field-label">Notes</label>
        <textarea id="notes" name="notes" rows={3} className="field" placeholder="Ages, fitness, dietary needs…" />
      </div>
      <Honeypot />
      {state.error && <p role="alert" className="rounded-xl bg-maroon-50 p-3 text-sm font-medium text-maroon">{state.error}</p>}
      <button disabled={pending} className="btn h-14 w-full bg-lelana text-base text-white hover:brightness-95">
        {pending ? 'Sending…' : 'Send group inquiry'}
      </button>
      <p className="text-center text-[13px] text-ink-soft">Groups of 2 to 10 guests. Not recommended for children under 10.</p>
    </form>
  )
}

type Route = { slug: string; name: string; kind: string; color: string; teamName: string; whatsapp: string; email: string; blurb: string }

export function ContactRouter({ routes }: { routes: Route[] }) {
  const [sel, setSel] = useState(routes[0]?.slug)
  const [state, action, pending] = useActionState(submitContact, initial)
  const [key, setKey] = useState(0)
  const r = routes.find((x) => x.slug === sel) || routes[0]
  const errors = state.fieldErrors

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr]">
      <fieldset>
        <legend className="mb-4 text-lg font-extrabold">What do you need?</legend>
        <div className="space-y-3">
          {routes.map((x) => (
            <label key={x.slug} className="block cursor-pointer">
              <input type="radio" name="route" checked={sel === x.slug} onChange={() => setSel(x.slug)} className="peer sr-only" />
              <span
                className="flex items-center gap-4 rounded-[20px] border-2 border-transparent bg-white p-5 shadow-[var(--shadow-soft)] transition peer-focus-visible:ring-4 peer-focus-visible:ring-gold/30"
                style={sel === x.slug ? { borderColor: x.color } : undefined}
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl text-lg font-extrabold text-white" style={{ background: x.color }}>
                  {x.name.replace('Munti ', '')[0]}
                </span>
                <span className="flex-1">
                  <span className="block font-bold">{x.kind}</span>
                  <span className="block text-sm text-ink-soft">{x.blurb}</span>
                </span>
                <span className={`size-5 rounded-full border-2 ${sel === x.slug ? 'border-[6px]' : 'border-sand-3'}`} style={sel === x.slug ? { borderColor: x.color } : undefined} />
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="card p-6 sm:p-8">
        <div className="mb-6 rounded-2xl p-5 text-white" style={{ background: r.color }}>
          <p className="text-sm text-white/80">Your message goes to</p>
          <p className="mt-0.5 text-xl font-extrabold">{r.teamName}</p>
          <div className="mt-3 flex flex-col gap-1.5 text-sm text-white/90 sm:flex-row sm:gap-5">
            <span className="flex items-center gap-2"><MessageCircle className="size-4" /> {r.whatsapp}</span>
            <span className="flex items-center gap-2"><Mail className="size-4" /> {r.email}</span>
          </div>
        </div>
        {state.ok && state.reference ? (
          <Success title="Message sent" text={`${r.name} will get back to you shortly.`} reference={state.reference} onReset={() => setKey((k) => k + 1)} />
        ) : (
          <form key={key} action={action} className="space-y-5" noValidate>
            <input type="hidden" name="topic" value={r.slug} />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field name="name" label="Full name" req autoComplete="name" errors={errors} />
              <Field name="company" label="Company or hotel" autoComplete="organization" errors={errors} />
              <Field name="email" label="Email" type="email" req autoComplete="email" errors={errors} />
              <Field name="whatsapp" label="WhatsApp" type="tel" autoComplete="tel" errors={errors} />
            </div>
            <div>
              <label htmlFor="msg" className="field-label">Message <span className="text-maroon">*</span></label>
              <textarea id="msg" name="notes" rows={5} required className="field" aria-invalid={!!errors?.notes} />
              {errors?.notes && <p className="field-error">{errors.notes}</p>}
            </div>
            <Honeypot />
            {state.error && <p role="alert" className="rounded-xl bg-maroon-50 p-3 text-sm font-medium text-maroon">{state.error}</p>}
            <button disabled={pending} className="btn h-14 w-full text-base text-white hover:brightness-95" style={{ background: r.color }}>
              {pending ? 'Sending…' : `Send to ${r.name}`}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
