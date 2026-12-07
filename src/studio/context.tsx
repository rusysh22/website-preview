'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { resolveText, type Locale } from '@/lib/l10n'
import { api } from './api'
import { format, studioMessages, type MessageKey } from './i18n'
import type { Permission, SEntity, StudioSchema, StudioUser, Text } from './types'

import { LOCALE_COOKIE, THEME_COOKIE, type Theme } from './prefs'

export { LOCALE_COOKIE, THEME_COOKIE, type Theme }

type StudioContextValue = {
  locale: Locale
  setLocale: (locale: Locale) => void
  theme: Theme
  setTheme: (theme: Theme) => void
  /** Interface text by key, with `{placeholders}`. */
  t: (key: MessageKey, values?: Record<string, string | number>) => string
  /** Resolves a config label (string or bilingual record). */
  L: (text: Text | undefined | null) => string
  schema: StudioSchema
  entity: (slug: string) => SEntity | undefined
  user: StudioUser
  permissions: Record<string, Permission> | null
  can: (slug: string, action: keyof Permission) => boolean
}

const StudioContext = createContext<StudioContextValue | null>(null)

function remember(name: string, value: string) {
  document.cookie = `${name}=${value}; path=/; max-age=31536000; samesite=lax`
}

export function StudioProvider({
  schema,
  user,
  initialLocale,
  initialTheme,
  children,
}: {
  schema: StudioSchema
  user: StudioUser
  initialLocale: Locale
  initialTheme: Theme
  children: ReactNode
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale)
  const [theme, setThemeState] = useState<Theme>(initialTheme)
  const [permissions, setPermissions] = useState<Record<string, Permission> | null>(null)

  useEffect(() => {
    api.access().then(setPermissions, () => setPermissions({}))
  }, [])

  // Switching language re-renders in place: no navigation, no reload.
  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
    remember(LOCALE_COOKIE, next)
    document.documentElement.lang = next
  }, [])

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next)
    remember(THEME_COOKIE, next)
    document.documentElement.dataset.theme = next
  }, [])

  const value = useMemo<StudioContextValue>(() => {
    const dict = studioMessages[locale]
    return {
      locale,
      setLocale,
      theme,
      setTheme,
      t: (key, values) => format(dict[key], values),
      L: (text) => resolveText(text, locale),
      schema,
      entity: (slug) => schema.entities[slug],
      user,
      permissions,
      // Until /api/access answers, only reading is assumed; the server enforces everything anyway.
      can: (slug, action) => (permissions ? Boolean(permissions[slug]?.[action]) : action === 'read'),
    }
  }, [locale, setLocale, theme, setTheme, schema, user, permissions])

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>
}

export function useStudio() {
  const ctx = useContext(StudioContext)
  if (!ctx) throw new Error('useStudio must be used inside <StudioProvider>')
  return ctx
}

/** Sets the browser tab title in the active language. */
export function useTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · Muntigunung Studio` : 'Muntigunung Studio'
  }, [title])
}
