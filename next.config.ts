import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  images: {
    localPatterns: [{ pathname: '/api/media/file/**' }, { pathname: '/logo.png' }, { pathname: '/mark.png' }],
    remotePatterns: [{ protocol: 'https', hostname: '*.public.blob.vercel-storage.com' }],
    formats: ['image/avif', 'image/webp'],
  },
  // Old URLs from mas.muntigunung.com and Linktree-era pages
  async redirects() {
    return [
      { source: '/trekking-packages', destination: '/experiences', permanent: true },
      { source: '/production-visit', destination: '/experiences', permanent: true },
      { source: '/about-2', destination: '/about', permanent: true },
      { source: '/batik', destination: '/shop/batik', permanent: true },
      { source: '/handicrafts', destination: '/shop/kriya', permanent: true },
      { source: '/food', destination: '/shop/boga', permanent: true },
      { source: '/catalogue', destination: '/shop', permanent: true },
    ]
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }
    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
