import {sql,type MigrateUpArgs,type MigrateDownArgs} from '@payloadcms/db-postgres'

// Both branches created their fields in earlier migrations. Record their combined
// schema snapshot after checking prerequisites; do not recreate existing tables.
export async function up({db}:MigrateUpArgs):Promise<void> {
  await db.execute(sql`DO $$ BEGIN
    IF to_regclass('public.pages_home') IS NULL
      OR to_regclass('public.pages_home_compare_items') IS NULL
      OR to_regclass('public._pages_v_version_home') IS NULL
      OR NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='pages_locales' AND column_name='home_content')
      OR NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='_pages_v_locales' AND column_name='version_home_content')
    THEN RAISE EXCEPTION 'Apply both Home schema migrations before recording the combined snapshot'; END IF;
  END $$;`)
}
export async function down(_args:MigrateDownArgs):Promise<void> {
  // Snapshot marker only; the preceding migrations own their tables and columns.
}
