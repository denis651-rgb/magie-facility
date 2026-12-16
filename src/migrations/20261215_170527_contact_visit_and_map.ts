import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Fixed editorial defaults for this migration, independent of future copy changes.
const visitDefaults = {
  es: ['Nos desplazamos hasta tu espacio', 'Coordinamos una visita a tu hogar o empresa para conocer el lugar, escuchar lo que necesitas y preparar una cotización según el trabajo a realizar.', 'Coordinamos la visita', 'Revisamos el espacio', 'Preparamos tu cotización', 'Ubicación de la empresa'],
  de: ['Wir kommen zu Ihnen', 'Wir vereinbaren einen Besuch bei Ihnen zu Hause oder im Betrieb, besichtigen die Räume und besprechen Ihren Bedarf. Anschliessend erstellen wir eine Offerte für die vereinbarten Arbeiten.', 'Besuch vereinbaren', 'Räume besichtigen', 'Offerte erstellen', 'Standort des Unternehmens'],
  fr: ['Nous nous déplaçons chez vous', 'Nous convenons d’une visite à votre domicile ou dans votre entreprise pour découvrir les lieux, écouter vos besoins et préparer un devis selon les travaux à réaliser.', 'Organiser la visite', 'Examiner les lieux', 'Préparer votre devis', 'Adresse de l’entreprise'],
  it: ['Veniamo nel tuo spazio', 'Concordiamo una visita a casa tua o nella tua azienda per conoscere gli spazi, ascoltare le tue esigenze e preparare un preventivo in base ai lavori da svolgere.', 'Concordiamo la visita', 'Valutiamo gli spazi', 'Prepariamo il preventivo', 'Sede dell’azienda'],
} as const

export async function seedContactVisitDefaults(db: MigrateUpArgs['db']): Promise<void> {
  const columns = ['visit_title', 'visit_description', 'visit_step_contact', 'visit_step_review', 'visit_step_quote', 'map_title']
  for (const [locale, values] of Object.entries(visitDefaults)) {
    for (const version of [false, true]) {
      const table = version ? '_pages_v_locales' : 'pages_locales'
      const prefix = version ? 'version_contact_' : 'contact_'
      const assignments = sql.join(columns.map((column, index) => {
        const name = sql.identifier(prefix + column)
        return sql`${name} = COALESCE(${name}, ${values[index]})`
      }), sql`, `)
      const parents = version
        ? sql`SELECT "id" FROM "_pages_v" WHERE "version_page_design" = 'contact'`
        : sql`SELECT "id" FROM "pages" WHERE "page_design" = 'contact'`
      await db.execute(sql`UPDATE ${sql.identifier(table)} SET ${assignments} WHERE "_locale" = ${locale} AND "_parent_id" IN (${parents})`)
    }
  }
}

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" ADD COLUMN "contact_show_visit" boolean DEFAULT true;
  ALTER TABLE "pages" ADD COLUMN "contact_show_map" boolean DEFAULT false;
  ALTER TABLE "pages_locales" ADD COLUMN "contact_visit_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "contact_visit_description" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "contact_visit_step_contact" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "contact_visit_step_review" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "contact_visit_step_quote" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "contact_map_title" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_contact_show_visit" boolean DEFAULT true;
  ALTER TABLE "_pages_v" ADD COLUMN "version_contact_show_map" boolean DEFAULT false;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_contact_visit_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_contact_visit_description" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_contact_visit_step_contact" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_contact_visit_step_review" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_contact_visit_step_quote" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_contact_map_title" varchar;`)
  await seedContactVisitDefaults(db)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" DROP COLUMN "contact_show_visit";
  ALTER TABLE "pages" DROP COLUMN "contact_show_map";
  ALTER TABLE "pages_locales" DROP COLUMN "contact_visit_title";
  ALTER TABLE "pages_locales" DROP COLUMN "contact_visit_description";
  ALTER TABLE "pages_locales" DROP COLUMN "contact_visit_step_contact";
  ALTER TABLE "pages_locales" DROP COLUMN "contact_visit_step_review";
  ALTER TABLE "pages_locales" DROP COLUMN "contact_visit_step_quote";
  ALTER TABLE "pages_locales" DROP COLUMN "contact_map_title";
  ALTER TABLE "_pages_v" DROP COLUMN "version_contact_show_visit";
  ALTER TABLE "_pages_v" DROP COLUMN "version_contact_show_map";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_contact_visit_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_contact_visit_description";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_contact_visit_step_contact";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_contact_visit_step_review";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_contact_visit_step_quote";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_contact_map_title";`)
}
