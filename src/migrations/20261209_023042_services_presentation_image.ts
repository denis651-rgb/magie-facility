import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" ADD COLUMN "services_content_presentation_image_id" integer;
  ALTER TABLE "_pages_v" ADD COLUMN "version_services_content_presentation_image_id" integer;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_services_content_presentation_image_id_media_id_fk" FOREIGN KEY ("services_content_presentation_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_services_content_presentation_imag_a2e2a543_fk" FOREIGN KEY ("version_services_content_presentation_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_services_content_services_content_presentation_ima_idx" ON "pages" USING btree ("services_content_presentation_image_id");
  CREATE INDEX "_pages_v_version_services_content_version_services_conte_idx" ON "_pages_v" USING btree ("version_services_content_presentation_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" DROP CONSTRAINT "pages_services_content_presentation_image_id_media_id_fk";

  ALTER TABLE "_pages_v" DROP CONSTRAINT "_pages_v_version_services_content_presentation_imag_a2e2a543_fk";

  DROP INDEX "pages_services_content_services_content_presentation_ima_idx";
  DROP INDEX "_pages_v_version_services_content_version_services_conte_idx";
  ALTER TABLE "pages" DROP COLUMN "services_content_presentation_image_id";
  ALTER TABLE "_pages_v" DROP COLUMN "version_services_content_presentation_image_id";`)
}
