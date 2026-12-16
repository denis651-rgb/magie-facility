import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Keep the original and replacement copy fixed so this migration preserves unrelated editor changes.
const translations = {
  es: {
    bannerTagline: "Cuidamos espacios, construimos confianza.",
    statsIntro: "Nuestra trayectoria refleja el compromiso y la dedicación que nos definen como empresa.",
    valuesIntro: "Los principios que guían nuestras decisiones, fortalecen nuestro equipo y respaldan cada servicio que ofrecemos.",
    purposeIntro: "Una identidad construida sobre el compromiso, la excelencia y la confianza.",
    titles: {
      banner_subtitle: ["Profesionales en limpieza y mantenimiento integral de instalaciones","Especialistas en limpieza profesional y mantenimiento integral de instalaciones."],
      values_title: ["Valores Corporativos","Los valores que nos definen"],
      purpose_title: ["Limpieza profesional y mantenimiento integral con compromiso y calidad","Nuestro propósito, nuestra dirección."],
    },
    labels: [
      ["Compromiso","Compromiso con el cliente"],
      ["Calidad","Excelencia en el servicio"],
      ["Seguridad","Seguridad laboral"],
      ["Respeto al medio ambiente","Responsabilidad ambiental"],
      ["Honestidad","Transparencia"],
      ["Integridad","Integridad profesional"],
      ["Confianza","Confianza mutua"],
    ],
  },
  de: {
    bannerTagline: "Wir pflegen Räume und schaffen Vertrauen.",
    statsIntro: "Unser Werdegang spiegelt das Engagement und die Hingabe wider, die uns als Unternehmen auszeichnen.",
    valuesIntro: "Diese Grundsätze leiten unsere Entscheidungen, stärken unser Team und bilden die Grundlage jeder unserer Dienstleistungen.",
    purposeIntro: "Unsere Identität beruht auf Engagement, Exzellenz und Vertrauen.",
    titles: {
      banner_subtitle: ["Professionelle Reinigung und umfassende Gebäudebetreuung","Spezialisten für professionelle Reinigung und umfassende Gebäudebetreuung."],
      values_title: ["Unsere Werte","Die Werte, die uns auszeichnen"],
      purpose_title: ["Professionelle Reinigung und Gebäudebetreuung mit Engagement und Qualität","Unser Antrieb, unsere Ausrichtung."],
    },
    labels: [
      ["Engagement","Engagement für unsere Kunden"],
      ["Qualität","Exzellenter Service"],
      ["Sicherheit","Arbeitssicherheit"],
      ["Umweltbewusstsein","Umweltverantwortung"],
      ["Ehrlichkeit","Transparenz"],
      ["Integrität","Berufliche Integrität"],
      ["Vertrauen","Gegenseitiges Vertrauen"],
    ],
  },
  fr: {
    bannerTagline: "Nous prenons soin de vos espaces et bâtissons la confiance.",
    statsIntro: "Notre parcours reflète l’engagement et le dévouement qui nous caractérisent en tant qu’entreprise.",
    valuesIntro: "Les principes qui guident nos décisions, renforcent notre équipe et soutiennent chaque service que nous proposons.",
    purposeIntro: "Une identité fondée sur l’engagement, l’excellence et la confiance.",
    titles: {
      banner_subtitle: ["Spécialistes du nettoyage professionnel et de l’entretien complet des installations","Spécialistes du nettoyage professionnel et de l’entretien complet des installations."],
      values_title: ["Nos valeurs","Les valeurs qui nous définissent"],
      purpose_title: ["Nettoyage professionnel et entretien complet des installations avec engagement et qualité","Notre raison d’être, notre cap."],
    },
    labels: [
      ["Engagement","Engagement envers nos clients"],
      ["Qualité","Excellence du service"],
      ["Sécurité","Sécurité au travail"],
      ["Respect de l’environnement","Responsabilité environnementale"],
      ["Honnêteté","Transparence"],
      ["Intégrité","Intégrité professionnelle"],
      ["Confiance","Confiance mutuelle"],
    ],
  },
  it: {
    bannerTagline: "Ci prendiamo cura degli spazi, costruiamo fiducia.",
    statsIntro: "Il nostro percorso riflette l’impegno e la dedizione che ci contraddistinguono come azienda.",
    valuesIntro: "I principi che guidano le nostre decisioni, rafforzano il nostro team e sostengono ogni servizio che offriamo.",
    purposeIntro: "Un’identità costruita sull’impegno, sull’eccellenza e sulla fiducia.",
    titles: {
      banner_subtitle: ["Professionisti della pulizia e della manutenzione completa degli immobili","Specialisti nella pulizia professionale e nella manutenzione completa degli immobili."],
      values_title: ["I nostri valori","I valori che ci definiscono"],
      purpose_title: ["Pulizia professionale e manutenzione completa degli immobili con impegno e qualità","Il nostro scopo, la nostra direzione."],
    },
    labels: [
      ["Impegno","Impegno verso il cliente"],
      ["Qualità","Eccellenza nel servizio"],
      ["Sicurezza","Sicurezza sul lavoro"],
      ["Rispetto dell’ambiente","Responsabilità ambientale"],
      ["Onestà","Trasparenza"],
      ["Integrità","Integrità professionale"],
      ["Fiducia","Fiducia reciproca"],
    ],
  },
} as const

async function updateAboutCopy(db: MigrateUpArgs['db'], reverse = false): Promise<void> {
  for (const [locale, copy] of Object.entries(translations)) {
    for (const version of [false, true]) {
      const localeTable = sql.identifier(version ? '_pages_v_locales' : 'pages_locales')
      const valueTable = sql.identifier(version ? '_pages_v_version_about_values' : 'pages_about_values')
      const prefix = version ? 'version_about_' : 'about_'
      const parents = version
        ? sql`SELECT "id" FROM "_pages_v" WHERE "version_page_design" = 'about' AND "latest" = true`
        : sql`SELECT "id" FROM "pages" WHERE "page_design" = 'about'`

      const replacements = Object.entries(copy.titles).map(([field, [before, after]]) => {
        const column = sql.identifier(prefix + field)
        const expected = reverse ? after : before
        const replacement = reverse ? before : after
        return sql`${column} = CASE WHEN lower(btrim(${column})) = lower(${expected})${reverse ? sql`` : sql` OR ${column} IS NULL`} THEN ${replacement} ELSE ${column} END`
      })
      if (!reverse) {
        const sectionCopy = {
          bannerTagline: copy.bannerTagline,
          statsIntro: copy.statsIntro,
          valuesIntro: copy.valuesIntro,
          purposeEyebrow: 'MAGIE FACILITY SERVICE C&D',
          purposeIntro: copy.purposeIntro,
        }
        const column = sql.identifier(prefix + 'section_copy')
        replacements.push(sql`${column} = ${JSON.stringify(sectionCopy)}::jsonb || COALESCE(${column}, '{}'::jsonb)`)
      }

      await db.execute(sql`UPDATE ${localeTable} SET ${sql.join(replacements, sql`, `)}
        WHERE "_locale" = ${locale} AND "_parent_id" IN (${parents})`)
      const names = sql.join(copy.labels.map(([before, after]) =>
        reverse ? sql`(${after}, ${before})` : sql`(${before}, ${after})`
      ), sql`, `)
      await db.execute(sql`UPDATE ${valueTable} AS item SET "label" = names.replacement
        FROM (VALUES ${names}) AS names(original, replacement)
        WHERE item."_locale" = ${locale} AND item."_parent_id" IN (${parents})
          AND lower(btrim(item."label")) = lower(names.original)`)
    }
  }
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "pages_locales" ADD COLUMN "about_section_copy" jsonb;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_about_section_copy" jsonb;
  UPDATE "pages_locales" SET "about_section_copy" = jsonb_strip_nulls(jsonb_build_object(
    'commitmentTitle', "about_commitment_title", 'commitmentQuote', "about_commitment_quote"
  )) WHERE "about_commitment_title" IS NOT NULL OR "about_commitment_quote" IS NOT NULL;
  UPDATE "_pages_v_locales" SET "version_about_section_copy" = jsonb_strip_nulls(jsonb_build_object(
    'commitmentTitle', "version_about_commitment_title", 'commitmentQuote', "version_about_commitment_quote"
  )) WHERE "version_about_commitment_title" IS NOT NULL OR "version_about_commitment_quote" IS NOT NULL;
  ALTER TABLE "pages_locales" DROP COLUMN "about_commitment_title", DROP COLUMN "about_commitment_quote";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_about_commitment_title", DROP COLUMN "version_about_commitment_quote";`)
  await updateAboutCopy(db)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await updateAboutCopy(db, true)
  await db.execute(sql`
  ALTER TABLE "pages_locales" ADD COLUMN "about_commitment_title" varchar, ADD COLUMN "about_commitment_quote" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_about_commitment_title" varchar, ADD COLUMN "version_about_commitment_quote" varchar;
  UPDATE "pages_locales" SET "about_commitment_title" = "about_section_copy" ->> 'commitmentTitle',
    "about_commitment_quote" = "about_section_copy" ->> 'commitmentQuote';
  UPDATE "_pages_v_locales" SET "version_about_commitment_title" = "version_about_section_copy" ->> 'commitmentTitle',
    "version_about_commitment_quote" = "version_about_section_copy" ->> 'commitmentQuote';
  ALTER TABLE "pages_locales" DROP COLUMN "about_section_copy";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_about_section_copy";`)
}
