import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres';

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "pages" ADD COLUMN "about_stats_enabled" boolean DEFAULT true;
    ALTER TABLE "_pages_v" ADD COLUMN "version_about_stats_enabled" boolean DEFAULT true;
    ALTER TABLE "pages_locales"
      ADD COLUMN "about_stats_title" varchar,
      ADD COLUMN "about_experience_value" varchar,
      ADD COLUMN "about_experience_label" varchar,
      ADD COLUMN "about_cities_value" varchar,
      ADD COLUMN "about_cities_label" varchar,
      ADD COLUMN "about_trained_staff_value" varchar,
      ADD COLUMN "about_trained_staff_label" varchar;
    ALTER TABLE "_pages_v_locales"
      ADD COLUMN "version_about_stats_title" varchar,
      ADD COLUMN "version_about_experience_value" varchar,
      ADD COLUMN "version_about_experience_label" varchar,
      ADD COLUMN "version_about_cities_value" varchar,
      ADD COLUMN "version_about_cities_label" varchar,
      ADD COLUMN "version_about_trained_staff_value" varchar,
      ADD COLUMN "version_about_trained_staff_label" varchar;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "pages" DROP COLUMN "about_stats_enabled";
    ALTER TABLE "_pages_v" DROP COLUMN "version_about_stats_enabled";
    ALTER TABLE "pages_locales"
      DROP COLUMN "about_stats_title",
      DROP COLUMN "about_experience_value",
      DROP COLUMN "about_experience_label",
      DROP COLUMN "about_cities_value",
      DROP COLUMN "about_cities_label",
      DROP COLUMN "about_trained_staff_value",
      DROP COLUMN "about_trained_staff_label";
    ALTER TABLE "_pages_v_locales"
      DROP COLUMN "version_about_stats_title",
      DROP COLUMN "version_about_experience_value",
      DROP COLUMN "version_about_experience_label",
      DROP COLUMN "version_about_cities_value",
      DROP COLUMN "version_about_cities_label",
      DROP COLUMN "version_about_trained_staff_value",
      DROP COLUMN "version_about_trained_staff_label";
  `);
}
