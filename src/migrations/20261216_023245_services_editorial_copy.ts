import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_locales" ADD COLUMN "services_content_section_copy" jsonb;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_services_content_section_copy" jsonb;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_locales" DROP COLUMN "services_content_section_copy";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_services_content_section_copy";`)
}
