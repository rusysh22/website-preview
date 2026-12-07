import { EntityView } from '@/studio/views/EntityView'

export default async function StudioEntityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <EntityView slug={slug} />
}
