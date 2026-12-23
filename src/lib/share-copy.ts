import type { Locale } from "@/i18n/config";

const copy = {
  es: { home: "Limpieza profesional en Suiza | MAGIE", description: "Servicios profesionales de limpieza y mantenimiento para hogares, empresas e instalaciones en Suiza. Solicita una cotización.", about: "Conoce a MAGIE y nuestro compromiso con la limpieza profesional y el mantenimiento de instalaciones en Suiza.", services: "Descubre nuestros servicios especializados de limpieza y mantenimiento integral en Suiza.", projects: "Descubre los trabajos realizados por MAGIE y los resultados de nuestro equipo de limpieza profesional.", contact: "Contacta con MAGIE y solicita una cotización personalizada de limpieza y mantenimiento en Suiza.", why: "Descubre por qué confiar en MAGIE para el cuidado profesional de tus instalaciones." },
  de: { home: "Professionelle Reinigung in der Schweiz | MAGIE", description: "Professionelle Reinigung und Unterhalt für Haushalte, Unternehmen und Anlagen in der Schweiz. Fordern Sie eine Offerte an.", about: "Lernen Sie MAGIE und unser Engagement für professionelle Reinigung und Unterhalt in der Schweiz kennen.", services: "Entdecken Sie unsere spezialisierten Reinigungs- und Unterhaltsdienstleistungen in der Schweiz.", projects: "Entdecken Sie die Referenzen und Ergebnisse unseres professionellen Reinigungsteams.", contact: "Kontaktieren Sie MAGIE für eine individuelle Offerte für Reinigung und Unterhalt in der Schweiz.", why: "Erfahren Sie, warum MAGIE Ihr Partner für die professionelle Pflege Ihrer Anlagen ist." },
  fr: { home: "Nettoyage professionnel en Suisse | MAGIE", description: "Nettoyage et entretien professionnels pour logements, entreprises et installations en Suisse. Demandez un devis.", about: "Découvrez MAGIE et notre engagement pour le nettoyage professionnel et l’entretien des installations en Suisse.", services: "Découvrez nos prestations spécialisées de nettoyage et d’entretien en Suisse.", projects: "Découvrez les réalisations de MAGIE et les résultats de notre équipe de nettoyage professionnel.", contact: "Contactez MAGIE pour un devis personnalisé de nettoyage et d’entretien en Suisse.", why: "Découvrez pourquoi faire confiance à MAGIE pour l’entretien professionnel de vos installations." },
  it: { home: "Pulizie professionali in Svizzera | MAGIE", description: "Pulizie e manutenzione professionali per abitazioni, aziende e impianti in Svizzera. Richiedi un preventivo.", about: "Scopri MAGIE e il nostro impegno per le pulizie professionali e la manutenzione in Svizzera.", services: "Scopri i nostri servizi specializzati di pulizia e manutenzione in Svizzera.", projects: "Scopri i lavori realizzati da MAGIE e i risultati del nostro team di pulizie professionali.", contact: "Contatta MAGIE per un preventivo personalizzato di pulizia e manutenzione in Svizzera.", why: "Scopri perché affidarti a MAGIE per la cura professionale dei tuoi spazi." },
} as const;

export type ShareDesign = "home" | "about" | "services" | "projects" | "contact" | "why-choose-us" | "standard" | "service";
export type ShareFields = {
  title?: unknown;
  seoTitle?: unknown;
  seoDescription?: unknown;
  summary?: unknown;
};
export function cleanShareText(value: unknown, limit: number) {
  const text = typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
  if (text.length <= limit) return text;
  const cut = text.slice(0, limit - 1);
  const boundary = cut.lastIndexOf(" ");
  return (boundary > limit * .65 ? cut.slice(0, boundary) : cut).trimEnd() + "…";
}

export function shareCopy(locale: Locale, design: ShareDesign, fields: ShareFields = {}) {
  const t = copy[locale];
  const defaultDescription = design === "why-choose-us" ? t.why
    : design === "home" || design === "standard" || design === "service" ? t.description : t[design];
  const fallbackTitle = design === "home" ? t.home : cleanShareText(fields.title, 60) || t.home;
  return {
    title: cleanShareText(fields.seoTitle, 60) || fallbackTitle,
    description: cleanShareText(fields.seoDescription, 150) || cleanShareText(fields.summary, 150) || defaultDescription,
  };
}

export const shareLocales = { es: "es_ES", de: "de_CH", fr: "fr_CH", it: "it_CH" } as const;
