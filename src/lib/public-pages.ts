import "server-only";
import { cache } from "react";
import { getPayload } from "payload";
import config from "@payload-config";
import { locales, type Locale } from "@/i18n/config";
import {
  mainRoutes,
  pagePath,
  servicePath,
  serviceSegments,
  contactSegments,
  type MenuEntry,
  type LanguagePaths,
} from "./menu-routes";

function localized(value: unknown, locale: Locale): string {
  if (typeof value === "string") return locale === "es" ? value : "";
  if (!value || typeof value !== "object") return "";
  const text = (value as Record<string, unknown>)[locale];
  return typeof text === "string" ? text : "";
}
const navigationData = cache(async () => {
  const payload = await getPayload({ config });
  const [navigation, pages] = await Promise.all([
    payload.findGlobal({
      slug: "navigation",
      locale: "all",
      fallbackLocale: false,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: "pages",
      locale: "all",
      fallbackLocale: false,
      overrideAccess: true,
      draft: false,
      depth: 0,
      pagination: false,
      select: { slug: true, title: true, pageDesign: true, showServices: true },
      where: { _status: { equals: "published" } },
    }),
  ]);
  const homeID =
    typeof navigation.homePage === "object"
      ? navigation.homePage?.id
      : navigation.homePage;
  return { navigation, pages: pages.docs, homeID };
});

const legalSlugs = new Set([
  "privacidad",
  "aviso-legal",
  "politica-de-privacidad",
  "datenschutz",
  "impressum",
  "confidentialite",
  "mentions-legales",
  "politique-de-confidentialite",
  "privacy",
  "informativa-sulla-privacy",
  "note-legali",
]);

export async function publicFooterContent(locale: Locale) {
  const { navigation, pages } = await navigationData();
  return {
    text: localized(navigation.footerText, locale),
    legalLinks: pages.flatMap((page) => {
      const slug = localized(page.slug, locale);
      const title = localized(page.title, locale);
      return title && legalSlugs.has(slug)
        ? [{ title, href: pagePath(locale, slug) }]
        : [];
    }),
  };
}
export const publicPage = cache(async (slug: string, locale: Locale) => {
  const payload = await getPayload({ config });
  const result = await payload.find({
    collection: "pages",
    locale,
    fallbackLocale: false,
    draft: false,
    overrideAccess: true,
    depth: 1,
    limit: 1,
    where: {
      and: [{ _status: { equals: "published" } }, { slug: { equals: slug } }],
    },
  });
  const page = result.docs[0];
  return page?.title && page.slug ? page : undefined;
});
export async function publicMenu(): Promise<MenuEntry[]> {
  const { navigation, pages, homeID } = await navigationData();
  const labelKeyMap = {
    es: "labelES",
    de: "labelDE",
    fr: "labelFR",
    it: "labelIT",
  } as const;

  return (navigation.menuItems ?? []).flatMap((item, index) => {
    const id = typeof item.page === "object" ? item.page?.id : item.page;
    const page = pages.find((entry) => entry.id === id);
    const route =
      !page && !id
        ? mainRoutes.find((entry) => entry.value === item.destination)
        : undefined;
    if (!page && !route) return [];

    const paths: LanguagePaths = {};
    for (const locale of locales) {
      if (page) {
        const slug = localized(page.slug, locale);
        if (slug && localized(page.title, locale))
          paths[locale] =
            page.pageDesign === "contact"
              ? `/${locale}/${contactSegments[locale]}`
              : page.id === homeID
                ? "/" + locale
                : pagePath(locale, slug);
      } else if (route?.[locale]) {
        paths[locale] = route[locale];
      }
    }

    const label = (locale: Locale) =>
      localized(item.menuLabel, locale) ||
      (page ? localized(page.title, locale) : route![labelKeyMap[locale]]);

    return [
      {
        ...paths,
        key: item.id || String(index),
        section: page?.pageDesign === "services" ? "services" : item.destination || undefined,
        labelES: label("es"),
        labelDE: label("de"),
        labelFR: label("fr"),
        labelIT: label("it"),
      },
    ];
  });
}
export async function publicLanguageRoutes(): Promise<LanguagePaths[]> {
  const payload = await getPayload({ config });
  const [{ pages, homeID }, services] = await Promise.all([
    navigationData(),
    payload.find({
      collection: "services",
      locale: "all",
      fallbackLocale: false,
      overrideAccess: true,
      draft: false,
      depth: 0,
      pagination: false,
      select: { title: true, slug: true },
      where: { _status: { equals: "published" } },
    }),
  ]);
  const groups: LanguagePaths[] = [];
  for (const page of pages) {
    const paths: LanguagePaths = {};
    const canonical: LanguagePaths = {};
    for (const locale of locales) {
      const slug = localized(page.slug, locale);
      if (slug && localized(page.title, locale)) {
        canonical[locale] =
          page.pageDesign === "contact"
            ? `/${locale}/${contactSegments[locale]}`
            : pagePath(locale, slug);
        paths[locale] = page.id === homeID ? "/" + locale : canonical[locale];
      }
    }
    groups.push(paths);
    if (page.id === homeID) groups.push(canonical);
  }
  for (const service of services.docs) {
    const paths: LanguagePaths = {};
    for (const locale of locales) {
      const slug = localized(service.slug, locale);
      if (slug && localized(service.title, locale))
        paths[locale] = servicePath(locale, slug);
    }
    groups.push(paths);
  }
  return [...groups, ...mainRoutes];
}
export async function publicCatalogPage(locale: Locale) {
  const { navigation, pages } = await navigationData();
  const items = navigation.menuItems || [];
  const preferred = items.find((item) => item.destination === "services");
  for (const item of preferred
    ? [preferred]
    : items.filter((item) => item.page)) {
    const id = typeof item.page === "object" ? item.page?.id : item.page;
    const page = pages.find(
      (page) =>
        page.id === id && (page.pageDesign === "services" || page.showServices),
    );
    if (page && localized(page.title, locale) && localized(page.slug, locale))
      return page;
  }
  return pages.find(
    (page) =>
      page.pageDesign === "services" &&
      localized(page.slug, locale) === serviceSegments[locale] &&
      localized(page.title, locale),
  );
}

export async function publicCatalogPath(
  locale: Locale = "es",
): Promise<string> {
  const page = await publicCatalogPage(locale);
  if (!page) return "/" + locale + "/" + serviceSegments[locale];
  const { homeID } = await navigationData();
  return page.id === homeID
    ? "/" + locale
    : pagePath(locale, localized(page.slug, locale));
}
