import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres';

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "_pages_v_version_home" DROP CONSTRAINT "_pages_v_version_home_hero_video_id_home_videos_id_fk";
    DROP INDEX "_pages_v_version_home_hero_video_idx";
    ALTER TABLE "_pages_v_version_home" ADD COLUMN "hero_video_id" integer;
    UPDATE "_pages_v_version_home" SET "hero_video_id" = "version_hero_video_id" WHERE "version_hero_video_id" IS NOT NULL;
    ALTER TABLE "_pages_v_version_home" ADD CONSTRAINT "_pages_v_version_home_hero_video_id_home_videos_id_fk"
      FOREIGN KEY ("hero_video_id") REFERENCES "public"."home_videos"("id") ON DELETE set null ON UPDATE no action;
    CREATE INDEX "_pages_v_version_home_hero_video_idx" ON "_pages_v_version_home" USING btree ("hero_video_id");
    ALTER TABLE "_pages_v_version_home" DROP COLUMN "version_hero_video_id";
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "_pages_v_version_home" DROP CONSTRAINT "_pages_v_version_home_hero_video_id_home_videos_id_fk";
    DROP INDEX "_pages_v_version_home_hero_video_idx";
    ALTER TABLE "_pages_v_version_home" ADD COLUMN "version_hero_video_id" integer;
    UPDATE "_pages_v_version_home" SET "version_hero_video_id" = "hero_video_id" WHERE "hero_video_id" IS NOT NULL;
    ALTER TABLE "_pages_v_version_home" ADD CONSTRAINT "_pages_v_version_home_hero_video_id_home_videos_id_fk"
      FOREIGN KEY ("version_hero_video_id") REFERENCES "public"."home_videos"("id") ON DELETE set null ON UPDATE no action;
    CREATE INDEX "_pages_v_version_home_hero_video_idx" ON "_pages_v_version_home" USING btree ("version_hero_video_id");
    ALTER TABLE "_pages_v_version_home" DROP COLUMN "hero_video_id";
  `);
}
