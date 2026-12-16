import { headers } from "next/headers";
import { isLocale, type Locale } from "@/i18n/config";
import {
  publicMenu,
  publicLanguageRoutes,
} from "@/lib/public-pages";
import CleaningIntroReveal from "@/components/home/CleaningIntroReveal";
import FloatingWhatsApp from "@/components/layout/FloatingWhatsApp";
import PublicHeader from "@/components/layout/PublicHeader";
import { publicServiceGroups } from "@/lib/public-services";
import { Footer } from "@/components/layout/Footer";
import { contactSegments } from "@/lib/menu-routes";
import { publicMessages } from "@/i18n/public-messages";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { brandFaviconUrl, brandLogoUrl, selectedBrandLogoUrl } from "@/lib/brand-media";
import { normalizeSiteTypography, typographyStyle, typographyStyleId } from "@/lib/site-typography";
import config from "@payload-config";
import { getPayload } from "payload";
import "@fontsource-variable/source-sans-3";
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "./typography.css";
import "./services.css";
import "@/components/about/about.css";
import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import Loading from "./loading";
import { PublicLoading, PublicPageContent } from "./public-loading";

export async function generateMetadata(): Promise<Metadata> {
  const payload = await getPayload({ config });
  const { logo } = await payload.findGlobal({
    slug: "company-settings",
    depth: 0,
    select: { logo: true },
    overrideAccess: true,
  });
  const logoId = typeof logo === "object" ? logo?.id : logo;
  const url = logoId ? `${brandFaviconUrl}?logo=${logoId}` : brandFaviconUrl;
  return {
    title: "MAGIE FACILITY SERVICE C&D",
    icons: { icon: { url, type: "image/png", sizes: "64x64" } },
  };
}

export default async function Layout({ children }: { children: ReactNode }) {
  const requestedLocale = (await headers()).get("x-magie-locale") || "es";
  const locale = isLocale(requestedLocale) ? requestedLocale : "es";
  const payload = await getPayload({ config });
  const settings = await payload.findGlobal({
    slug: "site-settings",
    depth: 0,
    select: { typography: true },
    overrideAccess: true,
  });
  return (
    <html lang={locale}>
      <head>
        <style id={typographyStyleId}>{typographyStyle(normalizeSiteTypography(settings.typography))}</style>
      </head>
      <body>
        <CleaningIntroReveal />
        <PublicLoading>
          <Suspense fallback={<Loading />}>
            <PublicLayout locale={locale}>{children}</PublicLayout>
          </Suspense>
        </PublicLoading>
      </body>
    </html>
  );
}

async function PublicLayout({
  children,
  locale,
}: {
  children: ReactNode;
  locale: Locale;
}) {
  const payload = await getPayload({ config });
  const [company, menu, languageRoutes, serviceGroups, siteSettings] =
    await Promise.all([
      payload.findGlobal({
        slug: "company-settings",
        locale,
        depth: 0,
        overrideAccess: true,
      }),
      publicMenu(),
      publicLanguageRoutes(),
      publicServiceGroups(locale),
      payload.findGlobal({
        slug: "site-settings",
        locale,
        depth: 0,
        overrideAccess: true,
        select: { whatsappDefaultMessage: true },
      }),
    ]);
  const digits = (
    company.whatsapp ||
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ||
    ""
  ).replace(/\D/g, "");
  const phone = /^[1-9]\d{6,14}$/.test(digits) ? digits : undefined;
  const contactHref = "/" + locale + "/" + contactSegments[locale];
  const quoteHref = phone
    ? buildWhatsAppUrl(phone, siteSettings.whatsappDefaultMessage || publicMessages[locale].quoteMessage)
    : contactHref;
  const logoSrc = selectedBrandLogoUrl(company.logo) ?? brandLogoUrl;
  return (
    <>
      <PublicHeader
        name={company.tradeName || "MAGIE Facility Service C&D"}
        logoSrc={logoSrc}
        phone={phone}
        menu={menu}
        languageRoutes={languageRoutes}
        serviceGroups={serviceGroups}
      />
      <PublicPageContent>{children}</PublicPageContent>
      <FloatingWhatsApp
        phone={company.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || ""}
        serviceGroups={serviceGroups}
        defaultMessage={siteSettings.whatsappDefaultMessage}
      />
      <Suspense fallback={null}>
        <Footer
          locale={locale}
          company={company}
          logoSrc={logoSrc}
          menu={menu}
          quoteHref={quoteHref}
        />
      </Suspense>
    </>
  );
}
