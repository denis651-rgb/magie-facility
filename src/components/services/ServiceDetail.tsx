import type { Locale } from '@/i18n/config'
import { notFound } from 'next/navigation'
import { publicCatalogPath } from '@/lib/public-pages'
import { companyContact, publicService } from '@/lib/public-services'
import ServiceDetailView from './ServiceDetailView'
export default async function ServiceDetail({
  slug,
  locale,
}: {
  slug: string
  locale: Locale
}) {
  const [service, company, catalogPath] = await Promise.all([
    publicService(slug, locale),
    companyContact(),
    publicCatalogPath(locale),
  ])
  if (!service) notFound()
  return <ServiceDetailView {...{ service, company, catalogPath, locale }} />
}
