'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { ChevronsLeft, ChevronsRight, ExternalLink, LayoutGrid, LogOut, Menu, Moon, Sun, Wrench, X } from 'lucide-react'
import { locales, type Locale } from '@/lib/l10n'
import { api } from '../api'
import { useStudio } from '../context'
import type { SModule } from '../types'
import { cx, toneClasses } from '../ui/core'
import { Icon } from '../ui/icons'
import { MenuItem, MenuSeparator, Popover, ToastProvider } from '../ui/overlay'

const SIDEBAR_KEY = 'mg-studio-sidebar'
const SIDEBAR_EVENT = 'mg-studio-sidebar'

/** Sidebar preference in localStorage, read without a set-state-in-effect. */
const sidebarStore = {
  subscribe(callback: () => void) {
    window.addEventListener(SIDEBAR_EVENT, callback)
    window.addEventListener('storage', callback)
    return () => {
      window.removeEventListener(SIDEBAR_EVENT, callback)
      window.removeEventListener('storage', callback)
    }
  },
  get() {
    try {
      return localStorage.getItem(SIDEBAR_KEY) === 'collapsed'
    } catch {
      return false
    }
  },
  set(collapsed: boolean) {
    try {
      localStorage.setItem(SIDEBAR_KEY, collapsed ? 'collapsed' : 'expanded')
    } catch {
      /* preference only */
    }
    window.dispatchEvent(new Event(SIDEBAR_EVENT))
  },
}
export const entityHref = (slug: string) => `/studio/${slug}`

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || '?'
  )
}

/** Module + entity whose href best matches the current path. */
function useActive() {
  const path = usePathname()
  const { schema } = useStudio()
  for (const mod of schema.modules)
    for (const slug of mod.entities) {
      const href = entityHref(slug)
      if (path === href || path.startsWith(`${href}/`)) return { module: mod, slug }
    }
  return null
}

export function LocaleSwitch({ className, tone = 'navbar' }: { className?: string; tone?: 'navbar' | 'surface' }) {
  const { locale, setLocale, t } = useStudio()
  return (
    <div role="group" aria-label={t('language')} className={cx('inline-flex rounded-md p-0.5', tone === 'navbar' ? 'bg-black/20' : 'bg-muted', className)}>
      {locales.map((code: Locale) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={locale === code}
          onClick={() => setLocale(code)}
          className={cx(
            'h-7 min-w-9 rounded px-2 text-xs font-bold uppercase transition-colors pointer-coarse:h-9',
            locale === code
              ? tone === 'navbar'
                ? 'bg-navbar-foreground text-navbar'
                : 'bg-surface text-foreground shadow-xs'
              : tone === 'navbar'
                ? 'text-navbar-muted hover:text-navbar-foreground'
                : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {code}
        </button>
      ))}
    </div>
  )
}

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme, t } = useStudio()
  const dark = theme === 'dark'
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      aria-label={t('theme')}
      aria-pressed={dark}
      title={dark ? t('light') : t('dark')}
      className={cx('inline-flex size-9 items-center justify-center rounded-md transition-colors', className)}
    >
      {dark ? <Sun aria-hidden="true" className="size-4" /> : <Moon aria-hidden="true" className="size-4" />}
    </button>
  )
}

function SidebarNav({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const { schema, L, t, can } = useStudio()
  const active = useActive()
  return (
    <nav aria-label={t('navigation')} className="space-y-5">
      {schema.modules.map((mod: SModule) => {
        const entities = mod.entities.filter((slug) => can(slug, 'read'))
        if (!entities.length) return null
        return (
          <div key={mod.id} className="space-y-1">
            {collapsed ? (
              <div className="mx-auto my-2 h-px w-6 bg-border" />
            ) : (
              <p className="flex items-center gap-2 px-3 text-[0.6875rem] font-semibold tracking-wider text-muted-foreground uppercase">
                <Icon name={mod.icon} className={cx('size-3.5', toneClasses[mod.tone].text)} />
                {L(mod.label)}
              </p>
            )}
            <ul className="space-y-0.5">
              {entities.map((slug) => {
                const entity = schema.entities[slug]
                const current = active?.slug === slug
                const label = L(entity.kind === 'global' ? entity.label.singular : entity.label.plural)
                return (
                  <li key={slug}>
                    <Link
                      href={entityHref(slug)}
                      onClick={onNavigate}
                      aria-current={current ? 'page' : undefined}
                      title={collapsed ? label : undefined}
                      className={cx(
                        'flex items-center gap-3 rounded-md text-sm transition-colors pointer-coarse:min-h-11',
                        collapsed ? 'mx-auto size-10 justify-center' : 'px-3 py-2',
                        current ? 'bg-primary font-semibold text-primary-foreground' : 'text-foreground/80 hover:bg-muted hover:text-foreground',
                      )}
                    >
                      <Icon name={entity.studio.icon} className="size-4 shrink-0" />
                      <span className={cx('truncate', collapsed && 'sr-only')}>{label}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })}
    </nav>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const { t, L, user, schema, can } = useStudio()
  const router = useRouter()
  const path = usePathname()
  const active = useActive()
  const collapsed = useSyncExternalStore(sidebarStore.subscribe, sidebarStore.get, () => false)
  const [drawer, setDrawer] = useState(false)
  const [lastPath, setLastPath] = useState(path)
  if (path !== lastPath) {
    setLastPath(path)
    setDrawer(false)
  }

  useEffect(() => {
    if (!drawer) return
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setDrawer(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [drawer])

  const toggleCollapsed = () => sidebarStore.set(!collapsed)

  async function signOut() {
    try {
      await api.logout()
    } finally {
      router.replace('/studio/login')
      router.refresh()
    }
  }

  const navbarButton =
    'inline-flex items-center justify-center rounded-md text-navbar-foreground/85 transition-colors hover:bg-navbar-hover hover:text-navbar-foreground'
  const siblings = active ? active.module.entities.filter((slug) => can(slug, 'read')) : []

  return (
    <ToastProvider closeLabel={t('close')}>
      <a href="#studio-content" className="skip-link">
        {t('skip')}
      </a>
      <header className="sticky top-0 z-40 flex h-12 items-center gap-1 bg-navbar px-2 text-navbar-foreground sm:px-3">
        <button
          type="button"
          aria-label={t('openMenu')}
          aria-expanded={drawer}
          onClick={() => setDrawer(true)}
          className={cx(navbarButton, 'size-9 lg:hidden')}
        >
          <Menu aria-hidden="true" className="size-5" />
        </button>
        <Link
          href="/studio"
          aria-label={t('apps')}
          title={t('apps')}
          aria-current={path === '/studio' ? 'page' : undefined}
          className={cx(navbarButton, 'size-9 aria-[current=page]:bg-navbar-hover')}
        >
          <LayoutGrid aria-hidden="true" className="size-5" />
        </Link>
        <Link href="/studio" className="hidden items-center gap-2 px-2 sm:flex">
          <span className="flex size-8 items-center justify-center rounded-lg bg-white p-0.5 shadow-xs">
            <Image src="/mark.png" alt="" width={28} height={28} className="size-7 object-contain" priority />
          </span>
          <span className="text-sm font-bold tracking-tight">
            Muntigunung <span className="font-medium text-navbar-muted">{t('studio')}</span>
          </span>
        </Link>
        {active && (
          <>
            <span aria-hidden="true" className="hidden h-5 w-px bg-navbar-foreground/20 sm:block" />
            <Link href={entityHref(active.module.entities[0])} className="shrink-0 px-2 text-sm font-semibold whitespace-nowrap">
              {L(active.module.label)}
            </Link>
            {siblings.length > 1 && (
              <nav aria-label={L(active.module.label)} className="hidden min-w-0 items-center gap-0.5 overflow-x-auto xl:flex">
                {siblings.map((slug) => {
                  const entity = schema.entities[slug]
                  return (
                    <Link
                      key={slug}
                      href={entityHref(slug)}
                      aria-current={active.slug === slug ? 'page' : undefined}
                      className="shrink-0 rounded-md px-2.5 py-1.5 text-sm whitespace-nowrap text-navbar-muted transition-colors hover:bg-navbar-hover hover:text-navbar-foreground aria-[current=page]:text-navbar-foreground"
                    >
                      {L(entity.kind === 'global' ? entity.label.singular : entity.label.plural)}
                    </Link>
                  )
                })}
              </nav>
            )}
          </>
        )}
        <div className="ml-auto flex items-center gap-1">
          <LocaleSwitch className="hidden sm:inline-flex" />
          <ThemeToggle className={navbarButton} />
          <Popover
            label={t('userMenu')}
            width={260}
            trigger={({ toggle, ...aria }) => (
              <button
                type="button"
                onClick={toggle}
                {...aria}
                aria-label={t('userMenu')}
                className="ml-1 flex size-8 items-center justify-center rounded-full bg-gold text-xs font-bold text-white hover:opacity-90"
              >
                {initials(user.name || user.email)}
              </button>
            )}
          >
            {(close) => (
              <>
                <div className="px-2.5 py-2">
                  <p className="truncate text-sm font-semibold">{user.name || user.email}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </div>
                <div className="px-2.5 pb-2 sm:hidden">
                  <LocaleSwitch tone="surface" />
                </div>
                <MenuSeparator />
                <MenuItem icon={<ExternalLink />} href="/">
                  {t('viewWebsite')}
                </MenuItem>
                {user.role === 'admin' && (
                  <MenuItem icon={<Wrench />} href="/admin">
                    {t('advancedAdmin')}
                  </MenuItem>
                )}
                <MenuSeparator />
                <MenuItem
                  icon={<LogOut />}
                  onSelect={() => {
                    close()
                    void signOut()
                  }}
                >
                  {t('signOut')}
                </MenuItem>
              </>
            )}
          </Popover>
        </div>
      </header>

      <div className="flex min-h-[calc(100dvh-3rem)]">
        <aside
          className={cx(
            'sticky top-12 hidden h-[calc(100dvh-3rem)] shrink-0 flex-col border-r bg-surface transition-[width] duration-200 lg:flex',
            collapsed ? 'w-16' : 'w-60',
          )}
        >
          <div className="scroll-thin flex-1 overflow-y-auto px-2 py-4">
            <SidebarNav collapsed={collapsed} />
          </div>
          <div className="border-t p-2">
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label={collapsed ? t('expand') : t('collapse')}
              title={collapsed ? t('expand') : t('collapse')}
              className={cx(
                'flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground',
                collapsed && 'justify-center px-0',
              )}
            >
              {collapsed ? (
                <ChevronsRight aria-hidden="true" className="size-4" />
              ) : (
                <>
                  <ChevronsLeft aria-hidden="true" className="size-4" />
                  <span>{t('collapse')}</span>
                </>
              )}
            </button>
          </div>
        </aside>
        <main id="studio-content" tabIndex={-1} className="min-w-0 flex-1 focus-visible:outline-none">
          {children}
        </main>
      </div>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label={t('close')} tabIndex={-1} onClick={() => setDrawer(false)} className="absolute inset-0 bg-[var(--overlay)]" />
          <div role="dialog" aria-modal="true" aria-label={t('navigation')} className="animate-slide absolute inset-y-0 left-0 flex w-[min(20rem,86vw)] flex-col bg-surface shadow-lg">
            <div className="flex h-12 items-center justify-between border-b px-4">
              <Link href="/studio" className="text-sm font-bold">
                Muntigunung <span className="font-medium text-muted-foreground">{t('studio')}</span>
              </Link>
              <button type="button" aria-label={t('close')} onClick={() => setDrawer(false)} className="inline-flex size-9 items-center justify-center rounded-md hover:bg-muted">
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>
            <div className="scroll-thin flex-1 overflow-y-auto px-2 py-4">
              <SidebarNav collapsed={false} onNavigate={() => setDrawer(false)} />
            </div>
            <div className="flex items-center gap-2 border-t p-3">
              <LocaleSwitch tone="surface" />
              <ThemeToggle className="hover:bg-muted" />
              <button type="button" onClick={() => void signOut()} className="ml-auto inline-flex min-h-9 items-center gap-2 rounded-md px-2.5 text-sm hover:bg-muted">
                <LogOut aria-hidden="true" className="size-4" />
                {t('signOut')}
              </button>
            </div>
          </div>
        </div>
      )}
    </ToastProvider>
  )
}
