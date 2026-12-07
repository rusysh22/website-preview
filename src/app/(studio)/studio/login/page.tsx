import { redirect } from 'next/navigation'
import { LoginForm } from '@/studio/views/LoginForm'
import { getStudioPrefs, getStudioSession } from '../session'

export const dynamic = 'force-dynamic'

/** Only same-site Studio paths are allowed as the return target. */
const safeNext = (value: string | string[] | undefined) =>
  typeof value === 'string' && value.startsWith('/studio') && !value.startsWith('//') ? value : '/studio'

export default async function StudioLoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const next = safeNext((await searchParams).next)
  const { user } = await getStudioSession()
  if (user) redirect(next)
  const { locale } = await getStudioPrefs()
  return <LoginForm initialLocale={locale} next={next} />
}
