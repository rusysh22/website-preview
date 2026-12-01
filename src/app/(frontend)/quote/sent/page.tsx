import type { Metadata } from 'next'
import { SentPage } from '@/components/quote/QuoteViews'

export const metadata: Metadata = { title: 'Request sent', robots: { index: false } }

export default function QuoteSentPage() {
  return (
    <div className="container-x pt-10 pb-10">
      <SentPage />
    </div>
  )
}
