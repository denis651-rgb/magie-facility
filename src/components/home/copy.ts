import type { Locale } from "@/i18n/config";

export type PurposePillar = {
  title: string;
  text: string;
};

export type PurposeCopy = {
  eyebrow: string;
  title: string;
  intro: string;
  missionTitle: string;
  missionText: string;
  visionTitle: string;
  visionText: string;
  pillars: PurposePillar[];
};

export type CompareItemCopy = {
  id: string;
  tag: string;
  title: string;
  description: string;
  beforeSrc: string;
  afterSrc: string;
  beforeAlt: string;
  afterAlt: string;
  beforeStyle?: React.CSSProperties;
};

export type CompareCopy = {
  eyebrow: string;
  title: string;
  intro: string;
  beforeLabel: string;
  afterLabel: string;
  items: CompareItemCopy[];
};

export type HomeQuoteCopy = {
  eyebrow: string;
  title: string;
  intro: string;
  badge: string;
  nameLabel: string;
  namePlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  cantonLabel: string;
  cantonPlaceholder: string;
  serviceLabel: string;
  servicePlaceholder: string;
  servicesList: string[];
  messageLabel: string;
  messagePlaceholder: string;
  submitButton: string;
  disclaimer: string;
  directWhatsAppPrompt: string;
};

export type HomeCopy = {
  headline: string;
  intro: string;
  trustBadges: string[];
  stats: { value: string; label: string }[];
  purpose: PurposeCopy;
  compare: CompareCopy;
  quoteForm: HomeQuoteCopy;
  sectorsTitle: string;
  sectorsIntro: string;
  sectors: { title: string; description: string; tag: string }[];
  aboutTitle: string;
  aboutText: string;
  serviceTitle: string;
  serviceText: string;
  servicePrompt: string;
  why: string;
  whyTitle: string;
  whyText: string;
  qualities: { title: string; text: string }[];
  testimonialsTitle: string;
  testimonialsIntro: string;
  testimonials: { name: string; role: string; location: string; text: string; rating: number }[];
  coverageTitle: string;
  coverageIntro: string;
  cantons: string[];
  guaranteeTitle: string;
  guaranteeText: string;
  process: string;
  processTitle: string;
  steps: { title: string; text: string }[];
  contactText: string;
  projectText: string;
  imageAlt: string;
};

export const homeCopy: Record<Locale, HomeCopy> = {
  es: {
    headline: "Servicios integrales de limpieza y mantenimiento profesional en Suiza.",
    intro: "Soluciones de alta calidad para empresas, comunidades de propietarios y residencias. Maquinaria especializada, personal asegurado y cumplimiento estricto de estándares suizos.",
    trustBadges: [
      "Cotización personalizada en 24h",
      "Personal asegurado contra todo riesgo (RC)",
      "Tecnología ecológica y agua pura desmineralizada",
    ],
    stats: [
      { value: "+5", label: "Años de experiencia en Suiza" },
      { value: "100%", label: "Garantía de satisfacción y cumplimiento" },
      { value: "+300", label: "Intervenciones y proyectos completados" },
      { value: "4", label: "Idiomas de atención (ES, DE, FR, IT)" },
    ],
    purpose: {
      eyebrow: "Nuestra identidad",
      title: "Una empresa con propósito",
      intro: "Consolidados en Suiza como una alternativa de referencia en limpieza técnica y mantenimiento para empresas, comunidades y residencias de alto nivel.",
      missionTitle: "Nuestra Misión",
      missionText: "Brindar servicios de excelencia con rigor técnico, garantizando entornos de trabajo y convivencia higiénicos, saludables y confortables bajo los más altos estándares suizos.",
      visionTitle: "Visión y Compromiso",
      visionText: "Liderar el sector combinando puntualidad estricta, discreción profesional y tecnología de vanguardia respetuosa con el medio ambiente.",
      pillars: [
        {
          title: "Seguridad y normativa SUVA",
          text: "Personal asegurado a todo riesgo (RC) con formación técnica y equipamiento homologado para trabajos de altura.",
        },
        {
          title: "Tecnología de agua pura",
          text: "Sistemas de ósmosis y pértigas telescópicas para cristales y fachadas sin huellas químicas ni residuos de cal.",
        },
        {
          title: "Discreción y flexibilidad",
          text: "Planes operativos adaptados a tus horarios comerciales o residenciales, sin alterar tu ritmo de vida ni tu privacidad.",
        },
      ],
    },
    compare: {
      eyebrow: "Resultados reales",
      title: "Antes & Después",
      intro: "Desliza el separador central para comprobar la transformación que logramos en cada tipo de superficie e instalación.",
      beforeLabel: "Antes",
      afterLabel: "Después",
      items: [
        {
          id: "fachada",
          tag: "Fachadas y Vidrios",
          title: "Restauración integral de fachada corporativa y cristales",
          description: "Eliminación de manchas de polución, hollín y cal en edificio corporativo. Despliegue de agua pura desmineralizada para devolver la luminosidad y blancura arquitectónica.",
          beforeSrc: "/images/compare/fachada-antes.jpg",
          afterSrc: "/images/compare/fachada-despues.jpg",
          beforeAlt: "Fachada y ventanales con suciedad acumulada",
          afterAlt: "Fachada restaurada y cristales totalmente limpios",
        },
        {
          id: "oficina",
          tag: "Espacios de Trabajo",
          title: "Puesta a punto y desinfección de oficinas corporativas",
          description: "Limpieza intensiva de puestos de trabajo, aspirado e higienización de moqueta, desinfección de mobiliario y abrillantado de ventanales perimetrales.",
          beforeSrc: "/images/compare/oficina-antes.jpg",
          afterSrc: "/images/compare/oficina-despues.jpg",
          beforeAlt: "Oficina sucia y desordenada antes de la intervención",
          afterAlt: "Oficina impecable, higienizada y ordenada",
        },
        {
          id: "cocina",
          tag: "Zonas Comunes y Office",
          title: "Desengrase técnico y desinfección profunda de cocina",
          description: "Tratamiento desengrasante exhaustivo en azulejos, fregadero de acero inoxidable, encimeras y armarios para garantizar estándares sanitarios máximos.",
          beforeSrc: "/images/compare/cocina-antes.jpg",
          afterSrc: "/images/compare/cocina-despues.jpg",
          beforeAlt: "Cocina con grasa y suciedad acumulada",
          afterAlt: "Cocina desengrasada, desinfectada y brillante",
        },
      ],
    },
    quoteForm: {
      eyebrow: "Ponte en contacto",
      title: "Cotiza con nosotros",
      intro: "Recibe una propuesta detallada en menos de 24 horas, ajustada a tus requerimientos y sin compromiso.",
      badge: "Cotización sin compromiso en 24h · Atención multilingüe directa",
      nameLabel: "Nombre completo o Empresa",
      namePlaceholder: "Ej. Jean Dupont / Régie Immobilière",
      phoneLabel: "Teléfono / WhatsApp",
      phonePlaceholder: "+41 79 123 45 67",
      cantonLabel: "Cantón o Ciudad",
      cantonPlaceholder: "Ej. Zúrich, Ginebra, Lausana, Basilea...",
      serviceLabel: "Servicio de interés",
      servicePlaceholder: "Selecciona el servicio que buscas",
      servicesList: [
        "Limpieza de oficinas y espacios corporativos",
        "Mantenimiento de edificios y Régies (comunidades)",
        "Limpieza de vidrios y fachadas en altura",
        "Limpieza de entrega de piso / Fin de obra (État des lieux)",
        "Tratamiento y abrillantado de suelos nobles",
        "Limpieza residencial profunda y chalets",
        "Otro servicio especializado",
      ],
      messageLabel: "Detalles del espacio o requerimiento",
      messagePlaceholder: "Cuéntanos sobre metros cuadrados aproximados, periodicidad o particularidades de la instalación...",
      submitButton: "Solicitar cotización personalizada",
      disclaimer: "Tus datos son tratados con estricta confidencialidad bajo la legislación suiza de protección de datos.",
      directWhatsAppPrompt: "¿Prefieres escribirnos directamente por WhatsApp?",
    },
    sectorsTitle: "Sectores que atendemos",
    sectorsIntro: "Trabajamos en oficinas, restaurantes, consultorios, casas privadas, gimnasios, supermercados, farmacias, canchas y más. Adaptamos nuestro servicio a cada espacio.",
    sectors: [
      {
        title: "Oficinas y consultorios",
        description: "Limpieza profesional de oficinas, despachos y consultorios con discreción, orden y puntualidad.",
        tag: "Corporativo",
      },
      {
        title: "Restaurantes y comercios",
        description: "Atendemos restaurantes, supermercados, farmacias y locales comerciales con altos estándares de higiene.",
        tag: "Comercial",
      },
      {
        title: "Casas privadas y chalets",
        description: "Limpieza detallada de casas privadas, chalets y residencias, cuidando cada superficie y acabado.",
        tag: "Residencial",
      },
      {
        title: "Gimnasios, canchas y espacios comunes",
        description: "Mantenimiento de gimnasios, canchas, edificios y zonas comunes para espacios limpios y seguros.",
        tag: "Deportivo y comunitario",
      },
    
    ],
    aboutTitle: "Servicios profesionales de limpieza en Suiza.",
    aboutText: "Ofrecemos servicios de limpieza profesional y confiable para empresas, comunidades y residencias en Suiza. Contamos con personal capacitado, maquinaria especializada y productos de primera calidad.",
    serviceTitle: "Nuestros Servicios",
    serviceText: "Descubre nuestra gama de servicios adaptados a cada necesidad.",
    servicePrompt: "¿Buscas un servicio específico?",
    why: "¿Por qué elegirnos?",
    whyTitle: "Compromiso con la excelencia suiza.",
    whyText: "Nos destacamos por nuestra puntualidad, rigurosidad y atención meticulosa a cada detalle.",
    qualities: [
      { title: "Personal Asegurado", text: "Cobertura de responsabilidad civil y cumplimiento de normativas suizas." },
      { title: "Productos Ecológicos", text: "Utilizamos productos biodegradables y seguros para las personas y el entorno." },
      { title: "Equipos de Vanguardia", text: "Maquinaria profesional de alta eficiencia para acabados impecables." },
    ],
    testimonialsTitle: "Lo que dicen nuestros clientes",
    testimonialsIntro: "Empresas, administraciones inmobiliarias y particulares confían en nuestro servicio.",
    testimonials: [
      {
        name: "Marc D.",
        role: "Gestor de Régie Inmobiliaria",
        location: "Ginebra",
        text: "MAGIE gestiona la limpieza de tres de nuestros inmuebles en Ginebra. La regularidad y la entrega en estados de salida (État des lieux) son impecables.",
        rating: 5,
      },
      {
        name: "Sophie M.",
        role: "Directora de Operaciones",
        location: "Zúrich",
        text: "Puntualidad suiza y una atención impecable al detalle en nuestras oficinas. Su equipo es muy profesional y respetuoso con la privacidad.",
        rating: 5,
      },
      {
        name: "Christian B.",
        role: "Propietario Residencial",
        location: "Lausana",
        text: "Contraté el hidrolavado de terrazas y limpieza de cristales en altura. La diferencia fue asombrosa y el trato, de diez.",
        rating: 5,
      },
    ],
    coverageTitle: "Área de cobertura: Berna y alrededores",
    coverageIntro: "Cubrimos el cantón de Berna y sus alrededores, y también atendemos otras regiones de Suiza con equipos móviles listos para intervenir.",
    cantons: ["Berna", "Alrededores de Berna", "Biel/Bienne", "Thun", "Interlaken", "Otros cantones de Suiza"],
    guaranteeTitle: "Garantía de Satisfacción MAGIE",
    guaranteeText: "Si algún detalle de la intervención no queda completamente a tu entera satisfacción, nuestro equipo regresa a revisarlo y repasarlo sin coste adicional.",
    process: "Nuestro proceso",
    processTitle: "Cómo trabajamos contigo.",
    steps: [
      { title: "1. Consulta inicial", text: "Escríbenos por WhatsApp o llamada indicando el tipo de espacio y la intervención requerida." },
      { title: "2. Cotización en 24h", text: "Analizamos tu solicitud y preparamos una propuesta clara y sin sorpresas." },
      { title: "3. Ejecución profesional (100% garantizada)", text: "Acordamos la fecha idónea y nuestro equipo acude puntualmente con todo el equipo técnico necesario. El trabajo es 100% GARANTIZADO: si algo no queda como esperabas, lo corregimos." },
    
    ],
    contactText: "Cuéntanos sobre tu proyecto o instalación y recibe una cotización personalizada.",
    projectText: "Una muestra de intervenciones recientes ejecutadas por nuestro equipo técnico.",
    imageAlt: "Equipo profesional de MAGIE Facility Service C&D",
  },

  de: {
    headline: "Umfassende professionelle Reinigungs- und Wartungsdienste in der Schweiz.",
    intro: "Hochwertige Lösungen für Unternehmen, Eigentümergemeinschaften und Privathaushalte. Spezialisierte Ausrüstung, versichertes Personal und strenge Einhaltung von Schweizer Qualitätsstandards.",
    trustBadges: [
      "Individuelle Offerte innert 24 Std.",
      "Vollständig haftpflichtversichertes Personal (RC)",
      "Ökologische Technologie mit Reinwasser",
    ],
    stats: [
      { value: "+5", label: "Jahre Erfahrung in der Schweiz" },
      { value: "100%", label: "Zufriedenheits- und Qualitätsgarantie" },
      { value: "+300", label: "Erfolgreich abgeschlossene Projekte" },
      { value: "4", label: "Betreuungssprachen (ES, DE, FR, IT)" },
    ],
    purpose: {
      eyebrow: "Unsere Identität",
      title: "Ein Unternehmen mit Ziel und Vision",
      intro: "In der Schweiz als Referenzpartner für technische Reinigung und Unterhalt für Unternehmen, Liegenschaften und anspruchsvolle Residenzen etabliert.",
      missionTitle: "Unsere Mission",
      missionText: "Präzise Reinigungsdienstleistungen mit höchster technischer Sorgfalt zu erbringen, um hygienische, gesunde und repräsentative Arbeits- und Lebensräume zu sichern.",
      visionTitle: "Vision & Werte",
      visionText: "Durch kompromisslose Pünktlichkeit, absolute Diskretion und umweltschonende Spitzentechnologien die Massstäbe der Branche zu setzen.",
      pillars: [
        {
          title: "Sicherheit & SUVA-Konformität",
          text: "Qualifiziertes Personal mit umfassender Haftpflichtversicherung und zertifizierter Schutzausrüstung für Höhenarbeiten.",
        },
        {
          title: "Reinwasser-Technologie",
          text: "Modernste Osmosesysteme für streifenfreie Fenster und Fassaden ohne chemische Rückstände.",
        },
        {
          title: "Diskretion & Flexibilität",
          text: "Einsatzpläne abgestimmt auf Ihren Betriebsablauf oder Ihre Privatsphäre, ohne den Alltag zu stören.",
        },
      ],
    },
    compare: {
      eyebrow: "Echte Ergebnisse",
      title: "Vorher & Nachher",
      intro: "Verschieben Sie den Regler in der Mitte, um die sichtbare Verwandlung auf verschiedenen Oberflächen zu entdecken.",
      beforeLabel: "Vorher",
      afterLabel: "Nachher",
      items: [
        {
          id: "fachada",
          tag: "Fassaden & Fenster",
          title: "Umfassende Reinigung und Sanierung von Fassade und Verglasung",
          description: "Beseitigung von Feinstaub, Russ und Witterungsspuren an einem Bürogebäude mit Reinwasser-Technologie.",
          beforeSrc: "/images/compare/fachada-antes.jpg",
          afterSrc: "/images/compare/fachada-despues.jpg",
          beforeAlt: "Verschmutzte Fassade vor der Reinigung",
          afterAlt: "Strahlend weisse Fassade und saubere Fenster",
        },
        {
          id: "oficina",
          tag: "Büro & Arbeitsplätze",
          title: "Tiefenreinigung und Desinfektion von Geschäftsräumen",
          description: "Komplette Reinigung der Arbeitsplätze, Teppich-Sprühextraktion, Möbeldesinfektion und streifenfreie Fensterreinigung.",
          beforeSrc: "/images/compare/oficina-antes.jpg",
          afterSrc: "/images/compare/oficina-despues.jpg",
          beforeAlt: "Verschmutzte Büroräume vor der Reinigung",
          afterAlt: "Hygienisch saubere und geordnete Arbeitsumgebung",
        },
        {
          id: "cocina",
          tag: "Teeküchen & Pausenräume",
          title: "Professionelle Entfettung und Desinfektion von Küchenzonen",
          description: "Entfettung von Plättli, Edelstahl-Spülen und Arbeitsflächen für höchste Hygiene nach Schweizer Vorschriften.",
          beforeSrc: "/images/compare/cocina-antes.jpg",
          afterSrc: "/images/compare/cocina-despues.jpg",
          beforeAlt: "Verschmutzte Teeküche vor der Reinigung",
          afterAlt: "Makellos entfettete und desinfizierte Teeküche",
        },
      ],
    },
    quoteForm: {
      eyebrow: "Kontaktieren Sie uns",
      title: "Offerte anfordern",
      intro: "Erhalten Sie ein massgeschneidertes, unverbindliches Angebot innert 24 Stunden.",
      badge: "Unverbindliche Offerte in 24h · 4 Sprachen verfügbar",
      nameLabel: "Vollständiger Name oder Firma",
      namePlaceholder: "z.B. Hans Müller / Liegenschaftsverwaltung",
      phoneLabel: "Telefon / WhatsApp",
      phonePlaceholder: "+41 79 123 45 67",
      cantonLabel: "Kanton oder Stadt",
      cantonPlaceholder: "z.B. Zürich, Basel, Bern, Genf...",
      serviceLabel: "Gewünschte Dienstleistung",
      servicePlaceholder: "Wählen Sie Ihren Bereich aus",
      servicesList: [
        "Büro- und Geschäftsreinigung",
        "Liegenschaftsunterhalt & Hauswartung",
        "Fenster- und Fassadenreinigung in der Höhe",
        "Umzugs- und Baureinigung mit Abnahmegarantie",
        "Bodenpflege und Glanzversiegelung",
        "Privatreinigung für Residenzen und Chalets",
        "Weitere Spezialdienstleistungen",
      ],
      messageLabel: "Details zum Objekt oder Anliegen",
      messagePlaceholder: "Angaben zu Quadratmetern, Reinigungsintervall oder spezifischen Anforderungen...",
      submitButton: "Persönliche Offerte anfordern",
      disclaimer: "Ihre Daten werden gemäss Schweizer Datenschutzgesetzgebung streng vertraulich behandelt.",
      directWhatsAppPrompt: "Möchten Sie lieber direkt per WhatsApp anfragen?",
    },
    sectorsTitle: "Bereiche, die wir betreuen",
    sectorsIntro: "Wir stimmen unsere Protokolle und Maschinen präzise auf die Anforderungen Ihres Objekts ab.",
    sectors: [
      { title: "Unternehmen & Büros", description: "Regelmässiger Unterhalt, Konferenzräume und Arbeitsplätze mit höchster Diskretion.", tag: "Gewerbe" },
      { title: "Wohnanlagen & Verwaltungen", description: "Treppenhäuser, Fenster, Keller und Garagen mit verlässlicher Periodizität.", tag: "Immobilien" },
      { title: "Bau- & Endreinigung", description: "Gründliche Reinigung für reibungslose Wohnungsübergaben mit Abnahmegarantie.", tag: "Spezial" },
      { title: "Residenzen & Chalets", description: "Hochwertige Pflege von Parkett, Panoramafenstern, Teppichen und Terrassen.", tag: "Premium" },
    ],
    aboutTitle: "Professionelle Reinigungsdienste in der Schweiz.",
    aboutText: "Zuverlässige und professionelle Reinigungsdienstleistungen für Firmen, Liegenschaften und Residenzen in der Schweiz mit modernster Ausrüstung.",
    serviceTitle: "Unsere Dienstleistungen",
    serviceText: "Entdecken Sie unser breites Angebot für jeden Reinigungsbedarf.",
    servicePrompt: "Suchen Sie einen bestimmten Service?",
    why: "Warum wir?",
    whyTitle: "Schweizer Qualitätsanspruch und Präzision.",
    whyText: "Wir zeichnen uns durch Pünktlichkeit, Zuverlässigkeit und höchste Detailtreue aus.",
    qualities: [
      { title: "Versichertes Personal", text: "Volle Betriebshaftpflichtversicherung und Einhaltung aller Schweizer Vorschriften." },
      { title: "Ökologische Produkte", text: "Verwendung biologisch abbaubarer und umweltschonender Reinigungsmittel." },
      { title: "Modernste Technik", text: "Hochleistungsmaschinen für makellose und langlebige Ergebnisse." },
    ],
    testimonialsTitle: "Kundenstimmen",
    testimonialsIntro: "Unternehmen, Verwaltungen und Privatkunden schätzen unsere Verlässlichkeit.",
    testimonials: [
      {
        name: "Marc D.",
        role: "Immobilienverwalter",
        location: "Genf",
        text: "MAGIE betreut drei unserer Liegenschaften. Die Regelmässigkeit und die Wohnungsübergaben klappen stets einwandfrei.",
        rating: 5,
      },
      {
        name: "Sophie M.",
        role: "Leiterin Operations",
        location: "Zürich",
        text: "Schweizer Pünktlichkeit und ausserordentliche Sorgfalt in unseren Büros. Das Team arbeitet absolut diskret.",
        rating: 5,
      },
      {
        name: "Christian B.",
        role: "Hausbesitzer",
        location: "Lausanne",
        text: "Die Terrassen- und Fensterreinigung hat meine Erwartungen übertroffen. Sehr freundlicher und professioneller Service.",
        rating: 5,
      },
    ],
    coverageTitle: "Einsatzgebiete in der Schweiz",
    coverageIntro: "Mit mobilen Einheiten in den wichtigsten Kantonen rasch vor Ort.",
    cantons: ["Zürich", "Genf", "Waadt (Lausanne, Montreux)", "Basel", "Bern", "Umliegende Kantone"],
    guaranteeTitle: "MAGIE Zufriedenheitsgarantie",
    guaranteeText: "Sollte ein Detail nicht Ihren vollen Erwartungen entsprechen, bessert unser Team ohne Zusatzkosten nach.",
    process: "Unser Ablauf",
    processTitle: "So arbeiten wir mit Ihnen.",
    steps: [
      { title: "1. Anfrage", text: "Kontaktieren Sie uns per WhatsApp oder Anruf mit Ihren Objektdaten." },
      { title: "2. Offerte in 24h", text: "Wir erstellen ein transparentes und massgeschneidertes Angebot." },
      { title: "3. Ausführung", text: "Unser Team erscheint pünktlich mit dem kompletten Spezialequipment." },
    ],
    contactText: "Beschreiben Sie uns Ihr Anliegen und erhalten Sie eine massgeschneiderte Offerte.",
    projectText: "Ausgewählte Arbeiten unseres Fachteams in Schweizer Objekten.",
    imageAlt: "Fachpersonal von MAGIE Facility Service C&D",
  },

  fr: {
    headline: "Services complets de nettoyage et de maintenance professionnelle en Suisse.",
    intro: "Prestations d’excellence pour entreprises, régies immobilières et particuliers. Équipements de pointe, personnel assuré et conformité rigoureuse aux standards suisses.",
    trustBadges: [
      "Devis personnalisé en moins de 24h",
      "Personnel entièrement assuré (RC professionnelle)",
      "Technologie écologique à l'eau pure déminéralisée",
    ],
    stats: [
      { value: "+5", label: "Années d’expérience en Suisse" },
      { value: "100%", label: "Garantie de satisfaction et conformité" },
      { value: "+300", label: "Projets et interventions réalisés" },
      { value: "4", label: "Langues de service (ES, DE, FR, IT)" },
    ],
    purpose: {
      eyebrow: "Notre identité",
      title: "Une entreprise avec une mission",
      intro: "Établie en Suisse comme partenaire de référence en nettoyage technique et conciergerie pour entreprises, régies et résidences d'exception.",
      missionTitle: "Notre Mission",
      missionText: "Assurer des environnements impeccables, sains et accueillants grâce à une rigueur technique sans compromis et selon les normes suisses les plus strictes.",
      visionTitle: "Vision & Valeurs",
      visionText: "Allier ponctualité exemplaire, discrétion absolue et technologies de nettoyage écologiques et durables.",
      pillars: [
        {
          title: "Sécurité & Normes SUVA",
          text: "Personnel qualifié, assuré en responsabilité civile et équipé de matériel homologué pour les travaux d'accès difficile.",
        },
        {
          title: "Technologie eau pure",
          text: "Systèmes d'osmose et perches télescopiques pour des vitres limpides sans produits chimiques ni traces de calcaire.",
        },
        {
          title: "Discrétion & Flexibilité",
          text: "Interventions planifiées selon vos impératifs professionnels ou résidentiels, dans le respect total de votre sphère privée.",
        },
      ],
    },
    compare: {
      eyebrow: "Résultats concrets",
      title: "Avant & Après",
      intro: "Déplacez le curseur central pour apprécier la transformation réalisée sur chaque type d'installation.",
      beforeLabel: "Avant",
      afterLabel: "Après",
      items: [
        {
          id: "fachada",
          tag: "Façades & Vitrages",
          title: "Rénovation intégrale de façade commerciale et vitres",
          description: "Élimination des dépôts de pollution, de suie et de calcaire sur un immeuble de bureaux à l'eau pure déminéralisée.",
          beforeSrc: "/images/compare/fachada-antes.jpg",
          afterSrc: "/images/compare/fachada-despues.jpg",
          beforeAlt: "Façade encrassée avant intervention",
          afterAlt: "Façade restaurée et vitres éclatantes",
        },
        {
          id: "oficina",
          tag: "Bureaux & Entreprises",
          title: "Nettoyage en profondeur et assainissement d'espaces de travail",
          description: "Désinfection des postes de travail, aspiration et détachage de moquette, nettoyage des vitrages panoramiques.",
          beforeSrc: "/images/compare/oficina-antes.jpg",
          afterSrc: "/images/compare/oficina-despues.jpg",
          beforeAlt: "Bureaux encombrés et poussiéreux avant nettoyage",
          afterAlt: "Bureaux ordonnés, désinfectés et impeccables",
        },
        {
          id: "cocina",
          tag: "Cuisines & Espaces communs",
          title: "Dégraissage technique et désinfection de kitchenette",
          description: "Traitement dégraissant approfondi des crédences, plans de travail et surfaces inox pour une hygiène irréprochable.",
          beforeSrc: "/images/compare/cocina-antes.jpg",
          afterSrc: "/images/compare/cocina-despues.jpg",
          beforeAlt: "Cuisine encrassée avant traitement",
          afterAlt: "Cuisine dégraissée, brillante et purifiée",
        },
      ],
    },
    quoteForm: {
      eyebrow: "Contactez-nous",
      title: "Demandez votre devis",
      intro: "Recevez une proposition détaillée et sans engagement sous 24 heures.",
      badge: "Devis sans engagement sous 24h · Service multilingue direct",
      nameLabel: "Nom complet ou Entreprise",
      namePlaceholder: "Ex. Jean Dupont / Régie Immobilière",
      phoneLabel: "Téléphone / WhatsApp",
      phonePlaceholder: "+41 79 123 45 67",
      cantonLabel: "Canton ou Ville",
      cantonPlaceholder: "Ex. Genève, Lausanne, Zurich, Bâle...",
      serviceLabel: "Prestation souhaitée",
      servicePlaceholder: "Sélectionnez votre prestation",
      servicesList: [
        "Nettoyage de bureaux et surfaces commerciales",
        "Entretien d'immeubles et régies immobilières",
        "Nettoyage de vitres et façades en hauteur",
        "Nettoyage de fin de bail / État des lieux garanti",
        "Traitement et lustrage de sols nobles",
        "Nettoyage résidentiel et chalets de prestige",
        "Autre intervention spécialisée",
      ],
      messageLabel: "Détails de votre projet ou surface",
      messagePlaceholder: "Surface approximative (m²), fréquence ou contraintes particulières...",
      submitButton: "Demander mon devis personnalisé",
      disclaimer: "Vos coordonnées sont traitées en toute confidentialité selon la législation suisse sur la protection des données.",
      directWhatsAppPrompt: "Vous préférez échanger directement sur WhatsApp ?",
    },
    sectorsTitle: "Secteurs d’intervention",
    sectorsIntro: "Nous adaptons nos méthodes et nos équipements aux particularités techniques de chaque espace.",
    sectors: [
      { title: "Bureaux & Entreprises", description: "Entretien régulier, salles de réunion et postes de travail avec discrétion totale.", tag: "Entreprises" },
      { title: "Immeubles & Régies", description: "Halls d’entrée, cages d’escaliers, vitrerie commune et parkings avec planification rigoureuse.", tag: "Régies" },
      { title: "Fin de Chantier & Bail", description: "Nettoyage complet avec garantie de remise des clés lors de l'état des lieux.", tag: "Spécialisé" },
      { title: "Résidences & Chalets", description: "Prestations soignées pour sols précieux, baies vitrées panoramiques et textiles.", tag: "Prestige" },
    ],
    aboutTitle: "Services professionnels de nettoyage en Suisse.",
    aboutText: "Solutions fiables et soignées pour entreprises, copropriétés et résidences privées en Suisse, assurées par un personnel qualifié.",
    serviceTitle: "Nos Prestations",
    serviceText: "Découvrez notre gamme complète d'interventions sur mesure.",
    servicePrompt: "Vous avez un besoin particulier ?",
    why: "Pourquoi nous choisir ?",
    whyTitle: "L'exigence et la précision helvétiques.",
    whyText: "Nous nous distinguons par notre ponctualité, notre rigueur et le soin apporté à chaque détail.",
    qualities: [
      { title: "Personnel Assuré", text: "Assurance responsabilité civile complète et conformité aux exigences suisses." },
      { title: "Produits Écologiques", text: "Utilisation de produits biodégradables et respectueux de la santé." },
      { title: "Matériel Haut de Gamme", text: "Équipements performants pour un résultat durable et soigné." },
    ],
    testimonialsTitle: "Avis de nos clients",
    testimonialsIntro: "Entreprises, régies immobilières et propriétaires témoignent de notre engagement.",
    testimonials: [
      {
        name: "Marc D.",
        role: "Gestionnaire de Régie",
        location: "Genève",
        text: "MAGIE assure l'entretien de trois de nos immeubles. La ponctualité et la qualité pour les états des lieux sont irréprochables.",
        rating: 5,
      },
      {
        name: "Sophie M.",
        role: "Directrice des Opérations",
        location: "Zurich",
        text: "Ponctualité suisse et soin remarquable apporté à nos bureaux. L'équipe fait preuve d'une grande discrétion.",
        rating: 5,
      },
      {
        name: "Christian B.",
        role: "Propriétaire",
        location: "Lausanne",
        text: "Nettoyage de terrasse haute pression et baies vitrées impeccables. Service courtois et résultat au-delà de mes attentes.",
        rating: 5,
      },
    ],
    coverageTitle: "Zone d’intervention en Suisse",
    coverageIntro: "Présents avec nos équipes mobiles sur les principaux cantons pour des interventions rapides.",
    cantons: ["Zurich", "Genève", "Vaud (Lausanne, Montreux)", "Bâle", "Berne", "Cantons voisins"],
    guaranteeTitle: "Garantie de Satisfaction MAGIE",
    guaranteeText: "Si un aspect ne vous donne pas entière satisfaction, notre équipe revient intervenir sans aucun supplément.",
    process: "Notre démarche",
    processTitle: "Comment nous collaborons.",
    steps: [
      { title: "1. Prise de contact", text: "Écrivez-nous par WhatsApp ou téléphone en indiquant vos besoins." },
      { title: "2. Devis en 24h", text: "Nous étudions votre demande et vous transmettons une offre claire." },
      { title: "3. Intervention soignée", text: "Notre équipe intervient ponctuellement avec tout le matériel spécialisé requis." },
    ],
    contactText: "Contactez-nous pour échanger sur vos espaces et obtenir votre devis.",
    projectText: "Aperçu de réalisations récentes menées par notre équipe.",
    imageAlt: "Équipe professionnelle de MAGIE Facility Service C&D",
  },

  it: {
    headline: "Servizi completi di pulizia e manutenzione professionale in Svizzera.",
    intro: "Soluzioni di alta qualità per aziende, condomini e residenze private. Attrezzature specializzate, personale assicurato e rigoroso rispetto degli standard svizzeri.",
    trustBadges: [
      "Preventivo personalizzato in 24 ore",
      "Personale coperto da assicurazione RC completa",
      "Tecnologia ecologica ad acqua pura demineralizzata",
    ],
    stats: [
      { value: "+5", label: "Anni di esperienza in Svizzera" },
      { value: "100%", label: "Garanzia di soddisfazione e qualità" },
      { value: "+300", label: "Interventi e progetti completati" },
      { value: "4", label: "Lingue di assistenza (ES, DE, FR, IT)" },
    ],
    purpose: {
      eyebrow: "La nostra identità",
      title: "Un'azienda con una missione chiara",
      intro: "Consolidati in Svizzera come punto di riferimento per la pulizia tecnica e la manutenzione di aziende, stabili e residenze esclusive.",
      missionTitle: "La Nostra Missione",
      missionText: "Offrire servizi di pulizia con la massima precisione tecnica, garantendo ambienti igienici, sani e sicuri secondo i più alti standard svizzeri.",
      visionTitle: "Visione e Valori",
      visionText: "Guidare il settore attraverso puntualità rigorosa, riservatezza professionale e tecnologie all'avanguardia rispettose dell'ambiente.",
      pillars: [
        {
          title: "Sicurezza & Norme SUVA",
          text: "Personale qualificato, assicurato contro ogni rischio (RC) e con dispositivi omologati per lavori in quota.",
        },
        {
          title: "Tecnologia ad acqua pura",
          text: "Sistemi di osmosi per vetrate e facciate perfettamente trasparenti senza residui chimici né calcare.",
        },
        {
          title: "Discrezione & Flessibilità",
          text: "Piani operativi adattati agli orari della tua attività o della tua residenza privata.",
        },
      ],
    },
    compare: {
      eyebrow: "Risultati concreti",
      title: "Prima & Dopo",
      intro: "Trascina il cursore centrale per osservare la trasformazione ottenuta su ogni superficie e installazione.",
      beforeLabel: "Prima",
      afterLabel: "Dopo",
      items: [
        {
          id: "fachada",
          tag: "Facciate e Vetrate",
          title: "Restauro e pulizia integrale di facciate e vetri aziendali",
          description: "Rimozione di smog, muffa e calcare su immobile commerciale con acqua pura demineralizzata.",
          beforeSrc: "/images/compare/fachada-antes.jpg",
          afterSrc: "/images/compare/fachada-despues.jpg",
          beforeAlt: "Facciata sporca prima dell'intervento",
          afterAlt: "Facciata splendente e vetri limpidi",
        },
        {
          id: "oficina",
          tag: "Uffici e Aziende",
          title: "Igienizzazione profonda di spazi e postazioni di lavoro",
          description: "Sanificazione completa delle scrivanie, lavaggio moquette a estrazione e pulizia vetrate perimetrali.",
          beforeSrc: "/images/compare/oficina-antes.jpg",
          afterSrc: "/images/compare/oficina-despues.jpg",
          beforeAlt: "Ufficio sporco e disordinato prima dell'intervento",
          afterAlt: "Ufficio igienizzato, pulito e accogliente",
        },
        {
          id: "cocina",
          tag: "Cucine e Zone Comuni",
          title: "Sgrassaggio tecnico e sanificazione cucina aziendale",
          description: "Trattamento sgrassante mirato su piastrelle, lavello in acciaio inox e piani di lavoro.",
          beforeSrc: "/images/compare/cocina-antes.jpg",
          afterSrc: "/images/compare/cocina-despues.jpg",
          beforeAlt: "Cucina unta e sporca prima della pulizia",
          afterAlt: "Cucina sgrassata, brillante e sanificata",
        },
      ],
    },
    quoteForm: {
      eyebrow: "Mettiti in contatto",
      title: "Richiedi un preventivo",
      intro: "Ricevi una proposta dettagliata e senza impegno entro 24 ore.",
      badge: "Preventivo senza impegno in 24h · Assistenza diretta in 4 lingue",
      nameLabel: "Nome completo o Azienda",
      namePlaceholder: "Es. Marco Rossi / Gestione Immobiliare",
      phoneLabel: "Telefono / WhatsApp",
      phonePlaceholder: "+41 79 123 45 67",
      cantonLabel: "Cantone o Città",
      cantonPlaceholder: "Es. Zurigo, Ginevra, Lugano, Basilea...",
      serviceLabel: "Servizio di interesse",
      servicePlaceholder: "Seleziona il servizio richiesto",
      servicesList: [
        "Pulizia uffici e spazi commerciali",
        "Manutenzione stabili e condomini (Régies)",
        "Pulizia vetri e facciate in quota",
        "Pulizia di fine locazione con garanzia di consegna",
        "Trattamento e lucidatura pavimenti",
        "Pulizia residenziale e chalet privati",
        "Altro servizio specializzato",
      ],
      messageLabel: "Dettagli dello spazio o richiesta",
      messagePlaceholder: "Indicazioni sui metri quadri, frequenza o particolarità dell'immobile...",
      submitButton: "Richiedi preventivo personalizzato",
      disclaimer: "I tuoi dati vengono trattati con la massima riservatezza secondo le leggi svizzere sulla protezione dei dati.",
      directWhatsAppPrompt: "Preferisci contattarci subito su WhatsApp?",
    },
    sectorsTitle: "Ambiti di intervento",
    sectorsIntro: "Adattiamo metodi e macchinari alle esigenze tecniche specifiche di ogni tipologia di immobile.",
    sectors: [
      { title: "Aziende e Uffici", description: "Manutenzione periodica, sale riunioni e uffici con la massima discrezione.", tag: "Aziendale" },
      { title: "Condomini e Immobiliari", description: "Scale, vetrate condominiali, atrii e garage con frequenza programmata.", tag: "Immobiliare" },
      { title: "Fine Cantiere e Locazione", description: "Pulizia approfondita con garanzia di consegna chiavi (État des lieux).", tag: "Specializzato" },
      { title: "Residenze e Chalet", description: "Cura meticolosa di pavimenti pregiati, grandi vetrate, moquette e arredi.", tag: "Prestigio" },
    ],
    aboutTitle: "Servizi professionali di pulizia in Svizzera.",
    aboutText: "Forniamo servizi di pulizia affidabili e accurati per aziende, condomini e residenze in Svizzera con macchinari all'avanguardia.",
    serviceTitle: "I Nostri Servizi",
    serviceText: "Scopri la nostra gamma completa di interventi specializzati.",
    servicePrompt: "Cerchi un servizio su misura?",
    why: "Perché scegliere noi?",
    whyTitle: "Precisione e standard di qualità svizzeri.",
    whyText: "Ci distinguiamo per puntualità, meticolosità e attenzione a ogni minimo dettaglio.",
    qualities: [
      { title: "Personale Assicurato", text: "Copertura RC completa e pieno rispetto delle normative svizzere." },
      { title: "Prodotti Ecologici", text: "Utilizzo di detergenti biodegradabili e sicuri per l'ambiente." },
      { title: "Tecnologia Avanzata", text: "Macchinari professionali ad alte prestazioni per risultati impeccabili." },
    ],
    testimonialsTitle: "Cosa dicono di noi",
    testimonialsIntro: "Aziende, amministrazioni condominiali e privati scelgono la nostra affidabilità.",
    testimonials: [
      {
        name: "Marc D.",
        role: "Gestore Immobiliare",
        location: "Ginevra",
        text: "MAGIE cura la pulizia di tre dei nostri immobili a Ginevra. Puntualità e risultati perfetti anche per i cambi di inquilino.",
        rating: 5,
      },
      {
        name: "Sophie M.",
        role: "Responsabile Operativa",
        location: "Zurigo",
        text: "Puntualità svizzera e grande cura nei nostri uffici. Il personale opera sempre con grande discrezione.",
        rating: 5,
      },
      {
        name: "Christian B.",
        role: "Proprietario",
        location: "Losanna",
        text: "Idrolavaggio di terrazzi e vetrate in quota impeccabile. Servizio serio e risultato sorprendente.",
        rating: 5,
      },
    ],
    coverageTitle: "Area di copertura in Svizzera",
    coverageIntro: "Operiamo nei principali cantoni svizzeri con squadre mobili attrezzate per ogni necessità.",
    cantons: ["Zurigo", "Ginevra", "Vaud (Losanna, Montreux)", "Basilea", "Berna", "Cantoni limitrofi"],
    guaranteeTitle: "Garanzia di Soddisfazione MAGIE",
    guaranteeText: "Se qualsiasi aspetto dell'intervento non rispecchia pienamente le tue aspettative, torniamo a ripassarlo senza costi aggiuntivi.",
    process: "Il nostro metodo",
    processTitle: "Come lavoriamo insieme.",
    steps: [
      { title: "1. Richiesta iniziale", text: "Contattaci tramite WhatsApp o telefono con le informazioni sullo spazio." },
      { title: "2. Preventivo in 24h", text: "Valutiamo le esigenze e prepariamo una proposta chiara e senza sorprese." },
      { title: "3. Esecuzione accurata", text: "La nostra squadra interviene puntualmente con tutta l'attrezzatura necessaria." },
    ],
    contactText: "Raccontaci le tue esigenze e ricevi un preventivo personalizzato.",
    projectText: "Alcuni dei lavori più recenti eseguiti dal nostro team specializzato.",
    imageAlt: "Team qualificato di MAGIE Facility Service C&D",
  },
};
