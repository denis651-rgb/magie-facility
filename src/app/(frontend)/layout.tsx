import { headers } from "next/headers";
import { isLocale, type Locale } from "@/i18n/config";
import {
  publicFooterContent,
  publicMenu,
  publicLanguageRoutes,
} from "@/lib/public-pages";
import CleaningIntroReveal from "@/components/home/CleaningIntroReveal";
import FloatingWhatsApp from "@/components/layout/FloatingWhatsApp";
import FooterVisibility from "@/components/layout/FooterVisibility";
import PublicHeader from "@/components/layout/PublicHeader";
import { Footer } from "@/components/layout/Footer";
import { publicServices } from "@/lib/public-services";
import { contactSegments } from "@/lib/menu-routes";
import { publicMessages } from "@/i18n/public-messages";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { brandFaviconUrl, brandLogoUrl } from "@/lib/brand-media";
import config from "@payload-config";
import { getPayload } from "payload";
import "@fontsource-variable/source-sans-3";
import "@fontsource/barlow-condensed/latin-600.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "./services.css";
import "@/components/about/about.css";
import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import Loading from "./loading";
import { PublicLoading } from "./public-loading";

export const metadata: Metadata = {
  title: "MAGIE FACILITY SERVICE C&D",
  icons: { icon: { url: brandFaviconUrl, type: "image/png", sizes: "64x64" } },
};

export default async function Layout({ children }: { children: ReactNode }) {
  const requestedLocale = (await headers()).get("x-magie-locale") || "es";
  const locale = isLocale(requestedLocale) ? requestedLocale : "es";
  return (
    <html lang={locale}>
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
  const [company, menu, languageRoutes, services, footer, ownFooterPages] =
    await Promise.all([
      payload.findGlobal({
        slug: "company-settings",
        locale,
        depth: 0,
        overrideAccess: true,
      }),
      publicMenu(),
      publicLanguageRoutes(),
      publicServices(locale),
      publicFooterContent(locale),
      payload.find({
        collection: "pages",
        locale,
        fallbackLocale: false,
        depth: 0,
        draft: false,
        overrideAccess: true,
        pagination: false,
        where: { pageDesign: { equals: "why-choose-us" } },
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
    ? buildWhatsAppUrl(phone, publicMessages[locale].quoteMessage)
    : contactHref;
  const logoSrc = brandLogoUrl;
  return (
    <>
      <PublicHeader
        name={company.tradeName || "MAGIE Facility Service C&D"}
        logoSrc={logoSrc}
        phone={phone}
        menu={menu}
        languageRoutes={languageRoutes}
      />
      {children}
      <FloatingWhatsApp
        phone={
          company.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || ""
        }
      />
      <FooterVisibility
        excludedPaths={[
          ...Object.entries(contactSegments).map(
            ([code, segment]) => `/${code}/${segment}`,
          ),
          ...ownFooterPages.docs.flatMap((page) => {
            const path = `/${locale}/paginas/${page.slug}`;
            const translations = languageRoutes.find(
              (group) => group[locale] === path,
            );
            return translations
              ? Object.values(translations).filter(
                  (value): value is string => typeof value === "string",
                )
              : [path];
          }),
        ]}
      >
        <Footer
          locale={locale}
          company={company}
          logoSrc={logoSrc}
          menu={menu}
          services={services}
          quoteHref={quoteHref}
          legalLinks={footer.legalLinks}
          text={footer.text}
        />
      </FooterVisibility>
    </>
  );
}
