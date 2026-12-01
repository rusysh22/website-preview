'use client'

import Link from 'next/link'
import { useEffect } from 'react'

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error])
  return (
    <div className="container-x flex flex-col items-center py-24 text-center">
      <h1 className="h-section">We couldn’t load this page</h1>
      <p className="lead mt-4 max-w-md">Please try again. If it keeps happening, contact us and we’ll help right away.</p>
      <div className="mt-8 flex gap-3">
        <button onClick={reset} className="btn-primary">Try again</button>
        <Link href="/contact" className="btn-light">Contact us</Link>
      </div>
    </div>
  )
}
