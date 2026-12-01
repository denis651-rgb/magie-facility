import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_pages_page_design" ADD VALUE 'home' BEFORE 'standard';
  ALTER TYPE "public"."enum__pages_v_version_page_design" ADD VALUE 'home' BEFORE 'standard';
  CREATE TABLE "pages_home_pillars" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "pages_home_compare_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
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
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"tag" varchar,
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "pages_home_qualities" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "pages_home_testimonials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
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
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "pages_home_cantons" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar
  );
  
  CREATE TABLE "pages_home_quote_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar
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
  
  ALTER TABLE "pages_locales" ADD COLUMN "home_headline" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_intro" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_purpose_eyebrow" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_purpose_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_purpose_intro" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_mission_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_mission_text" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_vision_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_vision_text" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_compare_eyebrow" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_compare_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_compare_intro" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_compare_before_label" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_compare_after_label" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_service_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_sectors_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_sectors_intro" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_why_eyebrow" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_why_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_why_text" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_project_text" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_testimonials_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_testimonials_intro" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_process_eyebrow" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_process_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_coverage_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_coverage_intro" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_guarantee_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_guarantee_text" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_quote_eyebrow" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_quote_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_quote_intro" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_quote_badge" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_quote_name_label" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_quote_name_placeholder" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_quote_phone_label" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_quote_phone_placeholder" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_quote_canton_label" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_quote_canton_placeholder" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_quote_service_label" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_quote_service_placeholder" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_quote_message_label" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_quote_message_placeholder" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_quote_submit_button" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_quote_disclaimer" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "home_quote_whats_app_prompt" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_headline" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_intro" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_purpose_eyebrow" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_purpose_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_purpose_intro" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_mission_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_mission_text" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_vision_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_vision_text" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_compare_eyebrow" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_compare_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_compare_intro" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_compare_before_label" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_compare_after_label" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_service_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_sectors_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_sectors_intro" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_why_eyebrow" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_why_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_why_text" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_project_text" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_testimonials_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_testimonials_intro" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_process_eyebrow" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_process_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_coverage_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_coverage_intro" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_guarantee_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_guarantee_text" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_quote_eyebrow" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_quote_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_quote_intro" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_quote_badge" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_quote_name_label" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_quote_name_placeholder" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_quote_phone_label" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_quote_phone_placeholder" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_quote_canton_label" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_quote_canton_placeholder" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_quote_service_label" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_quote_service_placeholder" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_quote_message_label" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_quote_message_placeholder" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_quote_submit_button" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_quote_disclaimer" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_home_quote_whats_app_prompt" varchar;
  ALTER TABLE "pages_home_pillars" ADD CONSTRAINT "pages_home_pillars_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_home_compare_items" ADD CONSTRAINT "pages_home_compare_items_before_image_id_media_id_fk" FOREIGN KEY ("before_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_home_compare_items" ADD CONSTRAINT "pages_home_compare_items_after_image_id_media_id_fk" FOREIGN KEY ("after_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_home_compare_items" ADD CONSTRAINT "pages_home_compare_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_home_sectors" ADD CONSTRAINT "pages_home_sectors_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_home_qualities" ADD CONSTRAINT "pages_home_qualities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_home_testimonials" ADD CONSTRAINT "pages_home_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_home_steps" ADD CONSTRAINT "pages_home_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_home_cantons" ADD CONSTRAINT "pages_home_cantons_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_home_quote_services" ADD CONSTRAINT "pages_home_quote_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_home_pillars" ADD CONSTRAINT "_pages_v_version_home_pillars_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_home_compare_items" ADD CONSTRAINT "_pages_v_version_home_compare_items_before_image_id_media_id_fk" FOREIGN KEY ("before_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_version_home_compare_items" ADD CONSTRAINT "_pages_v_version_home_compare_items_after_image_id_media_id_fk" FOREIGN KEY ("after_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_version_home_compare_items" ADD CONSTRAINT "_pages_v_version_home_compare_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_home_sectors" ADD CONSTRAINT "_pages_v_version_home_sectors_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_home_qualities" ADD CONSTRAINT "_pages_v_version_home_qualities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_home_testimonials" ADD CONSTRAINT "_pages_v_version_home_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_home_steps" ADD CONSTRAINT "_pages_v_version_home_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_home_cantons" ADD CONSTRAINT "_pages_v_version_home_cantons_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_home_quote_services" ADD CONSTRAINT "_pages_v_version_home_quote_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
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
  CREATE INDEX "_pages_v_version_home_quote_services_locale_idx" ON "_pages_v_version_home_quote_services" USING btree ("_locale");`)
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
  DROP TABLE "_pages_v_version_home_pillars" CASCADE;
  DROP TABLE "_pages_v_version_home_compare_items" CASCADE;
  DROP TABLE "_pages_v_version_home_sectors" CASCADE;
  DROP TABLE "_pages_v_version_home_qualities" CASCADE;
  DROP TABLE "_pages_v_version_home_testimonials" CASCADE;
  DROP TABLE "_pages_v_version_home_steps" CASCADE;
  DROP TABLE "_pages_v_version_home_cantons" CASCADE;
  DROP TABLE "_pages_v_version_home_quote_services" CASCADE;
  ALTER TABLE "pages" ALTER COLUMN "page_design" SET DATA TYPE text;
  ALTER TABLE "pages" ALTER COLUMN "page_design" SET DEFAULT 'standard'::text;
  DROP TYPE "public"."enum_pages_page_design";
  CREATE TYPE "public"."enum_pages_page_design" AS ENUM('standard', 'about', 'services', 'projects');
  ALTER TABLE "pages" ALTER COLUMN "page_design" SET DEFAULT 'standard'::"public"."enum_pages_page_design";
  ALTER TABLE "pages" ALTER COLUMN "page_design" SET DATA TYPE "public"."enum_pages_page_design" USING "page_design"::"public"."enum_pages_page_design";
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DATA TYPE text;
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DEFAULT 'standard'::text;
  DROP TYPE "public"."enum__pages_v_version_page_design";
  CREATE TYPE "public"."enum__pages_v_version_page_design" AS ENUM('standard', 'about', 'services', 'projects');
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DEFAULT 'standard'::"public"."enum__pages_v_version_page_design";
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_design" SET DATA TYPE "public"."enum__pages_v_version_page_design" USING "version_page_design"::"public"."enum__pages_v_version_page_design";
  ALTER TABLE "pages_locales" DROP COLUMN "home_headline";
  ALTER TABLE "pages_locales" DROP COLUMN "home_intro";
  ALTER TABLE "pages_locales" DROP COLUMN "home_purpose_eyebrow";
  ALTER TABLE "pages_locales" DROP COLUMN "home_purpose_title";
  ALTER TABLE "pages_locales" DROP COLUMN "home_purpose_intro";
  ALTER TABLE "pages_locales" DROP COLUMN "home_mission_title";
  ALTER TABLE "pages_locales" DROP COLUMN "home_mission_text";
  ALTER TABLE "pages_locales" DROP COLUMN "home_vision_title";
  ALTER TABLE "pages_locales" DROP COLUMN "home_vision_text";
  ALTER TABLE "pages_locales" DROP COLUMN "home_compare_eyebrow";
  ALTER TABLE "pages_locales" DROP COLUMN "home_compare_title";
  ALTER TABLE "pages_locales" DROP COLUMN "home_compare_intro";
  ALTER TABLE "pages_locales" DROP COLUMN "home_compare_before_label";
  ALTER TABLE "pages_locales" DROP COLUMN "home_compare_after_label";
  ALTER TABLE "pages_locales" DROP COLUMN "home_service_title";
  ALTER TABLE "pages_locales" DROP COLUMN "home_sectors_title";
  ALTER TABLE "pages_locales" DROP COLUMN "home_sectors_intro";
  ALTER TABLE "pages_locales" DROP COLUMN "home_why_eyebrow";
  ALTER TABLE "pages_locales" DROP COLUMN "home_why_title";
  ALTER TABLE "pages_locales" DROP COLUMN "home_why_text";
  ALTER TABLE "pages_locales" DROP COLUMN "home_project_text";
  ALTER TABLE "pages_locales" DROP COLUMN "home_testimonials_title";
  ALTER TABLE "pages_locales" DROP COLUMN "home_testimonials_intro";
  ALTER TABLE "pages_locales" DROP COLUMN "home_process_eyebrow";
  ALTER TABLE "pages_locales" DROP COLUMN "home_process_title";
  ALTER TABLE "pages_locales" DROP COLUMN "home_coverage_title";
  ALTER TABLE "pages_locales" DROP COLUMN "home_coverage_intro";
  ALTER TABLE "pages_locales" DROP COLUMN "home_guarantee_title";
  ALTER TABLE "pages_locales" DROP COLUMN "home_guarantee_text";
  ALTER TABLE "pages_locales" DROP COLUMN "home_quote_eyebrow";
  ALTER TABLE "pages_locales" DROP COLUMN "home_quote_title";
  ALTER TABLE "pages_locales" DROP COLUMN "home_quote_intro";
  ALTER TABLE "pages_locales" DROP COLUMN "home_quote_badge";
  ALTER TABLE "pages_locales" DROP COLUMN "home_quote_name_label";
  ALTER TABLE "pages_locales" DROP COLUMN "home_quote_name_placeholder";
  ALTER TABLE "pages_locales" DROP COLUMN "home_quote_phone_label";
  ALTER TABLE "pages_locales" DROP COLUMN "home_quote_phone_placeholder";
  ALTER TABLE "pages_locales" DROP COLUMN "home_quote_canton_label";
  ALTER TABLE "pages_locales" DROP COLUMN "home_quote_canton_placeholder";
  ALTER TABLE "pages_locales" DROP COLUMN "home_quote_service_label";
  ALTER TABLE "pages_locales" DROP COLUMN "home_quote_service_placeholder";
  ALTER TABLE "pages_locales" DROP COLUMN "home_quote_message_label";
  ALTER TABLE "pages_locales" DROP COLUMN "home_quote_message_placeholder";
  ALTER TABLE "pages_locales" DROP COLUMN "home_quote_submit_button";
  ALTER TABLE "pages_locales" DROP COLUMN "home_quote_disclaimer";
  ALTER TABLE "pages_locales" DROP COLUMN "home_quote_whats_app_prompt";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_headline";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_intro";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_purpose_eyebrow";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_purpose_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_purpose_intro";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_mission_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_mission_text";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_vision_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_vision_text";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_compare_eyebrow";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_compare_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_compare_intro";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_compare_before_label";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_compare_after_label";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_service_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_sectors_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_sectors_intro";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_why_eyebrow";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_why_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_why_text";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_project_text";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_testimonials_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_testimonials_intro";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_process_eyebrow";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_process_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_coverage_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_coverage_intro";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_guarantee_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_guarantee_text";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_quote_eyebrow";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_quote_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_quote_intro";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_quote_badge";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_quote_name_label";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_quote_name_placeholder";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_quote_phone_label";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_quote_phone_placeholder";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_quote_canton_label";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_quote_canton_placeholder";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_quote_service_label";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_quote_service_placeholder";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_quote_message_label";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_quote_message_placeholder";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_quote_submit_button";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_quote_disclaimer";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_home_quote_whats_app_prompt";`)
}
