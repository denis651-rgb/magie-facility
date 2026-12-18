import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TYPE "public"."enum_pages_about_intro_media" AS ENUM('images', 'video');
  CREATE TYPE "public"."enum__pages_v_version_about_intro_media" AS ENUM('images', 'video');
  ALTER TABLE "pages" ADD COLUMN "about_intro_media" "enum_pages_about_intro_media" DEFAULT 'images';
  ALTER TABLE "pages" ADD COLUMN "about_intro_video_url" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_about_intro_media" "enum__pages_v_version_about_intro_media" DEFAULT 'images';
  ALTER TABLE "_pages_v" ADD COLUMN "version_about_intro_video_url" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "pages" DROP COLUMN "about_intro_media";
  ALTER TABLE "pages" DROP COLUMN "about_intro_video_url";
  ALTER TABLE "_pages_v" DROP COLUMN "version_about_intro_media";
  ALTER TABLE "_pages_v" DROP COLUMN "version_about_intro_video_url";
  DROP TYPE "public"."enum_pages_about_intro_media";
  DROP TYPE "public"."enum__pages_v_version_about_intro_media";`)
}
