import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres';

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "home_videos_id" integer;
    ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_home_videos_fk"
      FOREIGN KEY ("home_videos_id") REFERENCES "public"."home_videos"("id") ON DELETE cascade ON UPDATE no action;
    CREATE INDEX "payload_locked_documents_rels_home_videos_id_idx"
      ON "payload_locked_documents_rels" USING btree ("home_videos_id");
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_home_videos_fk";
    DROP INDEX "payload_locked_documents_rels_home_videos_id_idx";
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "home_videos_id";
  `);
}
