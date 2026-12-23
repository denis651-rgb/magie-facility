import { getPayload } from "payload";
import config from "@payload-config";
import { cache } from "react";
import type { Locale } from "@/i18n/config";
import {getContactCopy} from "@/lib/contact-content";
import { notFound } from "next/navigation";
import type { Page } from "@/payload-types";
import ContactPageView, {publicContactCompany} from "./ContactPageView";
import ContactVisualFrame from "@/components/visual-editor/ContactVisualFrame";
import PageTypographyScope from "@/components/layout/PageTypographyScope";

export const contactSectionData = cache(async (locale: Locale) => {
  const payload = await getPayload({ config });
  const [pages, company] = await Promise.all([
    payload.find({
      collection: "pages",
      where: {
        and: [
          { pageDesign: { equals: "contact" } },
          { _status: { equals: "published" } },
        ],
      },
      draft: false,
      limit: 1,
      sort: "id",
      locale,
      fallbackLocale: false,
      depth: 0,
      overrideAccess: true,
    }),
    payload.findGlobal({
      slug: "company-settings",
      locale,
      fallbackLocale: false,
      depth: 0,
      overrideAccess: true,
    }),
  ]);
  const page = pages.docs[0];
  const settings: Partial<NonNullable<Page['contact']>> = page?.contact || {};
  const copy = getContactCopy(settings, locale);
  const channel:'email'|'whatsapp' = settings.submissionChannel === 'email' ? 'email' : 'whatsapp';
  const destination = channel === 'email' ? (company.email?.endsWith('.example') ? '' : company.email || '') : company.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '';
  return {settings,company,copy,page,channel,destination};
});

export const contactPageData = cache(async (locale:Locale) => {
  const data=await contactSectionData(locale);
  if (!data.page) notFound();
  return {...data,page:data.page};
});

export default async function ContactPage({locale}: {locale: Locale}) {
  const {company,page} = await contactPageData(locale);
  return <PageTypographyScope pageId={page.id}><ContactPageView page={page} company={publicContactCompany(company)} locale={locale} fallbackWhatsapp={process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || ''} /></PageTypographyScope>;
}

export async function ContactPreview({page,locale,readOnly=false}: {page: Page; locale: Locale; readOnly?: boolean}) {
  const payload = await getPayload({config});
  const company = await payload.findGlobal({slug:'company-settings', locale, fallbackLocale:false, depth:0, overrideAccess:true});
  const props = {page, company: publicContactCompany(company), locale, fallbackWhatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || ''};
  return <PageTypographyScope pageId={page.id}>{readOnly ? <ContactPageView {...props} /> : <ContactVisualFrame {...props} />}</PageTypographyScope>;
}
