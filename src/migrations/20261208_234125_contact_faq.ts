import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "pages_contact_faqs" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "question" varchar,
    "answer" varchar
  );

  CREATE TABLE "_pages_v_version_contact_faqs" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "question" varchar,
    "answer" varchar,
    "_uuid" varchar
  );

  ALTER TABLE "pages" ADD COLUMN "contact_show_faq" boolean DEFAULT true;
  ALTER TABLE "pages_locales" ADD COLUMN "contact_faq_title" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_contact_show_faq" boolean DEFAULT true;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_contact_faq_title" varchar;
  ALTER TABLE "pages_contact_faqs" ADD CONSTRAINT "pages_contact_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_contact_faqs" ADD CONSTRAINT "_pages_v_version_contact_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_contact_faqs_order_idx" ON "pages_contact_faqs" USING btree ("_order");
  CREATE INDEX "pages_contact_faqs_parent_id_idx" ON "pages_contact_faqs" USING btree ("_parent_id");
  CREATE INDEX "pages_contact_faqs_locale_idx" ON "pages_contact_faqs" USING btree ("_locale");
  CREATE INDEX "_pages_v_version_contact_faqs_order_idx" ON "_pages_v_version_contact_faqs" USING btree ("_order");
  CREATE INDEX "_pages_v_version_contact_faqs_parent_id_idx" ON "_pages_v_version_contact_faqs" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_contact_faqs_locale_idx" ON "_pages_v_version_contact_faqs" USING btree ("_locale");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_contact_faqs" CASCADE;
  DROP TABLE "_pages_v_version_contact_faqs" CASCADE;
  ALTER TABLE "pages" DROP COLUMN "contact_show_faq";
  ALTER TABLE "pages_locales" DROP COLUMN "contact_faq_title";
  ALTER TABLE "_pages_v" DROP COLUMN "version_contact_show_faq";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_contact_faq_title";`)
}
