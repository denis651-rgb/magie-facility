import type { Locale } from '@/i18n/config'
import type { Page } from '@/payload-types'
import { portfolioCopy } from '@/components/portfolio/copy'
export function projectCardLabels(
  locale: Locale,
  content?: Page['projectsContent'],
) {
  const t = portfolioCopy[locale]
  return {
    servicesLabel: content?.servicesLabel || t.projectServices,
    projectContactLabel: content?.projectContactLabel || t.projectContact,
    projectQuoteMessage: content?.projectQuoteMessage || t.projectQuote,
    relatedMediaLabel: content?.relatedMediaLabel || t.relatedMedia,
    openPhotoLabel: content?.openPhotoLabel || t.openPhoto,
  }
}
export function safeExternalLink(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password
      ? url.href
      : undefined
  } catch {
    return undefined
  }
}
