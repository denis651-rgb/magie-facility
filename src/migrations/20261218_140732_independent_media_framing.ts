import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "media" ADD COLUMN "mobile_focal_x" numeric;
  ALTER TABLE "media" ADD COLUMN "mobile_focal_y" numeric;
  ALTER TABLE "media" ADD COLUMN "mobile_zoom" numeric;
  ALTER TABLE "media" ADD COLUMN "category_focal_x" numeric;
  ALTER TABLE "media" ADD COLUMN "category_focal_y" numeric;
  ALTER TABLE "media" ADD COLUMN "category_zoom" numeric;
  ALTER TABLE "media" ADD COLUMN "circle_focal_x" numeric;
  ALTER TABLE "media" ADD COLUMN "circle_focal_y" numeric;
  ALTER TABLE "media" ADD COLUMN "circle_zoom" numeric;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "media" DROP COLUMN "mobile_focal_x";
  ALTER TABLE "media" DROP COLUMN "mobile_focal_y";
  ALTER TABLE "media" DROP COLUMN "mobile_zoom";
  ALTER TABLE "media" DROP COLUMN "category_focal_x";
  ALTER TABLE "media" DROP COLUMN "category_focal_y";
  ALTER TABLE "media" DROP COLUMN "category_zoom";
  ALTER TABLE "media" DROP COLUMN "circle_focal_x";
  ALTER TABLE "media" DROP COLUMN "circle_focal_y";
  ALTER TABLE "media" DROP COLUMN "circle_zoom";`)
}
