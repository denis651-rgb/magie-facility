import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres';

export async function up({ db }: MigrateUpArgs): Promise<void> {
  const videoUrl = 'https://youtu.be/gdBp9aKQm3Q?si=_aOiQwwzYSqIvqQ5';
  await db.execute(sql`
    ALTER TABLE "pages" ADD COLUMN "about_banner_video_url" varchar;
    ALTER TABLE "_pages_v" ADD COLUMN "version_about_banner_video_url" varchar;
  `);
  await db.execute(sql`
    UPDATE "pages" SET "about_banner_video_url" = ${videoUrl}
    WHERE "page_design" = 'about';
  `);
  await db.execute(sql`
    UPDATE "_pages_v" SET "version_about_banner_video_url" = ${videoUrl}
    WHERE "version_page_design" = 'about' AND "latest" IS TRUE;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "pages" DROP COLUMN "about_banner_video_url";
    ALTER TABLE "_pages_v" DROP COLUMN "version_about_banner_video_url";
  `);
}
