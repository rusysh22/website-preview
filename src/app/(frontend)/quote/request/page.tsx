import type { Metadata } from 'next'
import { RequestPage } from '@/components/quote/QuoteViews'
import { Breadcrumbs } from '@/components/ui/Section'

export const metadata: Metadata = { title: 'Request a quote', robots: { index: false } }

export default function QuoteRequestPage() {
  return (
    <div className="container-x pt-8 pb-10">
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { href: '/quote', label: 'Quote list' }, { label: 'Request a quote' }]} />
      <h1 className="h-section mt-6 mb-8">Request a quote</h1>
      <RequestPage />
    </div>
  )
}
