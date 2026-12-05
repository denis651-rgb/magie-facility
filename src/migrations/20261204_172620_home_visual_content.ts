import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_pages_page_design" ADD VALUE IF NOT EXISTS 'home' BEFORE 'about';
  ALTER TYPE "public"."enum__pages_v_version_page_design" ADD VALUE IF NOT EXISTS 'home' BEFORE 'about';
  ALTER TABLE "pages_locales" ADD COLUMN IF NOT EXISTS "home_content" jsonb;
  ALTER TABLE "_pages_v_locales" ADD COLUMN IF NOT EXISTS "version_home_content" jsonb;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" ALTER COLUMN "page_design" SET DATA TYPE text;
  UPDATE "pages" SET "page_design" = 'standard' WHERE "page_design" = 'home';
  ALTER TABLE "pages" ALTER COLUMN "page_design" SET DEFAULT 'standard'::text;
  DROP TYPE "public"."enum_pages_page_design";
  CREATE TYPE "public"."enum_pages_page_design" AS ENUM('standard', 'about', 'why-choose-us', 'contact', 'services', 'projects');
  ALTER TABLE "pages" ALTER COLUMN "page_design" SET DEFAULT 'standard'::"public"."enum_pages_page_design";
  ALTER TABLE "pages" ALTER COLUMN "page_design" SET DATA TYPE "public"."enum_pages_page_design" USING "page_design"::"public"."enum_pages_page_design";
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DATA TYPE text;
  UPDATE "_pages_v" SET "version_page_design" = 'standard' WHERE "version_page_design" = 'home';
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DEFAULT 'standard'::text;
  DROP TYPE "public"."enum__pages_v_version_page_design";
  CREATE TYPE "public"."enum__pages_v_version_page_design" AS ENUM('standard', 'about', 'why-choose-us', 'contact', 'services', 'projects');
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DEFAULT 'standard'::"public"."enum__pages_v_version_page_design";
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DATA TYPE "public"."enum__pages_v_version_page_design" USING "version_page_design"::"public"."enum__pages_v_version_page_design";
  ALTER TABLE "pages_locales" DROP COLUMN "home_content";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_content";`)
}
