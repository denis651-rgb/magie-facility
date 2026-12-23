import { RichText } from "@payloadcms/richtext-lexical/react";
import { getPayload } from "payload";
import config from "@payload-config";
import type { Page } from "@/payload-types";
import type { Locale } from "@/i18n/config";
import { publicMessages } from "@/i18n/public-messages";
import { contactSegments } from "@/lib/menu-routes";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import ServiceCatalog from "@/components/services/ServiceCatalog";
import WhyChooseUsView from "./WhyChooseUsView";
import WhyVisualFrame from "@/components/visual-editor/WhyVisualFrame";
import PageTypographyScope from "@/components/layout/PageTypographyScope";

export default async function WhyChooseUsPage({
  page,
  locale,
  visualEditor = false,
}: {
  page: Page;
  locale: Locale;
  visualEditor?: boolean;
}) {
  const payload = await getPayload({ config });
  const [company, settings] = await Promise.all([
    payload.findGlobal({
      slug: "company-settings",
      locale,
      fallbackLocale: false,
      depth: 0,
      overrideAccess: true,
    }),
    payload.findGlobal({
      slug: "site-settings",
      locale,
      fallbackLocale: false,
      depth: 0,
      overrideAccess: true,
    }),
  ]);
  const phone = (
    company.whatsapp ||
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ||
    ""
  ).replace(/\D/g, "");
  const whatsapp = /^[1-9]\d{6,14}$/.test(phone);
  const quoteHref = whatsapp
    ? buildWhatsAppUrl(
        phone,
        settings.whatsappDefaultMessage || publicMessages[locale].quoteMessage,
      )
    : `/${locale}/${contactSegments[locale]}`;
  const props = {
    page, locale, company: {about: company.about, tradeName: company.tradeName},
    quoteHref, whatsapp,
    editorial: page.content ? <RichText data={page.content} /> : undefined,
    catalog: page.showServices ? <ServiceCatalog locale={locale} /> : undefined,
  };
  return <PageTypographyScope pageId={page.id}>{visualEditor ? <WhyVisualFrame {...props} /> : <WhyChooseUsView {...props} />}</PageTypographyScope>;
}
