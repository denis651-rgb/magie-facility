import type { Locale } from './config'

type VisitSceneCopy = {
  home: string
  conversation: string
  messages: readonly [string, string, string, string, string]
  arrival: string
  pause: string
  resume: string
  summary: string
}

export const contactVisitMessages = {
  es: {
    home: 'Tu hogar', conversation: 'Conversación de ejemplo',
    messages: [
      'Hola, quisiera cotizar un servicio.',
      '¡Hola! ¿Qué servicio necesitas?',
      'La limpieza de mi casa.',
      'Con gusto. Coordinemos una visita para revisar tu hogar.',
      'Perfecto, les espero.',
    ],
    arrival: 'Ya estamos aquí. Evaluaremos tu hogar y prepararemos una cotización a tu medida.',
    pause: 'Pausar animación', resume: 'Continuar animación',
    summary: 'Un cliente solicita la limpieza de su casa. MAGIE coordina una visita y se desplaza en auto hasta su hogar para evaluar el espacio.',
  },
  de: {
    home: 'Ihr Zuhause', conversation: 'Beispielgespräch',
    messages: [
      'Guten Tag, ich möchte eine Offerte anfragen.',
      'Gerne! Welche Dienstleistung benötigen Sie?',
      'Die Reinigung meines Hauses.',
      'Gerne. Vereinbaren wir einen Besuch, um Ihr Zuhause zu besichtigen.',
      'Perfekt, ich erwarte Sie.',
    ],
    arrival: 'Wir sind da. Wir besichtigen Ihr Zuhause und erstellen eine individuelle Offerte.',
    pause: 'Animation pausieren', resume: 'Animation fortsetzen',
    summary: 'Eine Person fragt die Reinigung ihres Hauses an. MAGIE vereinbart einen Besuch und fährt zu ihr, um die Räume zu besichtigen.',
  },
  fr: {
    home: 'Votre domicile', conversation: 'Exemple de conversation',
    messages: [
      'Bonjour, je souhaiterais demander un devis.',
      'Bonjour ! De quel service avez-vous besoin ?',
      'Du nettoyage de ma maison.',
      'Avec plaisir. Convenons d’une visite pour examiner votre domicile.',
      'Parfait, je vous attends.',
    ],
    arrival: 'Nous sommes arrivés. Nous examinerons votre domicile et préparerons un devis adapté à vos besoins.',
    pause: 'Mettre en pause', resume: 'Reprendre l’animation',
    summary: 'Un client demande le nettoyage de sa maison. MAGIE organise une visite et se déplace en voiture pour évaluer les lieux.',
  },
  it: {
    home: 'Casa tua', conversation: 'Esempio di conversazione',
    messages: [
      'Buongiorno, vorrei richiedere un preventivo.',
      'Buongiorno! Di quale servizio hai bisogno?',
      'Della pulizia della mia casa.',
      'Con piacere. Concordiamo una visita per esaminare la tua casa.',
      'Perfetto, vi aspetto.',
    ],
    arrival: 'Siamo arrivati. Esamineremo la tua casa e prepareremo un preventivo su misura.',
    pause: 'Metti in pausa', resume: 'Riprendi l’animazione',
    summary: 'Un cliente richiede la pulizia della propria casa. MAGIE concorda una visita e raggiunge il domicilio in auto per valutare gli spazi.',
  },
} satisfies Record<Locale, VisitSceneCopy>
