import type { Page } from "../src/payload-types";

type Translation = {
  title: string;
  slug: string;
  content: NonNullable<Page["whyChooseUs"]>;
};
export const whyTranslations: Record<"de" | "fr" | "it", Translation> = {
  de: {
    title: "Warum MAGIE wählen?",
    slug: "warum-magie-waehlen",
    content: {
      eyebrow: "Eine Wahl, die den Unterschied macht",
      headline: "Ihre Räume verdienen besondere Aufmerksamkeit.",
      intro:
        "Jeder Raum hat seinen eigenen Rhythmus und seine eigenen Bedürfnisse. Bei MAGIE möchten wir Sie mit einem auf Sie abgestimmten Angebot für Reinigung und Unterhalt unterstützen.",
      buttonLabel: "Offerte anfordern",
      benefitsTitle: "Die Details machen den Unterschied.",
      benefitsIntro:
        "Diese Grundsätze prägen die Betreuung, die wir Ihnen bieten möchten. Unsere Arbeit beginnt damit, Ihre Bedürfnisse zu verstehen.",
      benefits: [
        {
          title: "Ihre Räume, Ihr Angebot",
          description:
            "Gemeinsam klären wir, welche Bereiche gepflegt werden sollen, welche Aufgaben Vorrang haben und was der Service umfasst.",
          icon: "mission",
        },
        {
          title: "Sorgfalt in jedem Detail",
          description:
            "Die Art der Oberflächen, die Nutzung der Räume und ihre Besonderheiten bestimmen die Planung unserer Arbeit.",
          icon: "seguridad",
        },
        {
          title: "Klarheit von Anfang an",
          description:
            "Wir vereinbaren Aufgaben und Bedingungen vor Beginn, damit Sie wissen, was Ihr Angebot beinhaltet.",
          icon: "responsabilidad",
        },
        {
          title: "Organisation, die zu Ihnen passt",
          description:
            "Wir stimmen Zeiten und Häufigkeit mit Ihnen ab und berücksichtigen dabei die Nutzung Ihrer Räume.",
          icon: "puntualidad",
        },
        {
          title: "Das Ergebnis im Blick",
          description:
            "Ihr Feedback hilft uns, Details zu erkennen, die besondere Aufmerksamkeit benötigen.",
          icon: "calidad",
        },
        {
          title: "Ein persönliches Gespräch",
          description:
            "Teilen Sie uns Ihre Fragen und Bedürfnisse mit. Wir hören Ihnen zuerst zu, um den nächsten Schritt vorzubereiten.",
          icon: "compromiso",
        },
      ],
      processTitle: "Vom ersten Kontakt zu gepflegten Räumen.",
      processIntro:
        "Ein einfacher Ablauf, mit dem wir Ihren Service gemeinsam Schritt für Schritt organisieren.",
      steps: [
        {
          title: "Wir hören Ihnen zu",
          description:
            "Erzählen Sie uns von Ihren Räumen und davon, welche Unterstützung Sie benötigen.",
        },
        {
          title: "Wir erstellen das Angebot",
          description:
            "Wir legen Umfang, Bedingungen und Kosten des Service fest.",
        },
        {
          title: "Wir koordinieren die Arbeit",
          description:
            "Wir stimmen die notwendigen Details zur Organisation des Service mit Ihnen ab.",
        },
        {
          title: "Wir besprechen das Ergebnis",
          description:
            "Wir nehmen Ihre Rückmeldungen zum Ergebnis und zu künftigen Bedürfnissen auf.",
        },
      ],
      commitmentsTitle: "Das Wichtige, von Anfang an.",
      commitmentsIntro:
        "Vertrauen entsteht durch klare Erwartungen und eine Kommunikation, die Ihnen fundierte Entscheidungen ermöglicht.",
      commitments: [
        { text: "Ein Angebot mit klar definiertem Umfang und Bedingungen." },
        { text: "Aufmerksamkeit für die Besonderheiten Ihrer Räume." },
        { text: "Ein Kontaktweg für Ihre Fragen." },
      ],
      ctaTitle: "Erzählen Sie uns, welche Räume Sie pflegen möchten.",
      ctaDescription:
        "Sprechen wir über Ihre Bedürfnisse und darüber, wie wir Sie unterstützen können. Der erste Schritt ist ein Gespräch.",
      reviewed: false,
    },
  },
  fr: {
    title: "Pourquoi choisir MAGIE ?",
    slug: "pourquoi-choisir-magie",
    content: {
      eyebrow: "Un choix qui fait la différence",
      headline: "Vos espaces méritent une attention particulière.",
      intro:
        "Chaque espace a son rythme et ses besoins. Chez MAGIE, nous souhaitons vous aider à en prendre soin avec une proposition de nettoyage et d’entretien adaptée à vos attentes.",
      buttonLabel: "Demander un devis",
      benefitsTitle: "Les détails font la différence.",
      benefitsIntro:
        "Voici les principes de l’accompagnement que nous souhaitons vous offrir. Une façon de travailler qui commence par comprendre vos besoins.",
      benefits: [
        {
          title: "Vos espaces, votre proposition",
          description:
            "Nous définissons avec vous les espaces à entretenir, les tâches prioritaires et le périmètre de la prestation.",
          icon: "mission",
        },
        {
          title: "Le soin de chaque détail",
          description:
            "Le type de surface, l’usage des espaces et leurs particularités guident la planification du travail.",
          icon: "seguridad",
        },
        {
          title: "La clarté dès le départ",
          description:
            "Nous convenons des tâches et des conditions avant de commencer pour que vous sachiez ce que comprend notre proposition.",
          icon: "responsabilidad",
        },
        {
          title: "Une organisation à vos côtés",
          description:
            "Nous coordonnons avec vous les horaires et la fréquence, en tenant compte de l’activité de vos espaces.",
          icon: "puntualidad",
        },
        {
          title: "L’attention portée au résultat",
          description:
            "Vos remarques nous aident à repérer les détails qui nécessitent une attention particulière.",
          icon: "calidad",
        },
        {
          title: "Un échange à votre écoute",
          description:
            "Faites-nous part de vos questions et de vos besoins. Nous commençons par vous écouter pour préparer la prochaine étape.",
          icon: "compromiso",
        },
      ],
      processTitle: "Du premier contact à des espaces soignés.",
      processIntro:
        "Un parcours simple pour organiser la prestation avec vous, étape par étape.",
      steps: [
        {
          title: "Nous vous écoutons",
          description:
            "Présentez-nous vos espaces et les besoins auxquels vous souhaitez répondre.",
        },
        {
          title: "Nous préparons la proposition",
          description:
            "Nous précisons le périmètre, les conditions et le budget de la prestation.",
        },
        {
          title: "Nous coordonnons le travail",
          description:
            "Nous convenons avec vous des détails nécessaires à l’organisation de la prestation.",
        },
        {
          title: "Nous faisons le point ensemble",
          description:
            "Nous recueillons vos remarques sur le résultat et sur vos besoins à venir.",
        },
      ],
      commitmentsTitle: "L’essentiel, dès le départ.",
      commitmentsIntro:
        "La confiance se construit avec des attentes claires et une communication qui vous permet de prendre vos décisions.",
      commitments: [
        {
          text: "Une proposition avec un périmètre et des conditions définis.",
        },
        { text: "Une attention aux particularités de vos espaces." },
        { text: "Un moyen de contact pour vos questions." },
      ],
      ctaTitle: "Parlez-nous des espaces dont vous souhaitez prendre soin.",
      ctaDescription:
        "Échangeons sur vos besoins et sur la manière dont nous pouvons vous aider. La première étape est une conversation.",
      reviewed: false,
    },
  },
  it: {
    title: "Perché scegliere MAGIE?",
    slug: "perche-scegliere-magie",
    content: {
      eyebrow: "Una scelta che si nota",
      headline: "I tuoi spazi meritano un’attenzione speciale.",
      intro:
        "Ogni spazio ha il suo ritmo e le sue esigenze. In MAGIE vogliamo aiutarti a prendertene cura con una proposta di pulizia e manutenzione su misura per te.",
      buttonLabel: "Richiedi un preventivo",
      benefitsTitle: "I dettagli fanno la differenza.",
      benefitsIntro:
        "Questi sono i principi dell’attenzione che desideriamo offrirti. Un modo di lavorare che inizia dalla comprensione delle tue esigenze.",
      benefits: [
        {
          title: "I tuoi spazi, la tua proposta",
          description:
            "Definiamo insieme quali spazi curare, quali attività hanno la priorità e cosa comprenderà il servizio.",
          icon: "mission",
        },
        {
          title: "Cura in ogni dettaglio",
          description:
            "Il tipo di superficie, l’utilizzo degli spazi e le loro particolarità guidano la pianificazione del lavoro.",
          icon: "seguridad",
        },
        {
          title: "Chiarezza fin dall’inizio",
          description:
            "Concordiamo attività e condizioni prima di iniziare, così sai cosa comprende la proposta.",
          icon: "responsabilidad",
        },
        {
          title: "Un’organizzazione al tuo fianco",
          description:
            "Coordiniamo con te gli orari e la frequenza, tenendo conto delle attività nei tuoi spazi.",
          icon: "puntualidad",
        },
        {
          title: "Attenzione al risultato",
          description:
            "Ascoltare le tue osservazioni ci aiuta a individuare i dettagli che richiedono un’attenzione particolare.",
          icon: "calidad",
        },
        {
          title: "Un dialogo vicino a te",
          description:
            "Raccontaci i tuoi dubbi e le tue esigenze. Iniziamo ascoltandoti per preparare il passo successivo.",
          icon: "compromiso",
        },
      ],
      processTitle: "Dal primo contatto a spazi curati.",
      processIntro:
        "Un percorso semplice per organizzare il servizio insieme a te, passo dopo passo.",
      steps: [
        {
          title: "Ti ascoltiamo",
          description:
            "Raccontaci che tipo di spazio hai e quali esigenze desideri soddisfare.",
        },
        {
          title: "Prepariamo la proposta",
          description:
            "Definiamo l’ambito, le condizioni e il preventivo del servizio.",
        },
        {
          title: "Coordiniamo il lavoro",
          description:
            "Concordiamo con te i dettagli necessari per organizzare il servizio.",
        },
        {
          title: "Verifichiamo insieme",
          description:
            "Raccogliamo le tue osservazioni sul risultato e sulle esigenze future.",
        },
      ],
      commitmentsTitle: "Ciò che conta, fin dall’inizio.",
      commitmentsIntro:
        "La fiducia si costruisce con aspettative chiare e una comunicazione che ti permetta di prendere decisioni consapevoli.",
      commitments: [
        { text: "Una proposta con ambito e condizioni definiti." },
        { text: "Attenzione alle particolarità dei tuoi spazi." },
        { text: "Un canale di contatto per le tue domande." },
      ],
      ctaTitle: "Raccontaci di quali spazi vuoi prenderti cura.",
      ctaDescription:
        "Parliamo delle tue esigenze e di come possiamo aiutarti. Il primo passo è una conversazione.",
      reviewed: false,
    },
  },
};
