import "server-only";
import { cache } from "react";
import type { Locale } from "@/i18n/config";
import { getPayload } from "payload";
import config from "@payload-config";
import type { Media, Service } from "@/payload-types";
import { servicePath } from "@/lib/menu-routes";

export async function publicServiceCategories(
  locale: Locale,
  withImages = false,
) {
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: "service-categories",
    locale,
    fallbackLocale: false,
    overrideAccess: withImages,
    depth: withImages ? 1 : 0,
    pagination: false,
    where: { active: { equals: true } },
    sort: "sortOrder",
  });
  return result.docs.filter((category) => category.name);
}

export async function publicServices(locale: Locale = "es") {
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: "services",
    locale,
    fallbackLocale: false,
    overrideAccess: true,
    draft: false,
    depth: 2,
    pagination: false,
    where: { _status: { equals: "published" } },
    sort: "sortOrder",
  });
  return result.docs;
}

async function publicServiceLinks(locale: Locale) {
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: "services",
    locale,
    fallbackLocale: false,
    overrideAccess: true,
    draft: false,
    depth: 0,
    pagination: false,
    select: { title: true, slug: true, category: true, _status: true },
    where: { _status: { equals: "published" } },
    sort: "sortOrder",
  });
  return result.docs;
}

export const publicServiceGroups = cache(async (locale: Locale) => {
  const [categories, services] = await Promise.all([
    publicServiceCategories(locale),
    publicServiceLinks(locale),
  ]);
  const linksByCategory = new Map<number, { id: number; title: string; href: string }[]>();
  for (const service of services) {
    const categoryId = typeof service.category === "object" ? service.category?.id : service.category;
    if (categoryId == null || service._status !== "published" || !service.title || !service.slug) continue;
    const links = linksByCategory.get(categoryId) ?? [];
    links.push({ id: service.id, title: service.title, href: servicePath(locale, service.slug) });
    linksByCategory.set(categoryId, links);
  }
  return categories.map(({ id, name }) => ({ id, name, services: linksByCategory.get(id) ?? [] }));
});

export type PublicServiceGroup = Awaited<ReturnType<typeof publicServiceGroups>>[number];

export const publicService = cache(async (slug: string, locale: Locale = "es") => {
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: "services",
    locale,
    fallbackLocale: false,
    overrideAccess: true,
    draft: false,
    depth: 2,
    limit: 1,
    where: {
      and: [{ _status: { equals: "published" } }, { slug: { equals: slug } }],
    },
  });
  const service = result.docs[0];
  return service?.title && service.slug ? service : undefined;
});

export function serviceImage(
  service: Service,
  media: number | Media | null | undefined,
) {
  const id = typeof media === "object" ? media?.id : media;
  return id ? "/es/servicios/imagen/" + service.id + "?media=" + id : undefined;
}

export async function companyContact() {
  const payload = await getPayload({ config });
  const settings = await payload.findGlobal({
    slug: "company-settings",
    overrideAccess: true,
    depth: 0,
    locale: "es",
  });
  return {
    name: settings.tradeName || "MAGIE Facility Service C&D",
    phone: settings.phone || "",
    whatsapp:
      settings.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
  };
}
