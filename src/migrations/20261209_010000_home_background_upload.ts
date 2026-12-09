import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres';

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE "home_videos" (
      "id" serial PRIMARY KEY NOT NULL,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "url" varchar,
      "thumbnail_u_r_l" varchar,
      "filename" varchar,
      "mime_type" varchar,
      "filesize" numeric,
      "width" numeric,
      "height" numeric,
      "focal_x" numeric,
      "focal_y" numeric
    );

    ALTER TABLE "pages_home" ADD COLUMN "hero_video_id" integer;
    ALTER TABLE "_pages_v_version_home" ADD COLUMN "version_hero_video_id" integer;

    ALTER TABLE "pages_home" ADD CONSTRAINT "pages_home_hero_video_id_home_videos_id_fk"
      FOREIGN KEY ("hero_video_id") REFERENCES "public"."home_videos"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "_pages_v_version_home" ADD CONSTRAINT "_pages_v_version_home_hero_video_id_home_videos_id_fk"
      FOREIGN KEY ("version_hero_video_id") REFERENCES "public"."home_videos"("id") ON DELETE set null ON UPDATE no action;

    CREATE INDEX "home_videos_updated_at_idx" ON "home_videos" USING btree ("updated_at");
    CREATE INDEX "home_videos_created_at_idx" ON "home_videos" USING btree ("created_at");
    CREATE UNIQUE INDEX "home_videos_filename_idx" ON "home_videos" USING btree ("filename");
    CREATE INDEX "pages_home_hero_video_idx" ON "pages_home" USING btree ("hero_video_id");
    CREATE INDEX "_pages_v_version_home_hero_video_idx" ON "_pages_v_version_home" USING btree ("version_hero_video_id");
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "pages_home" DROP CONSTRAINT "pages_home_hero_video_id_home_videos_id_fk";
    ALTER TABLE "_pages_v_version_home" DROP CONSTRAINT "_pages_v_version_home_hero_video_id_home_videos_id_fk";
    DROP INDEX "pages_home_hero_video_idx";
    DROP INDEX "_pages_v_version_home_hero_video_idx";
    ALTER TABLE "pages_home" DROP COLUMN "hero_video_id";
    ALTER TABLE "_pages_v_version_home" DROP COLUMN "version_hero_video_id";
    DROP TABLE "home_videos";
  `);
}
