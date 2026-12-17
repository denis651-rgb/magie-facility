import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'cleanUnusedUploads');
  CREATE TYPE "public"."enum_payload_jobs_log_state" AS ENUM('failed', 'succeeded');
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'cleanUnusedUploads');
  CREATE TABLE "payload_jobs_log" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "executed_at" timestamp(3) with time zone NOT NULL,
    "completed_at" timestamp(3) with time zone NOT NULL,
    "task_slug" "enum_payload_jobs_log_task_slug" NOT NULL,
    "task_i_d" varchar NOT NULL,
    "input" jsonb,
    "output" jsonb,
    "state" "enum_payload_jobs_log_state" NOT NULL,
    "error" jsonb
  );

  CREATE TABLE "payload_jobs" (
    "id" serial PRIMARY KEY NOT NULL,
    "input" jsonb,
    "completed_at" timestamp(3) with time zone,
    "total_tried" numeric DEFAULT 0,
    "has_error" boolean DEFAULT false,
    "error" jsonb,
    "task_slug" "enum_payload_jobs_task_slug",
    "queue" varchar DEFAULT 'default',
    "wait_until" timestamp(3) with time zone,
    "processing" boolean DEFAULT false,
    "meta" jsonb,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "payload_jobs_stats" (
    "id" serial PRIMARY KEY NOT NULL,
    "stats" jsonb,
    "updated_at" timestamp(3) with time zone,
    "created_at" timestamp(3) with time zone
  );

  ALTER TABLE "media" ADD COLUMN "keep_in_library" boolean DEFAULT true;
  ALTER TABLE "media" ADD COLUMN "unused_since" timestamp(3) with time zone;
  ALTER TABLE "home_videos" ADD COLUMN "keep_in_library" boolean DEFAULT true;
  ALTER TABLE "home_videos" ADD COLUMN "unused_since" timestamp(3) with time zone;
  ALTER TABLE "payload_jobs_log" ADD CONSTRAINT "payload_jobs_log_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."payload_jobs"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_jobs_log_order_idx" ON "payload_jobs_log" USING btree ("_order");
  CREATE INDEX "payload_jobs_log_parent_id_idx" ON "payload_jobs_log" USING btree ("_parent_id");
  CREATE INDEX "payload_jobs_completed_at_idx" ON "payload_jobs" USING btree ("completed_at");
  CREATE INDEX "payload_jobs_total_tried_idx" ON "payload_jobs" USING btree ("total_tried");
  CREATE INDEX "payload_jobs_has_error_idx" ON "payload_jobs" USING btree ("has_error");
  CREATE INDEX "payload_jobs_task_slug_idx" ON "payload_jobs" USING btree ("task_slug");
  CREATE INDEX "payload_jobs_queue_idx" ON "payload_jobs" USING btree ("queue");
  CREATE INDEX "payload_jobs_wait_until_idx" ON "payload_jobs" USING btree ("wait_until");
  CREATE INDEX "payload_jobs_processing_idx" ON "payload_jobs" USING btree ("processing");
  CREATE INDEX "payload_jobs_updated_at_idx" ON "payload_jobs" USING btree ("updated_at");
  CREATE INDEX "payload_jobs_created_at_idx" ON "payload_jobs" USING btree ("created_at");

  CREATE TABLE magie_upload_deletions (
    collection text NOT NULL CHECK (collection IN ('media', 'home-videos')),
    filename text NOT NULL,
    queued_at timestamptz NOT NULL DEFAULT now(),
    last_attempt_at timestamptz,
    PRIMARY KEY (collection, filename)
  );

  CREATE VIEW magie_upload_references AS
  SELECT collection, asset_id, area FROM (
    SELECT 'media'::text AS collection, logo_id::text AS asset_id, 'Datos de la empresa'::text AS area
      FROM company_settings
    UNION ALL SELECT 'media', favicon_id::text, 'Configuración del sitio' FROM site_settings
    UNION ALL SELECT 'media', image_id::text, 'Categorías de servicios' FROM service_categories
    UNION ALL SELECT 'media', images.id::text, 'Páginas' FROM pages p
      CROSS JOIN LATERAL (VALUES (p.hero_image_id), (p.about_first_image_id),
        (p.about_second_image_id), (p.services_content_presentation_image_id)) images(id)
    UNION ALL SELECT 'media', images.id::text, 'Versiones de páginas' FROM _pages_v p
      CROSS JOIN LATERAL (VALUES (p.version_hero_image_id), (p.version_about_first_image_id),
        (p.version_about_second_image_id), (p.version_services_content_presentation_image_id)) images(id)
    UNION ALL SELECT 'media', images.id::text, 'Comparativas de Inicio' FROM pages_home_compare_items p
      CROSS JOIN LATERAL (VALUES (p.before_image_id), (p.after_image_id)) images(id)
    UNION ALL SELECT 'media', images.id::text, 'Versiones de comparativas de Inicio' FROM _pages_v_version_home_compare_items p
      CROSS JOIN LATERAL (VALUES (p.before_image_id), (p.after_image_id)) images(id)
    UNION ALL SELECT 'media', cover_image_id::text, 'Servicios' FROM services
    UNION ALL SELECT 'media', version_cover_image_id::text, 'Versiones de servicios' FROM _services_v
    UNION ALL SELECT 'media', media_id::text, 'Galerías de servicios' FROM services_rels
    UNION ALL SELECT 'media', media_id::text, 'Versiones de servicios' FROM _services_v_rels
    UNION ALL SELECT 'media', media_id::text, 'Galerías de trabajos' FROM projects_rels
    UNION ALL SELECT 'media', media_id::text, 'Versiones de trabajos' FROM _projects_v_rels
    UNION ALL SELECT 'media', COALESCE(item #>> '{value,id}', item ->> 'value'), rich.area FROM (
      SELECT content AS body, 'Contenido de páginas' AS area FROM pages_locales
      UNION ALL SELECT version_content, 'Versiones de páginas' FROM _pages_v_locales
      UNION ALL SELECT description, 'Contenido de servicios' FROM services_locales
      UNION ALL SELECT version_description, 'Versiones de servicios' FROM _services_v_locales
    ) rich CROSS JOIN LATERAL jsonb_path_query(rich.body, '$.** ? (@.relationTo == "media")') AS items(item)
    UNION ALL SELECT 'home-videos', hero_video_id::text, 'Portada de Inicio' FROM pages_home
    UNION ALL SELECT 'home-videos', hero_video_id::text, 'Versiones de Inicio' FROM _pages_v_version_home
  ) references_in_use WHERE asset_id IS NOT NULL;

  -- Only files that already belong to site content enter the lifecycle. Preserve unused library uploads.
  UPDATE media SET keep_in_library = FALSE WHERE id::text IN (
    SELECT asset_id FROM magie_upload_references WHERE collection = 'media'
  );
  UPDATE home_videos SET keep_in_library = FALSE WHERE id::text IN (
    SELECT asset_id FROM magie_upload_references WHERE collection = 'home-videos'
  );`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP VIEW magie_upload_references;
  DROP TABLE magie_upload_deletions;
  DROP TABLE "payload_jobs_log" CASCADE;
  DROP TABLE "payload_jobs" CASCADE;
  DROP TABLE "payload_jobs_stats" CASCADE;
  ALTER TABLE "media" DROP COLUMN "keep_in_library";
  ALTER TABLE "media" DROP COLUMN "unused_since";
  ALTER TABLE "home_videos" DROP COLUMN "keep_in_library";
  ALTER TABLE "home_videos" DROP COLUMN "unused_since";
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  DROP TYPE "public"."enum_payload_jobs_log_state";
  DROP TYPE "public"."enum_payload_jobs_task_slug";`)
}
