import Link from "next/link";
import { createElement, type ReactNode } from "react";
import type { Page, CompanySetting } from "@/payload-types";
import type { Locale } from "@/i18n/config";
import ValueIcon from "@/components/about/ValueIcon";
import InlineVisualText, { type VisualTextTag } from "@/components/visual-editor/InlineVisualText";
import "./why-choose-us.css";

export type WhyViewProps = {
  page: Page;
  locale: Locale;
  company: Pick<CompanySetting, "about" | "tradeName">;
  quoteHref: string;
  whatsapp: boolean;
  editorial?: ReactNode;
  catalog?: ReactNode;
};
export type WhyEditorControls = {
  onChange: (path: string, value: string) => void;
  onImage: () => void;
  imageURL?: string;
  editable: boolean;
};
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

export default function WhyChooseUsView({page, locale, company, quoteHref, whatsapp, editorial, catalog, controls}: WhyViewProps & { controls?: WhyEditorControls }) {
  const t = labels[locale];
  const content = page.whyChooseUs;
  const button = content?.buttonLabel || t.quote;
  // Keep indexes stable in editing mode, including temporarily empty required fields.
  const benefits = (controls ? content?.benefits : content?.benefits?.filter(item => item.title && item.description)) || [];
  const steps = (controls ? content?.steps : content?.steps?.filter(item => item.title && item.description)) || [];
  const commitments = (controls ? content?.commitments : content?.commitments?.filter(item => item.text)) || [];
  const imageID = typeof page.heroImage === "object" ? page.heroImage?.id : page.heroImage;
  const quoteLinkProps = whatsapp ? {target: "_blank", rel: "noopener noreferrer"} : {};
  const text = (path: string, value: string, label: string, as: VisualTextTag, className?: string, id?: string) => {
    const textClass = ['why-text', className].filter(Boolean).join(' ');
    return controls
      ? <InlineVisualText key={path} {...{path,value,label,as,id}} className={textClass} editable={controls.editable} onChange={controls.onChange} />
      : createElement(as, {className: textClass, id}, value);
  };
  return (
    <div className="why-page">
      <main>
        <section className="why-hero why-container" aria-labelledby="why-title">
          <div className="why-hero-copy">
            <p className="why-eyebrow">
              <span />
              {text("whyChooseUs.eyebrow", content?.eyebrow || t.brand, "Texto sobre el título", "span")}
            </p>
            {text("whyChooseUs.headline", content?.headline || page.title, "Título de presentación", "h1", undefined, "why-title")}
            {(content?.intro || controls?.editable) && text("whyChooseUs.intro", content?.intro || "", "Presentación breve", "p", "why-lead")}
          </div>
          <div className={`why-visual${imageID ? " why-visual-photo" : ""}`}>
            {controls && <button type="button" className="why-edit-image" onClick={controls.onImage}>Cambiar fotografía del banner</button>}
            {(controls ? controls.imageURL : imageID) ? (
              <img
                src={controls ? controls.imageURL : `/media/paginas/${page.id}?media=${imageID}`}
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
                {text("whyChooseUs.benefitsTitle", content?.benefitsTitle || t.benefits, "Título de beneficios", "h2", undefined, "why-benefits-title")}
                {(content?.benefitsIntro || controls?.editable) && text("whyChooseUs.benefitsIntro", content?.benefitsIntro || "", "Introducción de beneficios", "p")}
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
                    {text(`whyChooseUs.benefits.${index}.title`, item.title, `Título del beneficio ${index + 1}`, "h3")}
                    {text(`whyChooseUs.benefits.${index}.description`, item.description, `Descripción del beneficio ${index + 1}`, "p")}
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
              {text("whyChooseUs.processTitle", content?.processTitle || t.process, "Título del proceso", "h2", undefined, "why-process-title")}
              {(content?.processIntro || controls?.editable) && text("whyChooseUs.processIntro", content?.processIntro || "", "Introducción del proceso", "p")}
            </div>
            <ol className="why-steps">
              {steps.map((item, index) => (
                <li key={item.id || index}>
                  <span className="why-step-number" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    {text(`whyChooseUs.steps.${index}.title`, item.title, `Título del paso ${index + 1}`, "h3")}
                    {text(`whyChooseUs.steps.${index}.description`, item.description, `Descripción del paso ${index + 1}`, "p")}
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
                {text("whyChooseUs.commitmentsTitle", content?.commitmentsTitle || t.commitments, "Título de compromisos", "h2", undefined, "why-commitments-title")}
                {(content?.commitmentsIntro || controls?.editable) && text("whyChooseUs.commitmentsIntro", content?.commitmentsIntro || "", "Introducción de compromisos", "p")}
              </div>
              <ul>
                {commitments.map((item, index) => (
                  <li key={item.id || index}>
                    <span aria-hidden="true">✓</span>
                    {text(`whyChooseUs.commitments.${index}.text`, item.text, `Compromiso ${index + 1}`, "span")}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {page.content && (
          <section className="why-editorial why-container">
            {editorial}
          </section>
        )}
        {page.showServices && (
          <section className="why-container">
            {catalog}
          </section>
        )}

        <section className="why-cta" aria-labelledby="why-cta-title">
          <div className="why-container">
            <div>
              <p className="why-eyebrow">
                <span />
                MAGIE FACILITY SERVICE C&amp;D
              </p>
              {text("whyChooseUs.ctaTitle", content?.ctaTitle || t.cta, "Título del cierre", "h2", undefined, "why-cta-title")}
              {(content?.ctaDescription || controls?.editable) && text("whyChooseUs.ctaDescription", content?.ctaDescription || "", "Descripción del cierre", "p")}
            </div>
            <a
              className="why-button why-button-light"
              href={quoteHref}
              {...quoteLinkProps}
            >
              {text("whyChooseUs.buttonLabel", button, "Texto del botón de presupuesto", "span")}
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
