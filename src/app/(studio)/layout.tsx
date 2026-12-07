import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import { cookies } from 'next/headers'
import type { ReactNode } from 'react'
import { defaultLocale, isLocale } from '@/lib/l10n'
import { LOCALE_COOKIE, THEME_COOKIE } from '@/studio/prefs'
import './studio.css'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Muntigunung Studio',
  robots: { index: false, follow: false },
  icons: { icon: [{ url: '/icon.png', type: 'image/png' }], shortcut: '/favicon.ico', apple: '/icon.png' },
}

export const viewport: Viewport = { themeColor: '#5c1418' }

/** Separate root layout for the Studio: language and theme come from cookies, so the first paint is already right. */
export default async function StudioRootLayout({ children }: { children: ReactNode }) {
  const store = await cookies()
  const locale = store.get(LOCALE_COOKIE)?.value
  const theme = store.get(THEME_COOKIE)?.value === 'dark' ? 'dark' : 'light'
  return (
    <html lang={isLocale(locale) ? locale : defaultLocale} data-theme={theme} className={jakarta.variable} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}
