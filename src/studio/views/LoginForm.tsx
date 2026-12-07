'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { LogIn } from 'lucide-react'
import { locales, type Locale } from '@/lib/l10n'
import { api } from '../api'
import { LOCALE_COOKIE } from '../prefs'
import { format, studioMessages, type MessageKey } from '../i18n'
import { Button, cx, Notice, Spinner } from '../ui/core'

/** Sign-in screen; has its own small language switch (no StudioProvider before login). */
export function LoginForm({ initialLocale, next }: { initialLocale: Locale; next: string }) {
  const router = useRouter()
  const [locale, setLocale] = useState(initialLocale)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const t = (key: MessageKey) => format(studioMessages[locale][key])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(false)
    try {
      await api.login(email, password)
      router.replace(next)
      router.refresh()
    } catch {
      setError(true)
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex size-11 items-center justify-center rounded-xl border bg-white p-1 shadow-xs">
              <Image src="/mark.png" alt="" width={40} height={40} className="size-9 object-contain" priority />
            </span>
            <span className="text-base font-bold">
              Muntigunung <span className="font-medium text-muted-foreground">{t('studio')}</span>
            </span>
          </div>
          <div role="group" aria-label={t('language')} className="inline-flex rounded-md bg-muted p-0.5">
            {locales.map((code) => (
              <button
                key={code}
                type="button"
                lang={code}
                aria-pressed={locale === code}
                onClick={() => {
                  setLocale(code)
                  document.cookie = `${LOCALE_COOKIE}=${code}; path=/; max-age=31536000; samesite=lax`
                  document.documentElement.lang = code
                }}
                className={cx(
                  'h-7 min-w-9 rounded px-2 text-xs font-bold uppercase',
                  locale === code ? 'bg-surface text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {code}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={submit} className="space-y-5 rounded-xl border bg-surface p-6 shadow-sm">
          <div className="space-y-1">
            <h1 className="text-xl font-semibold">{t('signInTitle')}</h1>
            <p className="text-sm text-muted-foreground">{t('signInIntro')}</p>
          </div>
          {error && <Notice tone="danger">{t('signInFailed')}</Notice>}
          <div className="space-y-1.5">
            <label htmlFor="login-email" className="text-sm font-medium">
              {t('email')}
            </label>
            <input id="login-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="field-control" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="login-password" className="text-sm font-medium">
              {t('password')}
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field-control"
            />
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {busy ? <Spinner /> : <LogIn />}
            {t('signIn')}
          </Button>
        </form>
      </div>
    </div>
  )
}
