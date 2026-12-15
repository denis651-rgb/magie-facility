import type { Locale } from "./config";
export const catalogMessages: Record<
  Locale,
  {
    areas: string;
    intro: string;
    all: string;
    results: string;
    count: (total: number) => string;
    empty: string;
    quoteTitle: string;
    quoteText: string;
    contact: string;
    explore: string;
    call: string;
    read: string;
    filter: string;
    subtitle: string;
  }
> = {
  es: {
    areas: "¿Qué servicio necesitas?",
    intro:
      "Selecciona un área para consultar sus servicios. En cada ficha encontrarás la descripción, las imágenes y las opciones de contacto.",
    all: "Todos",
    results: "Servicios disponibles",
    count: (total) => `${total} ${total === 1 ? "servicio" : "servicios"}`,
    empty: "Todavía no hay servicios publicados en esta categoría.",
    quoteTitle: "¿No sabes qué servicio necesitas?",
    quoteText:
      "Cuéntanos tus necesidades y te ayudaremos a encontrar una solución de limpieza y mantenimiento adaptada a tu espacio.",
    contact: "Consultar disponibilidad",
    explore: "Explorar servicios",
    call: "Llamar ahora",
    read: "Ver servicio",
    filter: "Ver servicios",
    subtitle: "Limpieza y mantenimiento profesional, adaptados a tu espacio.",
  },
  de: {
    areas: "Finden Sie die passende Leistung",
    intro:
      "Wählen Sie einen Bereich aus. Jede Leistungsseite enthält eine Beschreibung, Bilder und Kontaktmöglichkeiten.",
    all: "Alle Leistungen",
    results: "Verfügbare Leistungen",
    count: (total) => `${total} ${total === 1 ? "Leistung" : "Leistungen"}`,
    empty: "In diesem Bereich sind noch keine Leistungen veröffentlicht.",
    quoteTitle: "Welche Leistung passt zu Ihren Bedürfnissen?",
    quoteText:
      "Schildern Sie uns Ihren Bedarf. Wir helfen Ihnen, die passende Reinigungs- und Unterhaltslösung für Ihre Räume zu finden.",
    contact: "Verfügbarkeit anfragen",
    explore: "Leistungen entdecken",
    call: "Jetzt anrufen",
    read: "Leistung ansehen",
    filter: "Leistungen anzeigen",
    subtitle: "Professionelle Reinigung und Pflege, passend zu Ihren Räumen.",
  },
  fr: {
    areas: "Trouvez le service adapté à vos besoins",
    intro:
      "Sélectionnez un domaine pour découvrir ses services. Chaque fiche présente une description, des images et les possibilités de contact.",
    all: "Tous les services",
    results: "Services disponibles",
    count: (total) => `${total} ${total <= 1 ? "service" : "services"}`,
    empty: "Aucun service n’est encore publié dans cette catégorie.",
    quoteTitle: "Quel service vous conviendrait ?",
    quoteText:
      "Parlez-nous de vos besoins. Nous vous aiderons à trouver une solution de nettoyage et d’entretien adaptée à vos espaces.",
    contact: "Demander les disponibilités",
    explore: "Découvrir les services",
    call: "Appeler maintenant",
    read: "Voir le service",
    filter: "Voir les services",
    subtitle: "Nettoyage et entretien professionnels, adaptés à vos espaces.",
  },
  it: {
    areas: "Trova il servizio adatto alle tue esigenze",
    intro:
      "Seleziona un’area per scoprirne i servizi. Ogni scheda contiene una descrizione, immagini e le opzioni di contatto.",
    all: "Tutti i servizi",
    results: "Servizi disponibili",
    count: (total) => `${total} ${total === 1 ? "servizio" : "servizi"}`,
    empty: "Non ci sono ancora servizi pubblicati in questa categoria.",
    quoteTitle: "Non sai quale servizio ti serve?",
    quoteText:
      "Raccontaci le tue esigenze. Ti aiuteremo a trovare una soluzione di pulizia e manutenzione adatta ai tuoi spazi.",
    contact: "Verifica la disponibilità",
    explore: "Esplora i servizi",
    call: "Chiama ora",
    read: "Vedi il servizio",
    filter: "Vedi i servizi",
    subtitle: "Pulizia e manutenzione professionale su misura per i tuoi spazi.",
  },
};
