import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  // Keep the SSR/compute bundle lean (Amplify/OpenNext enforces a 250 MB limit).
  // Exclude local media storage, dev caches, and non-runtime project files.
  outputFileTracingExcludes: {
    '*': [
      './.git/**',
      './.next/cache/**',
      './.next/dev/**',
      './.amplify/**',
      './.local/**',
      './media/**',
      './catalog-media/**',
      './projects-media/**',
      './docs/**',
      './tests/**',
      './scripts/**',
      './page-structures/**',
      './public/videos/**',
      './*.md',
      './tsconfig.tsbuildinfo',
    ],
  },
  images: {
    localPatterns: [
      {
        pathname: '/media/paginas/*',
      },
      {
        pathname: '/api/media/file/**',
      },
    ],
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
