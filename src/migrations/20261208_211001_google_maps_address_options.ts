import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_company_settings_google_maps_address_mode" AS ENUM('address', 'map-only');
  ALTER TABLE "company_settings" ADD COLUMN "google_maps_address_mode" "enum_company_settings_google_maps_address_mode" DEFAULT 'address';
  ALTER TABLE "company_settings" ADD COLUMN "google_maps_address_reviewed_for" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "company_settings" DROP COLUMN "google_maps_address_mode";
  ALTER TABLE "company_settings" DROP COLUMN "google_maps_address_reviewed_for";
  DROP TYPE "public"."enum_company_settings_google_maps_address_mode";`)
}
