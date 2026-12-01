import Link from 'next/link'
import { Emblem } from '@/components/ui/Emblem'

export default function NotFound() {
  return (
    <div className="container-x flex flex-col items-center py-24 text-center">
      <Emblem className="h-20 w-auto text-maroon" />
      <h1 className="h-section mt-8">This path leads off the map</h1>
      <p className="lead mt-4 max-w-md">The page you’re looking for has moved or no longer exists. Old links from mas.muntigunung.com now live here too.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">Go home</Link>
        <Link href="/shop" className="btn-light">Browse the catalogue</Link>
      </div>
    </div>
  )
}
