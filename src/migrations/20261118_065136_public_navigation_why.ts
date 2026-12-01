import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_navigation_menu_items_destination" ADD VALUE 'why' BEFORE 'page';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "navigation_menu_items" ALTER COLUMN "destination" SET DATA TYPE text;
  ALTER TABLE "navigation_menu_items" ALTER COLUMN "destination" SET DEFAULT 'home'::text;
  DROP TYPE "public"."enum_navigation_menu_items_destination";
  CREATE TYPE "public"."enum_navigation_menu_items_destination" AS ENUM('home', 'services', 'projects', 'about', 'contact', 'page');
  ALTER TABLE "navigation_menu_items" ALTER COLUMN "destination" SET DEFAULT 'home'::"public"."enum_navigation_menu_items_destination";
  ALTER TABLE "navigation_menu_items" ALTER COLUMN "destination" SET DATA TYPE "public"."enum_navigation_menu_items_destination" USING "destination"::"public"."enum_navigation_menu_items_destination";`)
}
