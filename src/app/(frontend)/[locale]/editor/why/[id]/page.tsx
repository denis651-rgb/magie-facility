import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import { isActiveAdmin } from '@/access/roles'
import { isLocale } from '@/i18n/config'
import WhyChooseUsPage from '@/components/why-choose-us/WhyChooseUsPage'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Edición visual · MAGIE', robots: {index: false, follow: false} }

export default async function VisualWhyPage({params}: {params: Promise<{locale: string; id: string}>}) {
  const {locale, id} = await params
  if (!isLocale(locale) || !/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) notFound()
  const payload = await getPayload({config})
  const {user} = await payload.auth({headers: await headers()})
  if (!isActiveAdmin(user)) notFound()
  const page = await payload.findByID({
    collection: 'pages', id: Number(id), locale, fallbackLocale: false, draft: true,
    depth: 0, user, overrideAccess: false, disableErrors: true,
  })
  if (!page || page.pageDesign !== 'why-choose-us') notFound()
  return <WhyChooseUsPage page={page} locale={locale} visualEditor />
}
