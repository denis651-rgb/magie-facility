/* THIS FILE WAS GENERATED AUTOMATICALLY BY PAYLOAD. */
/* DO NOT MODIFY IT BECAUSE IT COULD BE REWRITTEN AT ANY TIME. */
import type { Metadata } from 'next'

import config from '@payload-config'
import { RootPage, generatePageMetadata } from '@payloadcms/next/views'
import { importMap } from '../importMap'
import { getPayload } from 'payload'
import { framedBrandUrl } from '@/lib/brand-media'

type Args = {
  params: Promise<{
    segments: string[]
  }>
  searchParams: Promise<{
    [key: string]: string | string[]
  }>
}

export const generateMetadata = async ({ params, searchParams }: Args): Promise<Metadata> => {
  const payload = await getPayload({ config })
  const [metadata, { logo }] = await Promise.all([
    generatePageMetadata({ config, params, searchParams }),
    payload.findGlobal({ slug: 'company-settings', depth: 1, select: { logo: true }, overrideAccess: true }),
  ])
  return {
    ...metadata,
    title: { absolute: 'MAGIE Facility Service C&D' },
    icons: { icon: { url: framedBrandUrl(logo), type: 'image/png', sizes: '64x64' } },
  }
}

const Page = ({ params, searchParams }: Args) =>
  RootPage({ config, params, searchParams, importMap })

export default Page
