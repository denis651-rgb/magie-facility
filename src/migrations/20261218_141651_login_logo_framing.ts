import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "media" ADD COLUMN "login_focal_x" numeric;
  ALTER TABLE "media" ADD COLUMN "login_focal_y" numeric;
  ALTER TABLE "media" ADD COLUMN "login_zoom" numeric;
  ALTER TABLE "media" ADD COLUMN "login_circular" boolean DEFAULT true;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "media" DROP COLUMN "login_focal_x";
  ALTER TABLE "media" DROP COLUMN "login_focal_y";
  ALTER TABLE "media" DROP COLUMN "login_zoom";
  ALTER TABLE "media" DROP COLUMN "login_circular";`)
}
