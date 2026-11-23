import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" ADD COLUMN "services_content_hero_overlay" numeric DEFAULT 0.6;
  ALTER TABLE "pages" ADD COLUMN "services_content_hero_parallax" boolean DEFAULT true;
  ALTER TABLE "pages_locales" ADD COLUMN "services_content_hero_eyebrow" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "services_content_hero_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "services_content_hero_subtitle" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_services_content_hero_overlay" numeric DEFAULT 0.6;
  ALTER TABLE "_pages_v" ADD COLUMN "version_services_content_hero_parallax" boolean DEFAULT true;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_services_content_hero_eyebrow" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_services_content_hero_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_services_content_hero_subtitle" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" DROP COLUMN "services_content_hero_overlay";
  ALTER TABLE "pages" DROP COLUMN "services_content_hero_parallax";
  ALTER TABLE "pages_locales" DROP COLUMN "services_content_hero_eyebrow";
  ALTER TABLE "pages_locales" DROP COLUMN "services_content_hero_title";
  ALTER TABLE "pages_locales" DROP COLUMN "services_content_hero_subtitle";
  ALTER TABLE "_pages_v" DROP COLUMN "version_services_content_hero_overlay";
  ALTER TABLE "_pages_v" DROP COLUMN "version_services_content_hero_parallax";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_services_content_hero_eyebrow";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_services_content_hero_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_services_content_hero_subtitle";`)
}
