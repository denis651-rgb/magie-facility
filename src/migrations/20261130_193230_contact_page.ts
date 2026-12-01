import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_contact_page_submission_channel" AS ENUM('whatsapp', 'email');
  CREATE TABLE "contact_page" (
    "id" serial PRIMARY KEY NOT NULL,
    "submission_channel" "enum_contact_page_submission_channel" DEFAULT 'whatsapp' NOT NULL,
    "show_social" boolean DEFAULT true,
    "updated_at" timestamp(3) with time zone,
    "created_at" timestamp(3) with time zone
  );

  CREATE TABLE "contact_page_locales" (
    "eyebrow" varchar,
    "title" varchar,
    "intro" varchar,
    "side_title" varchar,
    "side_description" varchar,
    "form_title" varchar,
    "form_description" varchar,
    "button_label" varchar,
    "message_prefix" varchar,
    "first_name_label" varchar,
    "first_name_placeholder" varchar,
    "last_name_label" varchar,
    "last_name_placeholder" varchar,
    "city_label" varchar,
    "city_placeholder" varchar,
    "subject_label" varchar,
    "subject_placeholder" varchar,
    "message_label" varchar,
    "message_placeholder" varchar,
    "social_eyebrow" varchar,
    "social_title" varchar,
    "social_description" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" integer NOT NULL
  );

  ALTER TABLE "company_settings_social_links" ADD COLUMN "handle" varchar;
  ALTER TABLE "contact_page_locales" ADD CONSTRAINT "contact_page_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."contact_page"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "contact_page_locales_locale_parent_id_unique" ON "contact_page_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "contact_page_locales_parent_id_idx" ON "contact_page_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "contact_page" CASCADE;
  DROP TABLE "contact_page_locales" CASCADE;
  ALTER TABLE "company_settings_social_links" DROP COLUMN "handle";
  DROP TYPE "public"."enum_contact_page_submission_channel";`)
}
