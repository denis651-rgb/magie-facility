import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_locales" ADD COLUMN "about_commitment_title" varchar;
  ALTER TABLE "pages_locales" ADD COLUMN "about_commitment_quote" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_about_commitment_title" varchar;
  ALTER TABLE "_pages_v_locales" ADD COLUMN "version_about_commitment_quote" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_locales" DROP COLUMN "about_commitment_title";
  ALTER TABLE "pages_locales" DROP COLUMN "about_commitment_quote";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_about_commitment_title";
  ALTER TABLE "_pages_v_locales" DROP COLUMN "version_about_commitment_quote";`)
}
