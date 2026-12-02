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
    empty: "Todavía no hay servicios publicados en esta categoría.",
    quoteTitle: "Hablemos de tus necesidades",
    quoteText:
      "Cuéntanos qué espacio necesitas atender, dónde se encuentra y con qué frecuencia requieres el servicio. Con esa información podremos preparar una propuesta adaptada a tu solicitud.",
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
    empty: "In diesem Bereich sind noch keine Leistungen veröffentlicht.",
    quoteTitle: "Sprechen wir über Ihre Bedürfnisse",
    quoteText:
      "Beschreiben Sie uns Ihre Räume, deren Standort und die gewünschte Häufigkeit. So können wir eine passende Offerte vorbereiten.",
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
    empty: "Aucun service n’est encore publié dans cette catégorie.",
    quoteTitle: "Parlons de vos besoins",
    quoteText:
      "Précisez les espaces concernés, leur emplacement et la fréquence souhaitée. Ces informations nous permettront de préparer une proposition adaptée à votre demande.",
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
    empty: "Non ci sono ancora servizi pubblicati in questa categoria.",
    quoteTitle: "Parliamo delle tue esigenze",
    quoteText:
      "Descrivi gli spazi da trattare, dove si trovano e la frequenza desiderata. Queste informazioni ci permetteranno di preparare una proposta adatta alla tua richiesta.",
    contact: "Verifica la disponibilità",
    explore: "Esplora i servizi",
    call: "Chiama ora",
    read: "Vedi il servizio",
    filter: "Vedi i servizi",
    subtitle: "Pulizia e manutenzione professionale su misura per i tuoi spazi.",
  },
};
