import "server-only";
import type { Metadata } from "next";
import { cache } from "react";
import { getPayload } from "payload";
import config from "@payload-config";
import type { Locale } from "@/i18n/config";
import { pagePath, servicePath, contactSegments } from "./menu-routes";
import type { Page, Service } from "@/payload-types";
import { serverOrigin } from "./site-origin";
import { shareCopy, shareLocales, type ShareDesign } from "./share-copy";

export const sharePageByDesign = cache(async (locale: Locale, design: ShareDesign) => {
  const payload = await getPayload({ config });
  const navigation = design === "home" ? await payload.findGlobal({ slug: "navigation", depth: 0 }) : undefined;
  const homeId = typeof navigation?.homePage === "object" ? navigation.homePage?.id : navigation?.homePage;
  if (design === "home" && !homeId) return undefined;
  const result = await payload.find({
    collection: "pages", locale, fallbackLocale: false, draft: false, depth: 1, overrideAccess: true, limit: 1, sort: "id",
    where: { _status: { equals: "published" }, ...(design === "home" ? { id: { equals: homeId } } : { pageDesign: { equals: design } }) },
  });
  return result.docs[0];
});

const shareCompany = cache(async () => {
  const payload = await getPayload({ config });
  return payload.findGlobal({ slug: "company-settings", depth: 1, overrideAccess: true });
});

export async function shareMetadata(locale: Locale, pathname: string, record?: Page | Service, design: ShareDesign = "standard"): Promise<Metadata> {
  const company = await shareCompany();
  const text = shareCopy(locale, design, record);
  const photo = record && ("coverImage" in record ? record.coverImage : (record as Page).heroImage);
  const logo = company.logo;
  const version = [record?.updatedAt, typeof photo === "object" ? photo?.updatedAt : photo, company.updatedAt, typeof logo === "object" ? logo?.updatedAt : logo].filter(Boolean).join("-");
  const origin = serverOrigin || "http://127.0.0.1:3000";
  const url = new URL(pathname, origin).href;
  const kind = record ? design === "service" ? "service" : "page" : "default";
  const query = new URLSearchParams({ locale, design, v: version || "1" });
  const image = new URL(`/media/social/${kind}/${record?.id ?? 0}?${query}`, origin).href;
  const siteName = company.tradeName || "MAGIE Facility Service C&D";
  return {
    title: record?.seoTitle || (design === "home" ? text.title : record?.title || text.title),
    description: record?.seoDescription || text.description,
    openGraph: { ...text, url, siteName, type: "website", locale: shareLocales[locale], alternateLocale: Object.entries(shareLocales).filter(([key]) => key !== locale).map(([,value]) => value), images: [{ url: image, width: 1200, height: 630, type: "image/jpeg", alt: text.title }] },
    twitter: { card: "summary_large_image", ...text, images: [image] },
    alternates: { canonical: url },
  };
}

export function pageShareMetadata(page: Page, locale: Locale) {
  const design = (page.pageDesign || "standard") as ShareDesign;
  const pathname = design === "home" ? `/${locale}` : design === "contact" ? `/${locale}/${contactSegments[locale]}` : pagePath(locale, page.slug || "");
  return shareMetadata(locale, pathname, page, design);
}

export function serviceShareMetadata(service: Service, locale: Locale) {
  return shareMetadata(locale, servicePath(locale, service.slug || ""), service, "service");
}
