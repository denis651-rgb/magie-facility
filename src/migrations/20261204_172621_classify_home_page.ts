import {type MigrateUpArgs,type MigrateDownArgs,sql} from '@payloadcms/db-postgres'

// A separate transaction is required before using the enum value added above.
// Reclassify the configured home and its versions without changing any texts.
export async function up({db}:MigrateUpArgs):Promise<void> {
  await db.execute(sql`
    UPDATE "pages" SET "page_design" = 'home'
    WHERE "page_design" = 'standard' AND "id" IN (SELECT "home_page_id" FROM "navigation");
    UPDATE "_pages_v" SET "version_page_design" = 'home'
    WHERE "version_page_design" = 'standard' AND "parent_id" IN (SELECT "home_page_id" FROM "navigation");
  `)
}
export async function down({db}:MigrateDownArgs):Promise<void> {
  await db.execute(sql`
    UPDATE "pages" SET "page_design" = 'standard'
    WHERE "page_design" = 'home' AND "id" IN (SELECT "home_page_id" FROM "navigation");
    UPDATE "_pages_v" SET "version_page_design" = 'standard'
    WHERE "version_page_design" = 'home' AND "parent_id" IN (SELECT "home_page_id" FROM "navigation");
  `)
}
