import PageText from "@/components/visual-editor/PageText";
import type { Locale } from "@/i18n/config";
import type { Page } from "@/payload-types";
import { RichText } from "@payloadcms/richtext-lexical/react";
import ServiceCatalog from "./ServiceCatalog";
import { catalogMessages } from "@/i18n/catalog-messages";
import { publicMessages } from "@/i18n/public-messages";
import { companyContact } from "@/lib/public-services";
import { contactSegments } from "@/lib/menu-routes";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import ServicesHero from "./ServicesHero";
import ServicesPresentation from "./ServicesPresentation";
import "./services-hero.css";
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
  const company = await companyContact();
  const phone = company.whatsapp.replace(/\D/g, "");
  const whatsapp = /^[1-9]\d{6,14}$/.test(phone)
    ? buildWhatsAppUrl(phone, content?.quoteMessage || ui.quoteMessage)
    : undefined;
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
        visualEditor={visualEditor}
        eyebrow={content?.heroEyebrow || company.name}
        defaultEyebrow={company.name}
        title={content?.heroTitle || page?.title || ui.servicesTitle}
        defaultTitle={page?.title || ui.servicesTitle}
        subtitle={content?.heroSubtitle}
        image={imageURL}
        focalX={heroImage?.focalX}
        focalY={heroImage?.focalY}
        overlay={overlay}
        parallax={content?.heroParallax !== false}
      />
      <div className="services-site services-landing">
        <section className="services-hero">
          <div className="services-hero__copy">
            {page?.pageDesign === "services" || content?.introText ? (
              <ServicesPresentation
                introTitle={content?.introTitle}
                introText={content?.introText}
                approachTitle={content?.approachTitle}
                approachText={content?.approachText}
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
        <section className="services-contact quote-box">
          <PageText as="h2" path="servicesContent.quoteTitle" label="Título del presupuesto" value={content?.quoteTitle || t.quoteTitle} fallback={t.quoteTitle}/>
          <PageText as="p" path="servicesContent.quoteText" label="Texto del presupuesto" value={content?.quoteText || t.quoteText} fallback={t.quoteText} multiline />
          <a
            className="quote-button"
            href={whatsapp || "/" + locale + "/" + contactSegments[locale]}
            target={whatsapp ? "_blank" : undefined}
            rel={whatsapp ? "noopener noreferrer" : undefined}
          >
            <PageText path="servicesContent.quoteLabel" label="Botón del presupuesto" value={content?.quoteLabel || (whatsapp ? ui.quoteWhatsApp : t.contact)} fallback={whatsapp ? ui.quoteWhatsApp : t.contact}/> ↗
          </a>
        </section>
      </div>
    </main>
  );
}
