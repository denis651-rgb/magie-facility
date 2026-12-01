import {
  sql,
  type MigrateDownArgs,
  type MigrateUpArgs,
} from "@payloadcms/db-postgres";
import { defaultLocale, locales } from "../i18n/config";
import { publicMessages } from "../i18n/public-messages";
import { serviceSegments } from "../lib/menu-routes";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  // Historical data seeds must not depend on fields added by later migrations.
  const existing = await db.execute(
    sql`SELECT p.id FROM pages p LEFT JOIN pages_locales l ON l._parent_id=p.id WHERE p.page_design::text='services' OR l.slug IN ('servicios','dienstleistungen','services','servizi') LIMIT 1`,
  );
  if (existing.rows.length) return;
  const inserted = await db.execute(
    sql`INSERT INTO pages (page_design, _status, created_at, updated_at) VALUES ('services','published',now(),now()) RETURNING id`,
  );
  const id = inserted.rows[0].id;
  for (const locale of locales) {
    await db.execute(
      sql`INSERT INTO pages_locales (title,slug,_locale,_parent_id) VALUES (${publicMessages[locale].services},${serviceSegments[locale]},${locale}::"_locales",${id})`,
    );
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Preserve the page because editors may have added content since setup.
}
