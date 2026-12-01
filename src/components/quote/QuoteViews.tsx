'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState, useSyncExternalStore, useTransition } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardList, Lock, Mail, Pencil, Trash2 } from 'lucide-react'
import { groupByEnterprise, totalUnits, useQuote, type QuoteItem } from '@/lib/quote-store'
import { submitQuote } from '@/app/(frontend)/actions'
import type { FormState } from '@/lib/validation'
import { QtyStepper } from './MiniCart'

function useHydrated() {
  return useSyncExternalStore(
    (cb) => useQuote.persist.onFinishHydration(cb),
    () => useQuote.persist.hasHydrated(),
    () => false,
  )
}

const noopSubscribe = () => () => {}
function useSessionItem(key: string) {
  return useSyncExternalStore(noopSubscribe, () => sessionStorage.getItem(key), () => null)
}

function Empty() {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <span className="mx-auto grid size-20 place-items-center rounded-full bg-sand-2 text-maroon">
        <ClipboardList className="size-8" />
      </span>
      <h2 className="mt-6 text-2xl font-extrabold">Your quote list is empty</h2>
      <p className="mt-3 text-ink-soft">Add products from any enterprise and we’ll prepare one quote for all of them. No payment, no commitment.</p>
      <div className="mt-7 flex justify-center gap-3">
        <Link href="/shop" className="btn-primary">Browse the catalogue</Link>
        <Link href="/business" className="btn-light">Starter sets</Link>
      </div>
    </div>
  )
}

function Summary({ items, children }: { items: QuoteItem[]; children?: React.ReactNode }) {
  const groups = groupByEnterprise(items)
  const below = items.filter((i) => i.moq && i.qty < i.moq).length
  return (
    <div className="card p-6">
      <h2 className="text-lg font-extrabold">Summary</h2>
      <p className="mt-1 text-sm text-ink-soft">
        {items.length} item{items.length === 1 ? '' : 's'} · {totalUnits(items).toLocaleString()} units · {groups.length} team{groups.length === 1 ? '' : 's'}
      </p>
      <ul className="mt-5 space-y-2.5 border-y border-sand-3 py-4">
        {groups.map((g) => (
          <li key={g.enterprise.slug} className="flex items-center justify-between text-[15px]">
            <span className="flex items-center gap-2 font-semibold">
              <span className="size-2.5 rounded-full" style={{ background: g.enterprise.color }} /> {g.enterprise.name}
            </span>
            <span className="text-ink-soft">{g.items.length} item{g.items.length === 1 ? '' : 's'}</span>
          </li>
        ))}
      </ul>
      {below > 0 && (
        <p className="mt-4 rounded-xl bg-lelana/10 p-3 text-[13px] leading-snug text-lelana">
          {below} item{below === 1 ? ' is' : 's are'} below the wholesale minimum and will be quoted at retail price.
        </p>
      )}
      <div className="mt-4 flex items-start gap-2 text-[13px] text-ink-soft">
        <Mail className="mt-0.5 size-4 shrink-0" />
        Your request is split so each team receives only its part, and they reply with prices and lead times.
      </div>
      {children && <div className="mt-6">{children}</div>}
    </div>
  )
}

export function QuoteListPage() {
  const hydrated = useHydrated()
  const { items, setQty, remove, clear } = useQuote()
  if (!hydrated) return <div className="h-80 animate-pulse rounded-[24px] bg-sand-2" />
  if (!items.length) return <Empty />
  const groups = groupByEnterprise(items)
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
      <div className="space-y-8">
        {groups.map((g) => (
          <section key={g.enterprise.slug} className="card overflow-hidden">
            <header className="flex items-center justify-between px-5 py-4 text-white sm:px-6" style={{ background: g.enterprise.color }}>
              <h2 className="font-extrabold">{g.enterprise.name}</h2>
              <span className="text-sm text-white/80">{g.items.length} item{g.items.length === 1 ? '' : 's'}</span>
            </header>
            <ul className="divide-y divide-sand-3">
              {g.items.map((i) => (
                <li key={i.key} className="flex gap-4 p-4 sm:p-6">
                  <Link href={`/product/${i.slug}`} className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-sand-2 sm:size-28">
                    {i.image && <Image src={i.image} alt="" fill sizes="112px" className="object-cover" />}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <Link href={`/product/${i.slug}`} className="font-bold hover:underline">{i.name}</Link>
                      <p className="mt-1 text-sm text-ink-soft">Code {i.code}</p>
                      {(i.variant || i.finish) && <p className="mt-0.5 text-sm text-ink-soft">{[i.variant, i.finish].filter(Boolean).join(' · ')}</p>}
                      {i.moq ? (
                        i.qty < i.moq ? (
                          <p className="mt-2 text-[13px] font-medium text-lelana">Below wholesale minimum of {i.moq} {i.unit} · retail pricing</p>
                        ) : (
                          <p className="mt-2 text-[13px] font-medium text-boga">Wholesale pricing applies</p>
                        )
                      ) : null}
                    </div>
                    <div className="flex items-center gap-2">
                      <QtyStepper size="sm" value={i.qty} onChange={(n) => setQty(i.key, n)} label={`Quantity for ${i.name}`} />
                      <span className="w-10 text-xs text-ink-soft">{i.unit}</span>
                      <button onClick={() => remove(i.key)} className="grid size-10 place-items-center rounded-full text-ink-soft hover:bg-sand-2 hover:text-maroon" aria-label={`Remove ${i.name}`}>
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <div className="flex flex-wrap justify-between gap-3">
          <Link href="/shop" className="btn-ghost"><ArrowLeft className="size-4" /> Continue browsing</Link>
          <button onClick={() => confirm('Remove all items from your quote list?') && clear()} className="btn-ghost text-ink-soft">Clear list</button>
        </div>
      </div>
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <Summary items={items}>
          <Link href="/quote/request" className="btn-primary h-14 w-full text-base">
            Continue to request <ArrowRight className="size-4" />
          </Link>
        </Summary>
      </aside>
    </div>
  )
}

const PURPOSES = ['Hotel or resort', 'Corporate gifts', 'Retail or stockist', 'Custom production', 'Other']
type Buyer = { name: string; company: string; email: string; whatsapp: string; country: string; purpose: string; neededBy: string; notes: string; website: string }
const emptyBuyer: Buyer = { name: '', company: '', email: '', whatsapp: '', country: 'Indonesia', purpose: '', neededBy: '', notes: '', website: '' }

export function RequestPage() {
  const hydrated = useHydrated()
  const items = useQuote((s) => s.items)
  const clear = useQuote((s) => s.clear)
  const router = useRouter()
  const [step, setStep] = useState<1 | 2>(1)
  // Prefill from the last request in this tab (only rendered after hydration, so no SSR mismatch)
  const [buyer, setBuyer] = useState<Buyer>(() =>
    typeof window === 'undefined' ? emptyBuyer : { ...emptyBuyer, ...JSON.parse(sessionStorage.getItem('mg-buyer') || '{}') },
  )
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [state, setState] = useState<FormState | null>(null)
  const [pending, start] = useTransition()

  if (!hydrated) return <div className="h-96 animate-pulse rounded-[24px] bg-sand-2" />
  if (!items.length) return <Empty />

  const set = (k: keyof Buyer) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setBuyer((b) => ({ ...b, [k]: e.target.value }))

  const validate = () => {
    const e: Record<string, string> = {}
    if (buyer.name.trim().length < 2) e.name = 'Please enter your name'
    if (!/^\S+@\S+\.\S+$/.test(buyer.email.trim())) e.email = 'Please enter a valid email'
    if (buyer.whatsapp && !/^[+()\d\s-]*$/.test(buyer.whatsapp)) e.whatsapp = 'Use digits, spaces and + only'
    setErrors(e)
    return !Object.keys(e).length
  }

  const submit = () =>
    start(async () => {
      const res = await submitQuote({
        ...buyer,
        items: items.map((i) => ({ productId: i.productId, variant: i.variant, finish: i.finish, qty: i.qty })),
      })
      setState(res)
      if (res.ok) {
        sessionStorage.setItem('mg-last-quote', JSON.stringify({ reference: res.reference, routed: res.routed, email: buyer.email }))
        sessionStorage.setItem('mg-buyer', JSON.stringify({ ...buyer, notes: '', neededBy: '' }))
        clear()
        router.push('/quote/sent')
      } else if (res.fieldErrors) {
        setErrors(res.fieldErrors)
        setStep(1)
      }
    })

  const F = ({ k, label, type = 'text', req = false, auto, placeholder }: { k: keyof Buyer; label: string; type?: string; req?: boolean; auto?: string; placeholder?: string }) => (
    <div>
      <label htmlFor={k} className="field-label">
        {label} {req && <span className="text-maroon">*</span>}
      </label>
      <input id={k} type={type} value={buyer[k]} onChange={set(k)} autoComplete={auto} placeholder={placeholder} className="field" aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `${k}-err` : undefined} />
      {errors[k] && <p id={`${k}-err`} className="field-error">{errors[k]}</p>}
    </div>
  )

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_400px]">
      <div>
        <ol className="mb-8 flex items-center gap-3 text-sm font-semibold">
          {['Your details', 'Review & send'].map((l, i) => (
            <li key={l} className="flex items-center gap-3">
              {i > 0 && <span className="h-px w-8 bg-sand-3 sm:w-14" />}
              <span className={`grid size-8 place-items-center rounded-full ${step > i ? 'bg-maroon text-sand' : 'bg-sand-2 text-ink-soft'}`}>{i + 1}</span>
              <span className={step > i ? '' : 'text-ink-soft'}>{l}</span>
            </li>
          ))}
        </ol>

        {step === 1 ? (
          <form
            className="card space-y-5 p-6 sm:p-8"
            onSubmit={(e) => {
              e.preventDefault()
              if (validate()) {
                setStep(2)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }
            }}
            noValidate
          >
            <h2 className="text-xl font-extrabold">Who should we send the quote to?</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {F({ k: 'name', label: 'Full name', req: true, auto: 'name' })}
              {F({ k: 'company', label: 'Company or hotel', auto: 'organization' })}
              {F({ k: 'email', label: 'Email', type: 'email', req: true, auto: 'email' })}
              {F({ k: 'whatsapp', label: 'WhatsApp', type: 'tel', auto: 'tel', placeholder: '+62 …' })}
              {F({ k: 'country', label: 'Country', auto: 'country-name' })}
              <div>
                <label htmlFor="purpose" className="field-label">What is it for?</label>
                <select id="purpose" value={buyer.purpose} onChange={set('purpose')} className="field cursor-pointer">
                  <option value="">Choose…</option>
                  {PURPOSES.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
              {F({ k: 'neededBy', label: 'Needed by', type: 'date' })}
            </div>
            <div>
              <label htmlFor="notes" className="field-label">Notes</label>
              <textarea id="notes" rows={4} value={buyer.notes} onChange={set('notes')} className="field" placeholder="Logo, packaging, delivery address, anything we should know" />
            </div>
            <div className="hidden" aria-hidden>
              <label>Website <input tabIndex={-1} autoComplete="off" value={buyer.website} onChange={set('website')} /></label>
            </div>
            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-between">
              <Link href="/quote" className="btn-ghost"><ArrowLeft className="size-4" /> Back to quote list</Link>
              <button className="btn-primary h-13 px-8">Review request <ArrowRight className="size-4" /></button>
            </div>
          </form>
        ) : (
          <div className="card space-y-6 p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-xl font-extrabold">Review your request</h2>
              <button onClick={() => setStep(1)} className="btn-ghost min-h-10 px-3 text-sm"><Pencil className="size-3.5" /> Edit details</button>
            </div>
            <dl className="grid gap-x-8 gap-y-3 rounded-2xl bg-sand p-5 text-[15px] sm:grid-cols-2">
              {(
                [
                  ['Name', buyer.name], ['Company', buyer.company], ['Email', buyer.email], ['WhatsApp', buyer.whatsapp],
                  ['Country', buyer.country], ['Purpose', buyer.purpose], ['Needed by', buyer.neededBy],
                ] as const
              ).filter(([, v]) => v).map(([k, v]) => (
                <div key={k}><dt className="text-xs font-semibold text-ink-soft">{k}</dt><dd className="font-semibold break-words">{v}</dd></div>
              ))}
              {buyer.notes && <div className="sm:col-span-2"><dt className="text-xs font-semibold text-ink-soft">Notes</dt><dd className="whitespace-pre-line">{buyer.notes}</dd></div>}
            </dl>
            <div>
              <h3 className="mb-3 font-bold">Items</h3>
              <ul className="divide-y divide-sand-3 rounded-2xl border border-sand-3">
                {items.map((i) => (
                  <li key={i.key} className="flex items-center gap-3 p-3">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ background: i.enterprise.color }} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold">{i.name}</span>
                      <span className="block truncate text-[13px] text-ink-soft">{[i.code, i.variant, i.finish].filter(Boolean).join(' · ')}</span>
                    </span>
                    <span className="shrink-0 text-sm font-bold">{i.qty} {i.unit}</span>
                  </li>
                ))}
              </ul>
            </div>
            {state && !state.ok && <p role="alert" className="rounded-xl bg-maroon-50 p-3 text-sm font-medium text-maroon">{state.error}</p>}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-2 text-[13px] text-ink-soft"><Lock className="size-3.5" /> No payment. Your details are only shared with the teams in this request.</p>
              <button onClick={submit} disabled={pending} className="btn-primary h-14 px-8 text-base">
                {pending ? 'Sending…' : 'Send request'} <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
        )}
      </div>
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <Summary items={items}>
          <ul className="max-h-72 space-y-3 overflow-y-auto pr-1">
            {items.map((i) => (
              <li key={i.key} className="flex items-center gap-3">
                <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-sand-2">
                  {i.image && <Image src={i.image} alt="" fill sizes="48px" className="object-cover" />}
                  <span className="absolute -top-0 -right-0 grid min-w-5 place-items-center rounded-bl-lg bg-ink px-1 text-[10px] font-bold text-white">{i.qty}</span>
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{i.name}</span>
              </li>
            ))}
          </ul>
        </Summary>
      </aside>
    </div>
  )
}

export function SentPage() {
  const raw = useSessionItem('mg-last-quote')
  const data = useMemo(
    () => (raw ? (JSON.parse(raw) as { reference: string; routed: { name: string; count: number }[]; email: string }) : null),
    [raw],
  )
  return (
    <div className="mx-auto max-w-2xl py-10 text-center">
      <span className="mx-auto grid size-20 animate-[fade-up_.5s_ease] place-items-center rounded-full bg-boga/12 text-boga">
        <CheckCircle2 className="size-10" />
      </span>
      <h1 className="h-section mt-6">Request sent. Thank you!</h1>
      {data ? (
        <>
          <p className="lead mt-4">We’ve sent a confirmation to <b className="text-ink">{data.email}</b>.</p>
          <div className="card mx-auto mt-8 max-w-md p-6 text-left">
            <p className="text-xs font-bold tracking-wider text-ink-soft uppercase">Reference</p>
            <p className="mt-1 font-mono text-2xl font-bold tracking-wide text-maroon">{data.reference}</p>
            <p className="mt-5 text-xs font-bold tracking-wider text-ink-soft uppercase">Sent to</p>
            <ul className="mt-2 space-y-1.5">
              {data.routed.map((r) => (
                <li key={r.name} className="flex justify-between text-[15px]"><span className="font-semibold">{r.name}</span><span className="text-ink-soft">{r.count} item{r.count === 1 ? '' : 's'}</span></li>
              ))}
            </ul>
          </div>
        </>
      ) : (
        <p className="lead mt-4">Your request has been received.</p>
      )}
      <div className="mx-auto mt-10 grid max-w-xl gap-4 text-left sm:grid-cols-3">
        {[
          ['1', 'Each team reviews', 'Only the items for their enterprise.'],
          ['2', 'You get a quote', 'Prices and lead times in 1–2 working days.'],
          ['3', 'Confirm & produce', 'Reply to the email or WhatsApp to confirm.'],
        ].map(([n, t, d]) => (
          <div key={n} className="rounded-2xl bg-white/70 p-4">
            <span className="text-sm font-extrabold text-gold">{n}</span>
            <p className="mt-1 font-bold">{t}</p>
            <p className="mt-1 text-sm text-ink-soft">{d}</p>
          </div>
        ))}
      </div>
      <div className="mt-10 flex justify-center gap-3">
        <Link href="/shop" className="btn-primary">Back to the shop</Link>
        <Link href="/experiences" className="btn-light">Plan a group trek</Link>
      </div>
    </div>
  )
}
