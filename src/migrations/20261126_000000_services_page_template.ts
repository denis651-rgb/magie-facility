import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-postgres";
import { defaultLocale, locales } from "../i18n/config";
import { publicMessages } from "../i18n/public-messages";
import { serviceSegments } from "../lib/menu-routes";

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  for (const locale of locales) {
    const existing = await payload.find({
      collection: "pages",
      req,
      locale,
      fallbackLocale: false,
      depth: 0,
      limit: 1,
      where: {
        or: [
          { pageDesign: { equals: "services" } },
          { slug: { equals: serviceSegments[locale] } },
        ],
      },
    });
    if (existing.docs.length) return;
  }

  const page = await payload.create({
    collection: "pages",
    req,
    locale: defaultLocale,
    data: {
      title: publicMessages[defaultLocale].services,
      slug: serviceSegments[defaultLocale],
      pageDesign: "services",
      _status: "published",
    },
  });

  for (const locale of locales) {
    if (locale === defaultLocale) continue;
    await payload.update({
      collection: "pages",
      req,
      id: page.id,
      locale,
      fallbackLocale: false,
      data: {
        title: publicMessages[locale].services,
        slug: serviceSegments[locale],
        _status: "published",
      },
    });
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Preserve the page because editors may have added content since setup.
}
