import Link from "next/link";
import { RichText } from "@payloadcms/richtext-lexical/react";
import { getPayload } from "payload";
import config from "@payload-config";
import type { Page } from "@/payload-types";
import type { Locale } from "@/i18n/config";
import { publicMessages } from "@/i18n/public-messages";
import { contactSegments } from "@/lib/menu-routes";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import ValueIcon from "@/components/about/ValueIcon";
import ServiceCatalog from "@/components/services/ServiceCatalog";
import "./why-choose-us.css";

const labels = {
  es: {
    home: "Inicio",
    intro: "El cuidado está en los detalles.",
    benefits: "Razones para elegir MAGIE",
    process: "Así damos el siguiente paso",
    commitments: "Lo importante, desde el principio.",
    cta: "Hablemos de tu espacio.",
    quote: "Solicitar presupuesto",
    services: "Explorar servicios",
    note: "Propuesta de contenido · pendiente de revisión por MAGIE",
    imagePending: "Imagen pendiente",
    detail: "Una mirada atenta. Un espacio cuidado.",
    brand: "Limpieza y mantenimiento",
    next: "Empecemos por escucharte",
    footer: "Cuidamos los espacios donde pasa la vida.",
  },
  de: {
    home: "Startseite",
    intro: "Sorgfalt steckt im Detail.",
    benefits: "Gründe für MAGIE",
    process: "So geht es weiter",
    commitments: "Von Anfang an klar.",
    cta: "Sprechen wir über Ihre Räume.",
    quote: "Angebot anfordern",
    services: "Leistungen entdecken",
    note: "Inhaltsentwurf · Prüfung durch MAGIE ausstehend",
    imagePending: "Bild ausstehend",
    detail: "Ein aufmerksamer Blick. Gepflegte Räume.",
    brand: "Reinigung und Unterhalt",
    next: "Wir hören Ihnen zu",
    footer: "Für die Räume, in denen das Leben stattfindet.",
  },
  fr: {
    home: "Accueil",
    intro: "Le soin se trouve dans les détails.",
    benefits: "Pourquoi choisir MAGIE",
    process: "Les prochaines étapes",
    commitments: "La clarté dès le départ.",
    cta: "Parlons de vos espaces.",
    quote: "Demander un devis",
    services: "Découvrir nos services",
    note: "Proposition de contenu · à valider par MAGIE",
    imagePending: "Image à ajouter",
    detail: "Un regard attentif. Des espaces soignés.",
    brand: "Nettoyage et entretien",
    next: "Commençons par vous écouter",
    footer: "Pour les espaces où se déroule la vie.",
  },
  it: {
    home: "Home",
    intro: "La cura è nei dettagli.",
    benefits: "Perché scegliere MAGIE",
    process: "I prossimi passi",
    commitments: "Chiarezza fin dall’inizio.",
    cta: "Parliamo dei tuoi spazi.",
    quote: "Richiedi un preventivo",
    services: "Scopri i servizi",
    note: "Proposta di contenuto · da verificare con MAGIE",
    imagePending: "Immagine da aggiungere",
    detail: "Uno sguardo attento. Spazi curati.",
    brand: "Pulizia e manutenzione",
    next: "Iniziamo ascoltandoti",
    footer: "Per gli spazi in cui si svolge la vita.",
  },
} satisfies Record<Locale, Record<string, string>>;

export default async function WhyChooseUsPage({
  page,
  locale,
}: {
  page: Page;
  locale: Locale;
}) {
  const t = labels[locale];
  const content = page.whyChooseUs;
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
  const button = content?.buttonLabel || t.quote;
  const benefits =
    content?.benefits?.filter((item) => item.title && item.description) || [];
  const steps =
    content?.steps?.filter((item) => item.title && item.description) || [];
  const commitments = content?.commitments?.filter((item) => item.text) || [];
  const imageID =
    typeof page.heroImage === "object" ? page.heroImage?.id : page.heroImage;
  const quoteLinkProps = whatsapp
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};

  return (
    <div className="why-page">
      <main>
        <section className="why-hero why-container" aria-labelledby="why-title">
          <div className="why-hero-copy">
            <p className="why-eyebrow">
              <span />
              {content?.eyebrow || t.brand}
            </p>
            <h1 id="why-title">{content?.headline || page.title}</h1>
            {content?.intro && <p className="why-lead">{content.intro}</p>}
          </div>
          <div className={`why-visual${imageID ? " why-visual-photo" : ""}`}>
            {imageID ? (
              <img
                src={`/media/paginas/${page.id}?media=${imageID}`}
                alt={
                  typeof page.heroImage === "object"
                    ? page.heroImage?.alt || ""
                    : ""
                }
                className="why-hero-photo"
              />
            ) : (
              <div className="why-image-placeholder">
                <svg
                  viewBox="0 0 48 48"
                  width="56"
                  height="56"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <rect x="5" y="7" width="38" height="34" rx="5" />
                  <circle cx="17" cy="18" r="4" />
                  <path d="m6 35 11-10 8 7 7-9 11 13" />
                </svg>
                <span>{t.imagePending}</span>
              </div>
            )}
            <div className="why-visual-caption">
              <span className="why-caption-mark" aria-hidden="true">
                ✳
              </span>
              <span>{t.detail}</span>
              <span className="why-caption-number" aria-hidden="true">
                01 / MAGIE
              </span>
            </div>
          </div>
        </section>

        {benefits.length > 0 && (
          <section
            className="why-benefits"
            aria-labelledby="why-benefits-title"
          >
            <div className="why-container">
              <div className="why-section-heading">
                <p className="why-eyebrow">
                  <span />
                  MAGIE FACILITY SERVICE C&amp;D
                </p>
                <h2 id="why-benefits-title">
                  {content?.benefitsTitle || t.benefits}
                </h2>
                {content?.benefitsIntro && <p>{content.benefitsIntro}</p>}
              </div>
              <div className="why-benefit-grid">
                {benefits.map((item, index) => (
                  <article className="why-benefit" key={item.id || index}>
                    <div className="why-benefit-top">
                      <span className="why-icon">
                        <ValueIcon label={item.icon || "calidad"} />
                      </span>
                      <span className="why-card-index" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {steps.length > 0 && (
          <section
            className="why-process why-container"
            aria-labelledby="why-process-title"
          >
            <div className="why-process-intro">
              <p className="why-eyebrow">
                <span />
                {t.next}
              </p>
              <h2 id="why-process-title">
                {content?.processTitle || t.process}
              </h2>
              {content?.processIntro && <p>{content.processIntro}</p>}
            </div>
            <ol className="why-steps">
              {steps.map((item, index) => (
                <li key={item.id || index}>
                  <span className="why-step-number" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        {commitments.length > 0 && (
          <section
            className="why-commitments why-container"
            aria-labelledby="why-commitments-title"
          >
            <div className="why-commitment-panel">
              <div>
                <p className="why-eyebrow">
                  <span />
                  MAGIE
                </p>
                <h2 id="why-commitments-title">
                  {content?.commitmentsTitle || t.commitments}
                </h2>
                {content?.commitmentsIntro && <p>{content.commitmentsIntro}</p>}
              </div>
              <ul>
                {commitments.map((item, index) => (
                  <li key={item.id || index}>
                    <span aria-hidden="true">✓</span>
                    {item.text}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {page.content && (
          <section className="why-editorial why-container">
            <RichText data={page.content} />
          </section>
        )}
        {page.showServices && (
          <section className="why-container">
            <ServiceCatalog locale={locale} />
          </section>
        )}

        <section className="why-cta" aria-labelledby="why-cta-title">
          <div className="why-container">
            <div>
              <p className="why-eyebrow">
                <span />
                MAGIE FACILITY SERVICE C&amp;D
              </p>
              <h2 id="why-cta-title">{content?.ctaTitle || t.cta}</h2>
              {content?.ctaDescription && <p>{content.ctaDescription}</p>}
            </div>
            <a
              className="why-button why-button-light"
              href={quoteHref}
              {...quoteLinkProps}
            >
              {button}
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>
      </main>
      <footer className="why-footer why-container">
        <div>
          <Link href={`/${locale}`} className="why-footer-brand">
            MAGIE<span>FACILITY SERVICE C&amp;D</span>
          </Link>
          <p>{company.about || t.footer}</p>
        </div>
        <div className="why-footer-bottom">
          <span>
            © {new Date().getFullYear()}{" "}
            {company.tradeName || "MAGIE Facility Service C&D"}
          </span>
          <span>{t.brand}</span>
        </div>
      </footer>
    </div>
  );
}
