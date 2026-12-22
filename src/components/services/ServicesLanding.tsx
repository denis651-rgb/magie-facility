import PageText from "@/components/visual-editor/PageText";
import PageTypographyScope from "@/components/layout/PageTypographyScope";
import type { Locale } from "@/i18n/config";
import type { Page } from "@/payload-types";
import { RichText } from "@payloadcms/richtext-lexical/react";
import { getPayload } from "payload";
import config from "@payload-config";
import ServiceCatalog from "./ServiceCatalog";
import { catalogMessages } from "@/i18n/catalog-messages";
import Reveal from "@/components/home/Reveal";
import AboutMotion from "@/components/about/AboutMotion";
import { Fragment } from "react";
import SiteIcon from "@/components/ui/SiteIcon";
import { publicMessages } from "@/i18n/public-messages";
import { companyContact } from "@/lib/public-services";
import { contactSegments } from "@/lib/menu-routes";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cleanServicesSectionCopy } from "@/lib/services-section-copy";
import ServicesHero from "./ServicesHero";
import ServicesPresentation from "./ServicesPresentation";
import "./services-hero.css";

function pagePhoto(pageID: number, photo: NonNullable<NonNullable<Page["servicesContent"]>["presentationImage"]>) {
  return {
    src: `/media/paginas/${pageID}?media=${typeof photo === "object" ? photo.id : photo}`,
    alt: typeof photo === "object" ? photo.alt || "" : "",
    focalX: typeof photo === "object" ? photo.focalX : undefined,
    focalY: typeof photo === "object" ? photo.focalY : undefined,
  };
}

async function teamPhoto(locale: Locale) {
  const payload = await getPayload({ config });
  const { docs: [about] } = await payload.find({
    collection: "pages",
    locale,
    fallbackLocale: false,
    overrideAccess: true,
    depth: 1,
    limit: 1,
    where: { pageDesign: { equals: "about" }, _status: { equals: "published" } },
    select: { about: { firstImage: true, secondImage: true } },
  });
  const photo = about?.about?.firstImage || about?.about?.secondImage;
  if (!photo) return;
  return pagePhoto(about.id, photo);
}

export default async function ServicesLanding({
  page,
  locale,
  visualEditor=false,
}: {
  page?: Page;
  locale: Locale;
  visualEditor?:boolean;
}) {
  const t = catalogMessages[locale];
  const ui = publicMessages[locale];
  const content = page?.servicesContent;
  const sectionCopy = cleanServicesSectionCopy(content?.sectionCopy);
  const customPhoto = page && content?.presentationImage && !visualEditor
    ? pagePhoto(page.id, content.presentationImage)
    : undefined;
  const [company, fallbackPhoto] = await Promise.all([
    companyContact(),
    !customPhoto && (page?.pageDesign === "services" || content?.introText) ? teamPhoto(locale) : undefined,
  ]);
  const phone = company.whatsapp.replace(/\D/g, "");
  const whatsapp = /^[1-9]\d{6,14}$/.test(phone)
    ? buildWhatsAppUrl(phone, content?.quoteMessage || ui.quoteMessage)
    : undefined;
  const quoteHref = whatsapp || "/" + locale + "/" + contactSegments[locale];
  const image = page?.heroImage;
  const heroImage = image && typeof image === "object" ? image : undefined;
  const imageURL =
    image && page
      ? "/media/paginas/" +
        page.id +
        "?media=" +
        (typeof image === "object" ? image.id : image)
      : undefined;
  const overlay = Math.min(0.85, Math.max(0.45, content?.heroOverlay ?? 0.6));
  const QuoteMotion = visualEditor ? Fragment : AboutMotion;
  return (
    <PageTypographyScope pageId={page?.id}><main className="services-landing-shell">
      <ServicesHero
        key={(page?.id ?? "catalog") + "-" + locale}
        visualEditor={visualEditor}
        eyebrow={content?.heroEyebrow || company.name}
        defaultEyebrow={company.name}
        title={content?.heroTitle || page?.title || ui.servicesTitle}
        defaultTitle={page?.title || ui.servicesTitle}
        subtitle={content?.heroSubtitle || t.subtitle}
        description={sectionCopy.heroDescription}
        image={imageURL}
        focalX={heroImage?.focalX}
        focalY={heroImage?.focalY}
        desktopFraming={heroImage}
        overlay={overlay}
        parallax={content?.heroParallax !== false}
        exploreLabel={sectionCopy.exploreLabel || t.explore}
        quoteLabel={content?.quoteLabel || ui.quote}
        quoteHref={quoteHref}
        externalQuote={Boolean(whatsapp)}
      />
      <Reveal className="services-site services-landing">
        <section className="services-hero">
          <div className="services-hero__copy">
            {page?.pageDesign === "services" || content?.introText ? (
              <ServicesPresentation
                introTitle={content?.introTitle}
                introText={content?.introText}
                approachTitle={content?.approachTitle}
                approachText={content?.approachText}
                photo={customPhoto ?? fallbackPhoto}
              />
            ) : page?.content ? (
              <div className="service-copy">
                <RichText
                  data={page.content}
                  converters={({ defaultConverters }) => ({
                    ...defaultConverters,
                    heading: ({ node, nodesToJSX }) => (
                      <h2>{nodesToJSX({ nodes: node.children })}</h2>
                    ),
                  })}
                />
              </div>
            ) : (
              <p className="lead">{ui.catalogIntro}</p>
            )}
          </div>
        </section>
        <ServiceCatalog locale={locale} interactive content={content} />
        <QuoteMotion>
        <section className="services-contact quote-box" data-reveal={visualEditor ? undefined : "up"}>
          {(sectionCopy.quoteEyebrow || visualEditor) && <PageText as="p" className="services-contact__eyebrow" path="servicesContent.sectionCopy.quoteEyebrow" label="Etiqueta de la cotización" value={sectionCopy.quoteEyebrow || ""} />}
          <PageText as="h2" path="servicesContent.quoteTitle" label="Título de la cotización" value={content?.quoteTitle || t.quoteTitle} fallback={t.quoteTitle}/>
          <PageText as="p" path="servicesContent.quoteText" label="Texto de la cotización" value={content?.quoteText || t.quoteText} fallback={t.quoteText} multiline />
          <div className="services-contact__cta">
            <a
              className="quote-button"
              href={quoteHref}
              target={whatsapp ? "_blank" : undefined}
              rel={whatsapp ? "noopener noreferrer" : undefined}
            >
              <PageText path="servicesContent.quoteLabel" label="Botón de la cotización" value={content?.quoteLabel || ui.quote} fallback={ui.quote}/>
              <SiteIcon name={whatsapp ? "message" : "arrow-up-right"} />
            </a>
            {(sectionCopy.quoteNote || visualEditor) && <PageText as="p" className="services-contact__note" path="servicesContent.sectionCopy.quoteNote" label="Texto debajo del botón de cotización" value={sectionCopy.quoteNote || ""} />}
          </div>
        </section>
        </QuoteMotion>
      </Reveal>
    </main></PageTypographyScope>
  );
}
