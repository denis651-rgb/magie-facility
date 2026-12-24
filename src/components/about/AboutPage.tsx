import type {Locale} from '@/i18n/config'
import type {Page} from '@/payload-types'
import {getPayload} from 'payload'
import config from '@payload-config'
import {publicMessages} from '@/i18n/public-messages'
import {contactSegments} from '@/lib/menu-routes'
import {buildWhatsAppUrl} from '@/lib/whatsapp'
import {RichText} from '@payloadcms/richtext-lexical/react'
import {convertLexicalToPlaintext} from '@payloadcms/richtext-lexical/plaintext'
import AboutPageView from './AboutPageView'
import AboutVisualFrame from '@/components/visual-editor/AboutVisualFrame'
import PageTypographyScope from '@/components/layout/PageTypographyScope'

export default async function AboutPage({page,locale,visualEditor=false}: {page:Page; locale:Locale; visualEditor?:boolean}) {
  const t = publicMessages[locale]
  const payload = await getPayload({ config });
  const [company, settings] = await Promise.all([
    payload.findGlobal({
      slug: "company-settings",
      locale,
      fallbackLocale: false,
      overrideAccess: true,
      depth: 0,
    }),
    payload.findGlobal({
      slug: "site-settings",
      locale,
      fallbackLocale: false,
      overrideAccess: true,
      depth: 0,
    }),
  ]);
  const phone = (
    company.whatsapp ||
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ||
    ""
  ).replace(/\D/g, "");
  const validPhone = /^[1-9]\d{6,14}$/.test(phone);
  const message = settings.whatsappDefaultMessage || t.quoteMessage;
  const contact = "/" + locale + "/" + contactSegments[locale];
  const quoteHref = validPhone ? buildWhatsAppUrl(phone, message) : contact;
  const introFallback = page.content ? <div className="about-prose"><RichText data={page.content} converters={({defaultConverters}) => ({...defaultConverters,heading:({node,nodesToJSX}) => <h3>{nodesToJSX({nodes:node.children})}</h3>})} /></div> : company.about ? <p className="about-prose">{company.about}</p> : undefined
  const props = {page,locale,company:{tradeName:company.tradeName},quoteHref,whatsapp:validPhone,introFallback,introFallbackText:page.content ? convertLexicalToPlaintext({data:page.content}) : company.about || ''}
  return <PageTypographyScope pageId={page.id}>{visualEditor ? <AboutVisualFrame {...props} /> : <AboutPageView {...props} />}</PageTypographyScope>
}
