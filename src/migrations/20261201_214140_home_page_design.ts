import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TYPE "public"."enum_pages_page_design" ADD VALUE IF NOT EXISTS 'home' BEFORE 'standard';
  ALTER TYPE "public"."enum__pages_v_version_page_design" ADD VALUE IF NOT EXISTS 'home' BEFORE 'standard';`)
  await db.execute(sql`DO $$ BEGIN
  IF to_regclass('public.pages_home') IS NULL THEN
  CREATE TABLE "pages_home_pillars" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "title" varchar,
    "text" varchar
  );

  CREATE TABLE "pages_home_compare_items" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "tag" varchar,
    "title" varchar,
    "description" varchar,
    "before_alt" varchar,
    "after_alt" varchar,
    "before_image_id" integer,
    "after_image_id" integer
  );

  CREATE TABLE "pages_home_sectors" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "tag" varchar,
    "title" varchar,
    "description" varchar
  );

  CREATE TABLE "pages_home_qualities" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "title" varchar,
    "text" varchar
  );

  CREATE TABLE "pages_home_testimonials" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "name" varchar,
    "role" varchar,
    "location" varchar,
    "text" varchar,
    "rating" numeric DEFAULT 5
  );

  CREATE TABLE "pages_home_steps" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "title" varchar,
    "text" varchar
  );

  CREATE TABLE "pages_home_cantons" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "label" varchar
  );

  CREATE TABLE "pages_home_quote_services" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "label" varchar
  );

  CREATE TABLE "pages_home" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "headline" varchar,
    "intro" varchar,
    "purpose_eyebrow" varchar,
    "purpose_title" varchar,
    "purpose_intro" varchar,
    "mission_title" varchar,
    "mission_text" varchar,
    "vision_title" varchar,
    "vision_text" varchar,
    "compare_eyebrow" varchar,
    "compare_title" varchar,
    "compare_intro" varchar,
    "compare_before_label" varchar,
    "compare_after_label" varchar,
    "service_title" varchar,
    "sectors_title" varchar,
    "sectors_intro" varchar,
    "why_eyebrow" varchar,
    "why_title" varchar,
    "why_text" varchar,
    "project_text" varchar,
    "testimonials_title" varchar,
    "testimonials_intro" varchar,
    "process_eyebrow" varchar,
    "process_title" varchar,
    "coverage_title" varchar,
    "coverage_intro" varchar,
    "guarantee_title" varchar,
    "guarantee_text" varchar,
    "quote_eyebrow" varchar,
    "quote_title" varchar,
    "quote_intro" varchar,
    "quote_badge" varchar,
    "quote_name_label" varchar,
    "quote_name_placeholder" varchar,
    "quote_phone_label" varchar,
    "quote_phone_placeholder" varchar,
    "quote_canton_label" varchar,
    "quote_canton_placeholder" varchar,
    "quote_service_label" varchar,
    "quote_service_placeholder" varchar,
    "quote_message_label" varchar,
    "quote_message_placeholder" varchar,
    "quote_submit_button" varchar,
    "quote_disclaimer" varchar,
    "quote_whats_app_prompt" varchar
  );

  CREATE TABLE "_pages_v_version_home_pillars" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "title" varchar,
    "text" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_version_home_compare_items" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "tag" varchar,
    "title" varchar,
    "description" varchar,
    "before_alt" varchar,
    "after_alt" varchar,
    "before_image_id" integer,
    "after_image_id" integer,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_version_home_sectors" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "tag" varchar,
    "title" varchar,
    "description" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_version_home_qualities" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "title" varchar,
    "text" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_version_home_testimonials" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "name" varchar,
    "role" varchar,
    "location" varchar,
    "text" varchar,
    "rating" numeric DEFAULT 5,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_version_home_steps" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "title" varchar,
    "text" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_version_home_cantons" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "label" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_version_home_quote_services" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "label" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_version_home" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "headline" varchar,
    "intro" varchar,
    "purpose_eyebrow" varchar,
    "purpose_title" varchar,
    "purpose_intro" varchar,
    "mission_title" varchar,
    "mission_text" varchar,
    "vision_title" varchar,
    "vision_text" varchar,
    "compare_eyebrow" varchar,
    "compare_title" varchar,
    "compare_intro" varchar,
    "compare_before_label" varchar,
    "compare_after_label" varchar,
    "service_title" varchar,
    "sectors_title" varchar,
    "sectors_intro" varchar,
    "why_eyebrow" varchar,
    "why_title" varchar,
    "why_text" varchar,
    "project_text" varchar,
    "testimonials_title" varchar,
    "testimonials_intro" varchar,
    "process_eyebrow" varchar,
    "process_title" varchar,
    "coverage_title" varchar,
    "coverage_intro" varchar,
    "guarantee_title" varchar,
    "guarantee_text" varchar,
    "quote_eyebrow" varchar,
    "quote_title" varchar,
    "quote_intro" varchar,
    "quote_badge" varchar,
    "quote_name_label" varchar,
    "quote_name_placeholder" varchar,
    "quote_phone_label" varchar,
    "quote_phone_placeholder" varchar,
    "quote_canton_label" varchar,
    "quote_canton_placeholder" varchar,
    "quote_service_label" varchar,
    "quote_service_placeholder" varchar,
    "quote_message_label" varchar,
    "quote_message_placeholder" varchar,
    "quote_submit_button" varchar,
    "quote_disclaimer" varchar,
    "quote_whats_app_prompt" varchar,
    "_uuid" varchar
  );

  ALTER TABLE "pages_home_pillars" ADD CONSTRAINT "pages_home_pillars_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_home_compare_items" ADD CONSTRAINT "pages_home_compare_items_before_image_id_media_id_fk" FOREIGN KEY ("before_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_home_compare_items" ADD CONSTRAINT "pages_home_compare_items_after_image_id_media_id_fk" FOREIGN KEY ("after_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_home_compare_items" ADD CONSTRAINT "pages_home_compare_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_home_sectors" ADD CONSTRAINT "pages_home_sectors_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_home_qualities" ADD CONSTRAINT "pages_home_qualities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_home_testimonials" ADD CONSTRAINT "pages_home_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_home_steps" ADD CONSTRAINT "pages_home_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_home_cantons" ADD CONSTRAINT "pages_home_cantons_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_home_quote_services" ADD CONSTRAINT "pages_home_quote_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_home" ADD CONSTRAINT "pages_home_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_home_pillars" ADD CONSTRAINT "_pages_v_version_home_pillars_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_version_home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_home_compare_items" ADD CONSTRAINT "_pages_v_version_home_compare_items_before_image_id_media_id_fk" FOREIGN KEY ("before_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_version_home_compare_items" ADD CONSTRAINT "_pages_v_version_home_compare_items_after_image_id_media_id_fk" FOREIGN KEY ("after_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_version_home_compare_items" ADD CONSTRAINT "_pages_v_version_home_compare_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_version_home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_home_sectors" ADD CONSTRAINT "_pages_v_version_home_sectors_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_version_home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_home_qualities" ADD CONSTRAINT "_pages_v_version_home_qualities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_version_home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_home_testimonials" ADD CONSTRAINT "_pages_v_version_home_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_version_home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_home_steps" ADD CONSTRAINT "_pages_v_version_home_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_version_home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_home_cantons" ADD CONSTRAINT "_pages_v_version_home_cantons_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_version_home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_home_quote_services" ADD CONSTRAINT "_pages_v_version_home_quote_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_version_home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_home" ADD CONSTRAINT "_pages_v_version_home_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_home_pillars_order_idx" ON "pages_home_pillars" USING btree ("_order");
  CREATE INDEX "pages_home_pillars_parent_id_idx" ON "pages_home_pillars" USING btree ("_parent_id");
  CREATE INDEX "pages_home_pillars_locale_idx" ON "pages_home_pillars" USING btree ("_locale");
  CREATE INDEX "pages_home_compare_items_order_idx" ON "pages_home_compare_items" USING btree ("_order");
  CREATE INDEX "pages_home_compare_items_parent_id_idx" ON "pages_home_compare_items" USING btree ("_parent_id");
  CREATE INDEX "pages_home_compare_items_locale_idx" ON "pages_home_compare_items" USING btree ("_locale");
  CREATE INDEX "pages_home_compare_items_before_image_idx" ON "pages_home_compare_items" USING btree ("before_image_id");
  CREATE INDEX "pages_home_compare_items_after_image_idx" ON "pages_home_compare_items" USING btree ("after_image_id");
  CREATE INDEX "pages_home_sectors_order_idx" ON "pages_home_sectors" USING btree ("_order");
  CREATE INDEX "pages_home_sectors_parent_id_idx" ON "pages_home_sectors" USING btree ("_parent_id");
  CREATE INDEX "pages_home_sectors_locale_idx" ON "pages_home_sectors" USING btree ("_locale");
  CREATE INDEX "pages_home_qualities_order_idx" ON "pages_home_qualities" USING btree ("_order");
  CREATE INDEX "pages_home_qualities_parent_id_idx" ON "pages_home_qualities" USING btree ("_parent_id");
  CREATE INDEX "pages_home_qualities_locale_idx" ON "pages_home_qualities" USING btree ("_locale");
  CREATE INDEX "pages_home_testimonials_order_idx" ON "pages_home_testimonials" USING btree ("_order");
  CREATE INDEX "pages_home_testimonials_parent_id_idx" ON "pages_home_testimonials" USING btree ("_parent_id");
  CREATE INDEX "pages_home_testimonials_locale_idx" ON "pages_home_testimonials" USING btree ("_locale");
  CREATE INDEX "pages_home_steps_order_idx" ON "pages_home_steps" USING btree ("_order");
  CREATE INDEX "pages_home_steps_parent_id_idx" ON "pages_home_steps" USING btree ("_parent_id");
  CREATE INDEX "pages_home_steps_locale_idx" ON "pages_home_steps" USING btree ("_locale");
  CREATE INDEX "pages_home_cantons_order_idx" ON "pages_home_cantons" USING btree ("_order");
  CREATE INDEX "pages_home_cantons_parent_id_idx" ON "pages_home_cantons" USING btree ("_parent_id");
  CREATE INDEX "pages_home_cantons_locale_idx" ON "pages_home_cantons" USING btree ("_locale");
  CREATE INDEX "pages_home_quote_services_order_idx" ON "pages_home_quote_services" USING btree ("_order");
  CREATE INDEX "pages_home_quote_services_parent_id_idx" ON "pages_home_quote_services" USING btree ("_parent_id");
  CREATE INDEX "pages_home_quote_services_locale_idx" ON "pages_home_quote_services" USING btree ("_locale");
  CREATE INDEX "pages_home_order_idx" ON "pages_home" USING btree ("_order");
  CREATE INDEX "pages_home_parent_id_idx" ON "pages_home" USING btree ("_parent_id");
  CREATE INDEX "pages_home_locale_idx" ON "pages_home" USING btree ("_locale");
  CREATE INDEX "_pages_v_version_home_pillars_order_idx" ON "_pages_v_version_home_pillars" USING btree ("_order");
  CREATE INDEX "_pages_v_version_home_pillars_parent_id_idx" ON "_pages_v_version_home_pillars" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_home_pillars_locale_idx" ON "_pages_v_version_home_pillars" USING btree ("_locale");
  CREATE INDEX "_pages_v_version_home_compare_items_order_idx" ON "_pages_v_version_home_compare_items" USING btree ("_order");
  CREATE INDEX "_pages_v_version_home_compare_items_parent_id_idx" ON "_pages_v_version_home_compare_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_home_compare_items_locale_idx" ON "_pages_v_version_home_compare_items" USING btree ("_locale");
  CREATE INDEX "_pages_v_version_home_compare_items_before_image_idx" ON "_pages_v_version_home_compare_items" USING btree ("before_image_id");
  CREATE INDEX "_pages_v_version_home_compare_items_after_image_idx" ON "_pages_v_version_home_compare_items" USING btree ("after_image_id");
  CREATE INDEX "_pages_v_version_home_sectors_order_idx" ON "_pages_v_version_home_sectors" USING btree ("_order");
  CREATE INDEX "_pages_v_version_home_sectors_parent_id_idx" ON "_pages_v_version_home_sectors" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_home_sectors_locale_idx" ON "_pages_v_version_home_sectors" USING btree ("_locale");
  CREATE INDEX "_pages_v_version_home_qualities_order_idx" ON "_pages_v_version_home_qualities" USING btree ("_order");
  CREATE INDEX "_pages_v_version_home_qualities_parent_id_idx" ON "_pages_v_version_home_qualities" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_home_qualities_locale_idx" ON "_pages_v_version_home_qualities" USING btree ("_locale");
  CREATE INDEX "_pages_v_version_home_testimonials_order_idx" ON "_pages_v_version_home_testimonials" USING btree ("_order");
  CREATE INDEX "_pages_v_version_home_testimonials_parent_id_idx" ON "_pages_v_version_home_testimonials" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_home_testimonials_locale_idx" ON "_pages_v_version_home_testimonials" USING btree ("_locale");
  CREATE INDEX "_pages_v_version_home_steps_order_idx" ON "_pages_v_version_home_steps" USING btree ("_order");
  CREATE INDEX "_pages_v_version_home_steps_parent_id_idx" ON "_pages_v_version_home_steps" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_home_steps_locale_idx" ON "_pages_v_version_home_steps" USING btree ("_locale");
  CREATE INDEX "_pages_v_version_home_cantons_order_idx" ON "_pages_v_version_home_cantons" USING btree ("_order");
  CREATE INDEX "_pages_v_version_home_cantons_parent_id_idx" ON "_pages_v_version_home_cantons" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_home_cantons_locale_idx" ON "_pages_v_version_home_cantons" USING btree ("_locale");
  CREATE INDEX "_pages_v_version_home_quote_services_order_idx" ON "_pages_v_version_home_quote_services" USING btree ("_order");
  CREATE INDEX "_pages_v_version_home_quote_services_parent_id_idx" ON "_pages_v_version_home_quote_services" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_home_quote_services_locale_idx" ON "_pages_v_version_home_quote_services" USING btree ("_locale");
  CREATE INDEX "_pages_v_version_home_order_idx" ON "_pages_v_version_home" USING btree ("_order");
  CREATE INDEX "_pages_v_version_home_parent_id_idx" ON "_pages_v_version_home" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_home_locale_idx" ON "_pages_v_version_home" USING btree ("_locale");
  END IF;
  END $$;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_home_pillars" CASCADE;
  DROP TABLE "pages_home_compare_items" CASCADE;
  DROP TABLE "pages_home_sectors" CASCADE;
  DROP TABLE "pages_home_qualities" CASCADE;
  DROP TABLE "pages_home_testimonials" CASCADE;
  DROP TABLE "pages_home_steps" CASCADE;
  DROP TABLE "pages_home_cantons" CASCADE;
  DROP TABLE "pages_home_quote_services" CASCADE;
  DROP TABLE "pages_home" CASCADE;
  DROP TABLE "_pages_v_version_home_pillars" CASCADE;
  DROP TABLE "_pages_v_version_home_compare_items" CASCADE;
  DROP TABLE "_pages_v_version_home_sectors" CASCADE;
  DROP TABLE "_pages_v_version_home_qualities" CASCADE;
  DROP TABLE "_pages_v_version_home_testimonials" CASCADE;
  DROP TABLE "_pages_v_version_home_steps" CASCADE;
  DROP TABLE "_pages_v_version_home_cantons" CASCADE;
  DROP TABLE "_pages_v_version_home_quote_services" CASCADE;
  DROP TABLE "_pages_v_version_home" CASCADE;
  ALTER TABLE "pages" ALTER COLUMN "page_design" SET DATA TYPE text;
  ALTER TABLE "pages" ALTER COLUMN "page_design" SET DEFAULT 'standard'::text;
  DROP TYPE "public"."enum_pages_page_design";
  CREATE TYPE "public"."enum_pages_page_design" AS ENUM('standard', 'about', 'why-choose-us', 'contact', 'services', 'projects');
  ALTER TABLE "pages" ALTER COLUMN "page_design" SET DEFAULT 'standard'::"public"."enum_pages_page_design";
  ALTER TABLE "pages" ALTER COLUMN "page_design" SET DATA TYPE "public"."enum_pages_page_design" USING "page_design"::"public"."enum_pages_page_design";
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DATA TYPE text;
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DEFAULT 'standard'::text;
  DROP TYPE "public"."enum__pages_v_version_page_design";
  CREATE TYPE "public"."enum__pages_v_version_page_design" AS ENUM('standard', 'about', 'why-choose-us', 'contact', 'services', 'projects');
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DEFAULT 'standard'::"public"."enum__pages_v_version_page_design";
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DATA TYPE "public"."enum__pages_v_version_page_design" USING "version_page_design"::"public"."enum__pages_v_version_page_design";`)
}
