import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import React from 'react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { QuoteProvider } from '@/components/quote/MiniCart'
import { getCategories, getEnterprises, getProducts, getSiteSettings, toEnterpriseLite } from '@/lib/catalog'
import './globals.css'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
})

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'Muntigunung · Handmade in the hills of Bali', template: '%s · Muntigunung' },
  description:
    'Batik, hammocks, whole foods and treks from four community social enterprises in North-East Bali. Build a quote list and send one request.',
  icons: { icon: [{ url: '/icon.png', type: 'image/png' }], shortcut: '/favicon.ico', apple: '/icon.png' },
  openGraph: { siteName: 'Muntigunung', type: 'website' },
}

export const viewport: Viewport = { themeColor: '#8B2329' }

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, enterprises, categories, products] = await Promise.all([
    getSiteSettings(),
    getEnterprises(),
    getCategories(),
    getProducts(),
  ])
  const ents = enterprises.map(toEnterpriseLite)

  return (
    <html lang="en" className={jakarta.variable}>
      <body className="min-h-dvh font-sans">
        <a href="#main" className="sr-only z-[70] rounded-full bg-maroon px-5 py-3 text-sand focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
          Skip to content
        </a>
        <Header announcement={settings.announcement} enterprises={ents} categories={categories} products={products} />
        <main id="main">{children}</main>
        <Footer settings={settings} enterprises={ents} />
        <QuoteProvider />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: 'Muntigunung Community Social Enterprise',
              legalName: 'PT Munti Cahaya Sejahtera',
              url: process.env.NEXT_PUBLIC_SITE_URL || 'https://muntigunung.com',
              logo: '/logo.png',
              email: settings.generalEmail,
              address: { '@type': 'PostalAddress', streetAddress: 'Jl. Danau Poso 57', addressLocality: 'Sanur, Denpasar', addressRegion: 'Bali', addressCountry: 'ID' },
            }),
          }}
        />
      </body>
    </html>
  )
}
