import { EntityView } from '@/studio/views/EntityView'

export default async function StudioRecordPage({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params
  return <EntityView slug={slug} id={decodeURIComponent(id)} />
}
