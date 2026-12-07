import type { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import { StudioProvider } from '@/studio/context'
import { buildStudioSchema } from '@/studio/schema'
import { AppShell } from '@/studio/shell/AppShell'
import { getStudioPrefs, getStudioSession } from '../session'

export const dynamic = 'force-dynamic'

export default async function StudioAppLayout({ children }: { children: ReactNode }) {
  const { payload, user } = await getStudioSession()
  if (!user) redirect('/studio/login')
  const { locale, theme } = await getStudioPrefs()
  const schema = buildStudioSchema(payload.config)
  const u = user as unknown as { id: string | number; name?: string; email: string; role?: string }
  return (
    <StudioProvider schema={schema} user={{ id: u.id, name: u.name ?? '', email: u.email, role: u.role ?? 'editor' }} initialLocale={locale} initialTheme={theme}>
      <AppShell>{children}</AppShell>
    </StudioProvider>
  )
}
