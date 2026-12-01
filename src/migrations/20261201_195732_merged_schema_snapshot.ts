import {
  sql,
  type MigrateUpArgs,
  type MigrateDownArgs,
} from "@payloadcms/db-postgres";

// The two branches supplied independent schema snapshots. All DDL is already
// covered by their registered migrations (verified on an empty database).
// This migration records the combined snapshot without duplicating that DDL.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`DO $$ BEGIN
 IF to_regclass('public.pages_why_choose_us_benefits') IS NULL OR to_regclass('public.contact_page') IS NULL
 OR NOT EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name='pages_locales' AND column_name='contact_title')
 OR NOT EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name='pages_locales' AND column_name='projects_content_title')
 OR NOT EXISTS(SELECT 1 FROM information_schema.columns WHERE table_name='company_settings_social_links' AND column_name='handle')
 THEN RAISE EXCEPTION 'Apply both branches schema migrations before recording the merged snapshot'; END IF;
 END $$;`);
}
export async function down(_args: MigrateDownArgs): Promise<void> {
  // Snapshot marker only: never remove the fields created by earlier migrations.
}
