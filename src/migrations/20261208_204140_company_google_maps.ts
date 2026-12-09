import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "company_settings" ADD COLUMN "google_maps_url" varchar;
  ALTER TABLE "company_settings" ADD COLUMN "google_maps_query" varchar;
  ALTER TABLE "company_settings" ADD COLUMN "google_maps_resolved_url" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "company_settings" DROP COLUMN "google_maps_url";
  ALTER TABLE "company_settings" DROP COLUMN "google_maps_query";
  ALTER TABLE "company_settings" DROP COLUMN "google_maps_resolved_url";`)
}
