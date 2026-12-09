import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_about_banner_media" AS ENUM('video', 'image');
  CREATE TYPE "public"."enum__pages_v_version_about_banner_media" AS ENUM('video', 'image');
  ALTER TABLE "pages" ADD COLUMN "about_banner_media" "enum_pages_about_banner_media" DEFAULT 'video';
  ALTER TABLE "_pages_v" ADD COLUMN "version_about_banner_media" "enum__pages_v_version_about_banner_media" DEFAULT 'video';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" DROP COLUMN "about_banner_media";
  ALTER TABLE "_pages_v" DROP COLUMN "version_about_banner_media";
  DROP TYPE "public"."enum_pages_about_banner_media";
  DROP TYPE "public"."enum__pages_v_version_about_banner_media";`)
}
