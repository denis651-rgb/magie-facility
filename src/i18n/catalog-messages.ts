import type { Locale } from "./config";
export const catalogMessages: Record<
  Locale,
  {
    areas: string;
    intro: string;
    all: string;
    results: string;
    empty: string;
    quoteTitle: string;
    quoteText: string;
    contact: string;
  }
> = {
  es: {
    areas: "Encuentra el servicio que necesitas",
    intro:
      "Selecciona un área para consultar sus servicios. En cada ficha encontrarás la descripción, las imágenes y las opciones de contacto.",
    all: "Todos los servicios",
    results: "Servicios disponibles",
    empty: "Todavía no hay servicios publicados en esta categoría.",
    quoteTitle: "Hablemos de tus necesidades",
    quoteText:
      "Cuéntanos qué espacio necesitas atender, dónde se encuentra y con qué frecuencia requieres el servicio. Con esa información podremos preparar una propuesta adaptada a tu solicitud.",
    contact: "Consultar disponibilidad",
  },
  de: {
    areas: "Finden Sie die passende Leistung",
    intro:
      "Wählen Sie einen Bereich aus. Jede Leistungsseite enthält eine Beschreibung, Bilder und Kontaktmöglichkeiten.",
    all: "Alle Leistungen",
    results: "Verfügbare Leistungen",
    empty: "In diesem Bereich sind noch keine Leistungen veröffentlicht.",
    quoteTitle: "Sprechen wir über Ihre Bedürfnisse",
    quoteText:
      "Beschreiben Sie uns Ihre Räume, deren Standort und die gewünschte Häufigkeit. So können wir eine passende Offerte vorbereiten.",
    contact: "Verfügbarkeit anfragen",
  },
  fr: {
    areas: "Trouvez le service adapté à vos besoins",
    intro:
      "Sélectionnez un domaine pour découvrir ses services. Chaque fiche présente une description, des images et les possibilités de contact.",
    all: "Tous les services",
    results: "Services disponibles",
    empty: "Aucun service n’est encore publié dans cette catégorie.",
    quoteTitle: "Parlons de vos besoins",
    quoteText:
      "Précisez les espaces concernés, leur emplacement et la fréquence souhaitée. Ces informations nous permettront de préparer une proposition adaptée à votre demande.",
    contact: "Demander les disponibilités",
  },
  it: {
    areas: "Trova il servizio adatto alle tue esigenze",
    intro:
      "Seleziona un’area per scoprirne i servizi. Ogni scheda contiene una descrizione, immagini e le opzioni di contatto.",
    all: "Tutti i servizi",
    results: "Servizi disponibili",
    empty: "Non ci sono ancora servizi pubblicati in questa categoria.",
    quoteTitle: "Parliamo delle tue esigenze",
    quoteText:
      "Descrivi gli spazi da trattare, dove si trovano e la frequenza desiderata. Queste informazioni ci permetteranno di preparare una proposta adatta alla tua richiesta.",
    contact: "Verifica la disponibilità",
  },
};
