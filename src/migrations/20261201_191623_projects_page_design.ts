import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TYPE "public"."enum_pages_page_design" ADD VALUE IF NOT EXISTS 'projects';
  ALTER TYPE "public"."enum__pages_v_version_page_design" ADD VALUE IF NOT EXISTS 'projects';
  ALTER TABLE "pages_locales" ADD COLUMN IF NOT EXISTS "projects_content_eyebrow" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN IF NOT EXISTS "projects_content_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN IF NOT EXISTS "projects_content_intro" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN IF NOT EXISTS "projects_content_count_label" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN IF NOT EXISTS "projects_content_services_label" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN IF NOT EXISTS "projects_content_project_contact_label" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN IF NOT EXISTS "projects_content_project_quote_message" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN IF NOT EXISTS "projects_content_related_media_label" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN IF NOT EXISTS "projects_content_open_photo_label" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN IF NOT EXISTS "projects_content_empty_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN IF NOT EXISTS "projects_content_empty_text" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN IF NOT EXISTS "projects_content_contact_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN IF NOT EXISTS "projects_content_contact_text" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN IF NOT EXISTS "projects_content_contact_label" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN IF NOT EXISTS "version_projects_content_eyebrow" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN IF NOT EXISTS "version_projects_content_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN IF NOT EXISTS "version_projects_content_intro" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN IF NOT EXISTS "version_projects_content_count_label" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN IF NOT EXISTS "version_projects_content_services_label" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN IF NOT EXISTS "version_projects_content_project_contact_label" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN IF NOT EXISTS "version_projects_content_project_quote_message" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN IF NOT EXISTS "version_projects_content_related_media_label" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN IF NOT EXISTS "version_projects_content_open_photo_label" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN IF NOT EXISTS "version_projects_content_empty_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN IF NOT EXISTS "version_projects_content_empty_text" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN IF NOT EXISTS "version_projects_content_contact_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN IF NOT EXISTS "version_projects_content_contact_text" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN IF NOT EXISTS "version_projects_content_contact_label" varchar;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "pages" ALTER COLUMN "page_design" SET DATA TYPE text;
  UPDATE "pages" SET "page_design" = 'standard' WHERE "page_design" = 'projects';
  ALTER TABLE "pages" ALTER COLUMN "page_design" SET DEFAULT 'standard'::text;
  DROP TYPE "public"."enum_pages_page_design";
  CREATE TYPE "public"."enum_pages_page_design" AS ENUM('standard', 'about', 'services');
  ALTER TABLE "pages" ALTER COLUMN "page_design" SET DEFAULT 'standard'::"public"."enum_pages_page_design";
  ALTER TABLE "pages" ALTER COLUMN "page_design" SET DATA TYPE "public"."enum_pages_page_design" USING "page_design"::"public"."enum_pages_page_design";
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DATA TYPE text;
  UPDATE "_pages_v" SET "version_page_design" = 'standard' WHERE "version_page_design" = 'projects';
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DEFAULT 'standard'::text;
  DROP TYPE "public"."enum__pages_v_version_page_design";
  CREATE TYPE "public"."enum__pages_v_version_page_design" AS ENUM('standard', 'about', 'services');
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DEFAULT 'standard'::"public"."enum__pages_v_version_page_design";
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DATA TYPE "public"."enum__pages_v_version_page_design" USING "version_page_design"::"public"."enum__pages_v_version_page_design";
  ALTER TABLE "pages_locales" DROP COLUMN IF EXISTS "projects_content_eyebrow";
  ALTER TABLE "pages_locales" DROP COLUMN IF EXISTS "projects_content_title";
  ALTER TABLE "pages_locales" DROP COLUMN IF EXISTS "projects_content_intro";
  ALTER TABLE "pages_locales" DROP COLUMN IF EXISTS "projects_content_count_label";
  ALTER TABLE "pages_locales" DROP COLUMN IF EXISTS "projects_content_services_label";
  ALTER TABLE "pages_locales" DROP COLUMN IF EXISTS "projects_content_project_contact_label";
  ALTER TABLE "pages_locales" DROP COLUMN IF EXISTS "projects_content_project_quote_message";
  ALTER TABLE "pages_locales" DROP COLUMN IF EXISTS "projects_content_related_media_label";
  ALTER TABLE "pages_locales" DROP COLUMN IF EXISTS "projects_content_open_photo_label";
  ALTER TABLE "pages_locales" DROP COLUMN IF EXISTS "projects_content_empty_title";
  ALTER TABLE "pages_locales" DROP COLUMN IF EXISTS "projects_content_empty_text";
  ALTER TABLE "pages_locales" DROP COLUMN IF EXISTS "projects_content_contact_title";
  ALTER TABLE "pages_locales" DROP COLUMN IF EXISTS "projects_content_contact_text";
  ALTER TABLE "pages_locales" DROP COLUMN IF EXISTS "projects_content_contact_label";
  ALTER TABLE "_pages_v_locales" DROP COLUMN IF EXISTS "version_projects_content_eyebrow";
  ALTER TABLE "_pages_v_locales" DROP COLUMN IF EXISTS "version_projects_content_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN IF EXISTS "version_projects_content_intro";
  ALTER TABLE "_pages_v_locales" DROP COLUMN IF EXISTS "version_projects_content_count_label";
  ALTER TABLE "_pages_v_locales" DROP COLUMN IF EXISTS "version_projects_content_services_label";
  ALTER TABLE "_pages_v_locales" DROP COLUMN IF EXISTS "version_projects_content_project_contact_label";
  ALTER TABLE "_pages_v_locales" DROP COLUMN IF EXISTS "version_projects_content_project_quote_message";
  ALTER TABLE "_pages_v_locales" DROP COLUMN IF EXISTS "version_projects_content_related_media_label";
  ALTER TABLE "_pages_v_locales" DROP COLUMN IF EXISTS "version_projects_content_open_photo_label";
  ALTER TABLE "_pages_v_locales" DROP COLUMN IF EXISTS "version_projects_content_empty_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN IF EXISTS "version_projects_content_empty_text";
  ALTER TABLE "_pages_v_locales" DROP COLUMN IF EXISTS "version_projects_content_contact_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN IF EXISTS "version_projects_content_contact_text";
  ALTER TABLE "_pages_v_locales" DROP COLUMN IF EXISTS "version_projects_content_contact_label";`)
}
