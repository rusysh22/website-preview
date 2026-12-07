import 'server-only'
import { cache } from 'react'
import { cookies, headers } from 'next/headers'
import { defaultLocale, isLocale, type Locale } from '@/lib/l10n'
import { getPayloadClient } from '@/lib/catalog'
import { LOCALE_COOKIE, THEME_COOKIE, type Theme } from '@/studio/prefs'

/** Signed-in Payload user for the current request (null when signed out). */
export const getStudioSession = cache(async () => {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  return { payload, user }
})

export async function getStudioPrefs(): Promise<{ locale: Locale; theme: Theme }> {
  const store = await cookies()
  const locale = store.get(LOCALE_COOKIE)?.value
  return {
    locale: isLocale(locale) ? locale : defaultLocale,
    theme: store.get(THEME_COOKIE)?.value === 'dark' ? 'dark' : 'light',
  }
}
