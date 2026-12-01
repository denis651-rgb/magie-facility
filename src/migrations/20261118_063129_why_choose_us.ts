import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_why_choose_us_benefits_icon" AS ENUM('calidad', 'seguridad', 'responsabilidad', 'puntualidad', 'compromiso', 'mission');
  CREATE TYPE "public"."enum__pages_v_version_why_choose_us_benefits_icon" AS ENUM('calidad', 'seguridad', 'responsabilidad', 'puntualidad', 'compromiso', 'mission');
  ALTER TYPE "public"."enum_pages_page_design" ADD VALUE 'why-choose-us';
  ALTER TYPE "public"."enum__pages_v_version_page_design" ADD VALUE 'why-choose-us';
  CREATE TABLE "pages_why_choose_us_benefits" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "title" varchar,
    "description" varchar,
    "icon" "enum_pages_why_choose_us_benefits_icon" DEFAULT 'calidad'
  );

  CREATE TABLE "pages_why_choose_us_steps" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "title" varchar,
    "description" varchar
  );

  CREATE TABLE "pages_why_choose_us_commitments" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "text" varchar
  );

  CREATE TABLE "_pages_v_version_why_choose_us_benefits" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "title" varchar,
    "description" varchar,
    "icon" "enum__pages_v_version_why_choose_us_benefits_icon" DEFAULT 'calidad',
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_version_why_choose_us_steps" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "title" varchar,
    "description" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_version_why_choose_us_commitments" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "text" varchar,
    "_uuid" varchar
  );

  ALTER TABLE "pages_locales" ADD COLUMN "why_choose_us_eyebrow" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "why_choose_us_headline" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "why_choose_us_intro" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "why_choose_us_button_label" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "why_choose_us_benefits_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "why_choose_us_benefits_intro" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "why_choose_us_process_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "why_choose_us_process_intro" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "why_choose_us_commitments_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "why_choose_us_commitments_intro" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "why_choose_us_cta_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "why_choose_us_cta_description" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "why_choose_us_reviewed" boolean DEFAULT false;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_why_choose_us_eyebrow" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_why_choose_us_headline" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_why_choose_us_intro" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_why_choose_us_button_label" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_why_choose_us_benefits_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_why_choose_us_benefits_intro" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_why_choose_us_process_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_why_choose_us_process_intro" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_why_choose_us_commitments_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_why_choose_us_commitments_intro" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_why_choose_us_cta_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_why_choose_us_cta_description" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_why_choose_us_reviewed" boolean DEFAULT false;
  ALTER TABLE "pages_why_choose_us_benefits" ADD CONSTRAINT "pages_why_choose_us_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_why_choose_us_steps" ADD CONSTRAINT "pages_why_choose_us_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_why_choose_us_commitments" ADD CONSTRAINT "pages_why_choose_us_commitments_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_why_choose_us_benefits" ADD CONSTRAINT "_pages_v_version_why_choose_us_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_why_choose_us_steps" ADD CONSTRAINT "_pages_v_version_why_choose_us_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_why_choose_us_commitments" ADD CONSTRAINT "_pages_v_version_why_choose_us_commitments_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_why_choose_us_benefits_order_idx" ON "pages_why_choose_us_benefits" USING btree ("_order");
  CREATE INDEX "pages_why_choose_us_benefits_parent_id_idx" ON "pages_why_choose_us_benefits" USING btree ("_parent_id");
  CREATE INDEX "pages_why_choose_us_benefits_locale_idx" ON "pages_why_choose_us_benefits" USING btree ("_locale");
  CREATE INDEX "pages_why_choose_us_steps_order_idx" ON "pages_why_choose_us_steps" USING btree ("_order");
  CREATE INDEX "pages_why_choose_us_steps_parent_id_idx" ON "pages_why_choose_us_steps" USING btree ("_parent_id");
  CREATE INDEX "pages_why_choose_us_steps_locale_idx" ON "pages_why_choose_us_steps" USING btree ("_locale");
  CREATE INDEX "pages_why_choose_us_commitments_order_idx" ON "pages_why_choose_us_commitments" USING btree ("_order");
  CREATE INDEX "pages_why_choose_us_commitments_parent_id_idx" ON "pages_why_choose_us_commitments" USING btree ("_parent_id");
  CREATE INDEX "pages_why_choose_us_commitments_locale_idx" ON "pages_why_choose_us_commitments" USING btree ("_locale");
  CREATE INDEX "_pages_v_version_why_choose_us_benefits_order_idx" ON "_pages_v_version_why_choose_us_benefits" USING btree ("_order");
  CREATE INDEX "_pages_v_version_why_choose_us_benefits_parent_id_idx" ON "_pages_v_version_why_choose_us_benefits" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_why_choose_us_benefits_locale_idx" ON "_pages_v_version_why_choose_us_benefits" USING btree ("_locale");
  CREATE INDEX "_pages_v_version_why_choose_us_steps_order_idx" ON "_pages_v_version_why_choose_us_steps" USING btree ("_order");
  CREATE INDEX "_pages_v_version_why_choose_us_steps_parent_id_idx" ON "_pages_v_version_why_choose_us_steps" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_why_choose_us_steps_locale_idx" ON "_pages_v_version_why_choose_us_steps" USING btree ("_locale");
  CREATE INDEX "_pages_v_version_why_choose_us_commitments_order_idx" ON "_pages_v_version_why_choose_us_commitments" USING btree ("_order");
  CREATE INDEX "_pages_v_version_why_choose_us_commitments_parent_id_idx" ON "_pages_v_version_why_choose_us_commitments" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_why_choose_us_commitments_locale_idx" ON "_pages_v_version_why_choose_us_commitments" USING btree ("_locale");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   UPDATE "pages" SET "page_design" = 'standard' WHERE "page_design" = 'why-choose-us';
   UPDATE "_pages_v" SET "version_page_design" = 'standard' WHERE "version_page_design" = 'why-choose-us';
   DROP TABLE "pages_why_choose_us_benefits" CASCADE;
  DROP TABLE "pages_why_choose_us_steps" CASCADE;
  DROP TABLE "pages_why_choose_us_commitments" CASCADE;
  DROP TABLE "_pages_v_version_why_choose_us_benefits" CASCADE;
  DROP TABLE "_pages_v_version_why_choose_us_steps" CASCADE;
  DROP TABLE "_pages_v_version_why_choose_us_commitments" CASCADE;
  ALTER TABLE "pages" ALTER COLUMN "page_design" SET DATA TYPE text;
  ALTER TABLE "pages" ALTER COLUMN "page_design" SET DEFAULT 'standard'::text;
  DROP TYPE "public"."enum_pages_page_design";
  CREATE TYPE "public"."enum_pages_page_design" AS ENUM('standard', 'about');
  ALTER TABLE "pages" ALTER COLUMN "page_design" SET DEFAULT 'standard'::"public"."enum_pages_page_design";
  ALTER TABLE "pages" ALTER COLUMN "page_design" SET DATA TYPE "public"."enum_pages_page_design" USING "page_design"::"public"."enum_pages_page_design";
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DATA TYPE text;
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DEFAULT 'standard'::text;
  DROP TYPE "public"."enum__pages_v_version_page_design";
  CREATE TYPE "public"."enum__pages_v_version_page_design" AS ENUM('standard', 'about');
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DEFAULT 'standard'::"public"."enum__pages_v_version_page_design";
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DATA TYPE "public"."enum__pages_v_version_page_design" USING "version_page_design"::"public"."enum__pages_v_version_page_design";
  ALTER TABLE "pages_locales" DROP COLUMN "why_choose_us_eyebrow";
  ALTER TABLE "pages_locales" DROP COLUMN "why_choose_us_headline";
  ALTER TABLE "pages_locales" DROP COLUMN "why_choose_us_intro";
  ALTER TABLE "pages_locales" DROP COLUMN "why_choose_us_button_label";
  ALTER TABLE "pages_locales" DROP COLUMN "why_choose_us_benefits_title";
  ALTER TABLE "pages_locales" DROP COLUMN "why_choose_us_benefits_intro";
  ALTER TABLE "pages_locales" DROP COLUMN "why_choose_us_process_title";
  ALTER TABLE "pages_locales" DROP COLUMN "why_choose_us_process_intro";
  ALTER TABLE "pages_locales" DROP COLUMN "why_choose_us_commitments_title";
  ALTER TABLE "pages_locales" DROP COLUMN "why_choose_us_commitments_intro";
  ALTER TABLE "pages_locales" DROP COLUMN "why_choose_us_cta_title";
  ALTER TABLE "pages_locales" DROP COLUMN "why_choose_us_cta_description";
  ALTER TABLE "pages_locales" DROP COLUMN "why_choose_us_reviewed";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_why_choose_us_eyebrow";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_why_choose_us_headline";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_why_choose_us_intro";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_why_choose_us_button_label";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_why_choose_us_benefits_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_why_choose_us_benefits_intro";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_why_choose_us_process_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_why_choose_us_process_intro";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_why_choose_us_commitments_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_why_choose_us_commitments_intro";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_why_choose_us_cta_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_why_choose_us_cta_description";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_why_choose_us_reviewed";
  DROP TYPE "public"."enum_pages_why_choose_us_benefits_icon";
  DROP TYPE "public"."enum__pages_v_version_why_choose_us_benefits_icon";`)
}
