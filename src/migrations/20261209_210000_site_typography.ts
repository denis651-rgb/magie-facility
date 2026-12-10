import { sql, type MigrateDownArgs, type MigrateUpArgs } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      ADD COLUMN "typography_scale" numeric DEFAULT 100,
      ADD COLUMN "typography_headings" numeric DEFAULT 100,
      ADD COLUMN "typography_subheadings" numeric DEFAULT 100,
      ADD COLUMN "typography_body" numeric DEFAULT 100,
      ADD COLUMN "typography_interface" numeric DEFAULT 100;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings"
      DROP COLUMN "typography_scale",
      DROP COLUMN "typography_headings",
      DROP COLUMN "typography_subheadings",
      DROP COLUMN "typography_body",
      DROP COLUMN "typography_interface";
  `);
}
