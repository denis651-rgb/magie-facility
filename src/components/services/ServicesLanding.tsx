import SiteIcon from "@/components/ui/SiteIcon";
import type { Locale } from "@/i18n/config";
import type { Page } from "@/payload-types";
import { RichText } from "@payloadcms/richtext-lexical/react";
import { getPayload } from "payload";
import config from "@payload-config";
import ServiceCatalog from "./ServiceCatalog";
import { catalogMessages } from "@/i18n/catalog-messages";
import Reveal from "@/components/home/Reveal";
import { publicMessages } from "@/i18n/public-messages";
import { companyContact } from "@/lib/public-services";
import { contactSegments } from "@/lib/menu-routes";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import ServicesHero from "./ServicesHero";
import ServicesPresentation from "./ServicesPresentation";
import "./services-hero.css";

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
  return {
    src: `/media/paginas/${about.id}?media=${typeof photo === "object" ? photo.id : photo}`,
    alt: typeof photo === "object" ? photo.alt || "" : "",
    focalX: typeof photo === "object" ? photo.focalX : undefined,
    focalY: typeof photo === "object" ? photo.focalY : undefined,
  };
}

export default async function ServicesLanding({
  page,
  locale,
}: {
  page?: Page;
  locale: Locale;
}) {
  const t = catalogMessages[locale];
  const ui = publicMessages[locale];
  const content = page?.servicesContent;
  const [company, presentationPhoto] = await Promise.all([
    companyContact(),
    page?.pageDesign === "services" || content?.introText ? teamPhoto(locale) : undefined,
  ]);
  const phone = company.whatsapp.replace(/\D/g, "");
  const whatsapp = /^[1-9]\d{6,14}$/.test(phone)
    ? buildWhatsAppUrl(phone, content?.quoteMessage || ui.quoteMessage)
    : undefined;
  const callNumber = company.phone.replace(/[^\d+]/g, "") || (whatsapp ? `+${phone}` : "");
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
  return (
    <main className="services-landing-shell">
      <ServicesHero
        key={(page?.id ?? "catalog") + "-" + locale}
        eyebrow={content?.heroEyebrow || company.name}
        title={content?.heroTitle || page?.title || ui.servicesTitle}
        subtitle={content?.heroSubtitle || t.subtitle}
        image={imageURL}
        focalX={heroImage?.focalX}
        focalY={heroImage?.focalY}
        overlay={overlay}
        parallax={content?.heroParallax !== false}
        exploreLabel={t.explore}
        quoteLabel={ui.quote}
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
                photo={presentationPhoto}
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
        <section className="services-contact" aria-labelledby="services-contact-title" data-reveal-item>
          <h2 id="services-contact-title">{content?.quoteTitle || t.quoteTitle}</h2>
          <p>{content?.quoteText || t.quoteText}</p>
          <div className="services-contact__actions">
            <a
              className="services-action services-action--primary"
              href={quoteHref}
              target={whatsapp ? "_blank" : undefined}
              rel={whatsapp ? "noopener noreferrer" : undefined}
            >
              {content?.quoteLabel || ui.quote} <span aria-hidden="true"><SiteIcon name="arrow-up-right" /></span>
            </a>
            {/^\+?\d{7,15}$/.test(callNumber) && (
              <a className="services-action services-action--outline" href={`tel:${callNumber}`}>
                {t.call}
              </a>
            )}
          </div>
        </section>
      </Reveal>
    </main>
  );
}
