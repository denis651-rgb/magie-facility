import { sql, type MigrateUpArgs, type MigrateDownArgs } from "@payloadcms/db-postgres";

// Use the schema at this migration's date. The current Local API also selects
// columns added by later migrations and cannot run against this older schema.
const localizedFields = [
  "eyebrow", "title", "intro", "side_title", "side_description",
  "form_title", "form_description", "button_label", "message_prefix",
  "first_name_label", "first_name_placeholder", "last_name_label",
  "last_name_placeholder", "city_label", "city_placeholder", "subject_label",
  "subject_placeholder", "message_label", "message_placeholder",
  "social_eyebrow", "social_title", "social_description",
] as const;

// Separate transaction: PostgreSQL must commit the new page-design enum first.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  const existing = await db.execute<{ id: number }>(sql`
    SELECT id FROM pages WHERE page_design = 'contact' LIMIT 1
  `);
  if (existing.rows.length) return;
  const previous = (await db.execute<{
    id: number;
    submission_channel: "whatsapp" | "email";
    show_social: boolean | null;
  }>(sql`SELECT id, submission_channel, show_social FROM contact_page ORDER BY id LIMIT 1`)).rows[0];
  const oldLocales = previous
    ? (await db.execute<Record<string, unknown>>(sql`
        SELECT * FROM contact_page_locales WHERE _parent_id = ${previous.id}
      `)).rows
    : [];
  const channel = previous?.submission_channel ?? "whatsapp";
  const showSocial = previous?.show_social ?? true;
  const page = (await db.execute<{ id: number }>(sql`
    INSERT INTO pages (page_design, _status, contact_submission_channel, contact_show_social, show_services)
    VALUES ('contact', 'published', ${channel}::enum_pages_contact_submission_channel, ${showSocial}, false)
    RETURNING id
  `)).rows[0];
  const titles = {
    es: "Contacto",
    de: "Kontakt",
    fr: "Contact",
    it: "Contatti",
  } as const;
  const pageColumns = sql.join(localizedFields.map((field) => sql.identifier(`contact_${field}`)), sql`, `);
  for (const locale of ["es", "de", "fr", "it"] as const) {
    const source = oldLocales.find((row) => row._locale === locale);
    const values = sql.join(localizedFields.map((field) => sql`${source?.[field] ?? null}`), sql`, `);
    await db.execute(sql`
      INSERT INTO pages_locales (title, slug, _locale, _parent_id, ${pageColumns})
      VALUES (${titles[locale]}, ${titles[locale].toLowerCase()}, ${locale}::_locales, ${page.id}, ${values})
    `);
  }

  const version = (await db.execute<{ id: number }>(sql`
    INSERT INTO _pages_v (
      parent_id, version_page_design, version__status,
      version_contact_submission_channel, version_contact_show_social,
      version_show_services, version_created_at, version_updated_at, latest
    )
    SELECT id, 'contact', 'published',
      ${channel}::enum__pages_v_version_contact_submission_channel, ${showSocial},
      false, created_at, updated_at, true
    FROM pages WHERE id = ${page.id}
    RETURNING id
  `)).rows[0];
  const versionColumns = sql.join(localizedFields.map((field) => sql.identifier(`version_contact_${field}`)), sql`, `);
  await db.execute(sql`
    INSERT INTO _pages_v_locales (version_title, version_slug, _locale, _parent_id, ${versionColumns})
    SELECT title, slug, _locale, ${version.id}, ${pageColumns}
    FROM pages_locales WHERE _parent_id = ${page.id}
  `);
}

export async function down({ payload }: MigrateDownArgs): Promise<void> {
  // Preserve the migrated page and its edits; rollback requires an explicit data decision.
  payload.logger.warn(
    "Contacto se conserva en Páginas. Revisa sus datos antes de revertir la migración de estructura.",
  );
}
