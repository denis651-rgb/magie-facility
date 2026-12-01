import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_pages_page_design" ADD VALUE 'services';
  ALTER TYPE "public"."enum__pages_v_version_page_design" ADD VALUE 'services';
  ALTER TABLE "navigation_menu_items" ALTER COLUMN "destination" SET DEFAULT 'page';
  ALTER TABLE "pages_locales" ADD COLUMN "services_content_intro_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "services_content_intro_text" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "services_content_approach_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "services_content_approach_text" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "services_content_catalog_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "services_content_catalog_intro" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "services_content_all_label" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "services_content_read_label" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "services_content_empty_text" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "services_content_quote_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "services_content_quote_text" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "services_content_quote_label" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "services_content_quote_message" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_services_content_intro_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_services_content_intro_text" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_services_content_approach_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_services_content_approach_text" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_services_content_catalog_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_services_content_catalog_intro" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_services_content_all_label" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_services_content_read_label" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_services_content_empty_text" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_services_content_quote_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_services_content_quote_text" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_services_content_quote_label" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_services_content_quote_message" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" ALTER COLUMN "page_design" SET DATA TYPE text;
  UPDATE "pages" SET "page_design" = 'standard' WHERE "page_design" = 'services';
  ALTER TABLE "pages" ALTER COLUMN "page_design" SET DEFAULT 'standard'::text;
  DROP TYPE "public"."enum_pages_page_design";
  CREATE TYPE "public"."enum_pages_page_design" AS ENUM('standard', 'about');
  ALTER TABLE "pages" ALTER COLUMN "page_design" SET DEFAULT 'standard'::"public"."enum_pages_page_design";
  ALTER TABLE "pages" ALTER COLUMN "page_design" SET DATA TYPE "public"."enum_pages_page_design" USING "page_design"::"public"."enum_pages_page_design";
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DATA TYPE text;
  UPDATE "_pages_v" SET "version_page_design" = 'standard' WHERE "version_page_design" = 'services';
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DEFAULT 'standard'::text;
  DROP TYPE "public"."enum__pages_v_version_page_design";
  CREATE TYPE "public"."enum__pages_v_version_page_design" AS ENUM('standard', 'about');
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DEFAULT 'standard'::"public"."enum__pages_v_version_page_design";
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DATA TYPE "public"."enum__pages_v_version_page_design" USING "version_page_design"::"public"."enum__pages_v_version_page_design";
  ALTER TABLE "navigation_menu_items" ALTER COLUMN "destination" SET DEFAULT 'home';
  ALTER TABLE "pages_locales" DROP COLUMN "services_content_intro_title";
  ALTER TABLE "pages_locales" DROP COLUMN "services_content_intro_text";
  ALTER TABLE "pages_locales" DROP COLUMN "services_content_approach_title";
  ALTER TABLE "pages_locales" DROP COLUMN "services_content_approach_text";
  ALTER TABLE "pages_locales" DROP COLUMN "services_content_catalog_title";
  ALTER TABLE "pages_locales" DROP COLUMN "services_content_catalog_intro";
  ALTER TABLE "pages_locales" DROP COLUMN "services_content_all_label";
  ALTER TABLE "pages_locales" DROP COLUMN "services_content_read_label";
  ALTER TABLE "pages_locales" DROP COLUMN "services_content_empty_text";
  ALTER TABLE "pages_locales" DROP COLUMN "services_content_quote_title";
  ALTER TABLE "pages_locales" DROP COLUMN "services_content_quote_text";
  ALTER TABLE "pages_locales" DROP COLUMN "services_content_quote_label";
  ALTER TABLE "pages_locales" DROP COLUMN "services_content_quote_message";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_services_content_intro_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_services_content_intro_text";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_services_content_approach_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_services_content_approach_text";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_services_content_catalog_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_services_content_catalog_intro";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_services_content_all_label";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_services_content_read_label";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_services_content_empty_text";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_services_content_quote_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_services_content_quote_text";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_services_content_quote_label";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_services_content_quote_message";`)
}
