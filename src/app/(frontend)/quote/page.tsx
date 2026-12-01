import type { Metadata } from 'next'
import { QuoteListPage } from '@/components/quote/QuoteViews'
import { Breadcrumbs } from '@/components/ui/Section'

export const metadata: Metadata = { title: 'Quote list', robots: { index: false } }

export default function QuotePage() {
  return (
    <div className="container-x pt-8 pb-10">
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Quote list' }]} />
      <h1 className="h-section mt-6 mb-8">Your quote list</h1>
      <QuoteListPage />
    </div>
  )
}
