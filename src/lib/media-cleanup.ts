import { unlink } from "node:fs/promises";
import { sql } from "@payloadcms/db-postgres";
import type { Payload, TaskConfig } from "payload";
import { removeUnownedAmplifyImage, useAmplifyMedia } from "./amplify-media";
import { storedHomeVideoPath } from "./home-video-storage";
import { mediaFilePath } from "./media-storage";
import { uploadTables, withUploadWriteTransaction, type DatabaseConnection, type UploadCollection } from "./upload-lifecycle";

const batchSize = 50;
const gracePeriodHours = 48;

async function retireUnusedUploads(db: DatabaseConnection, collection: UploadCollection) {
  const table = sql.identifier(uploadTables[collection]);
  const hasReference = sql`EXISTS (
    SELECT 1 FROM magie_upload_references
    WHERE collection = ${collection} AND asset_id = asset.id::text
  )`;

  await db.execute(sql`
    UPDATE ${table} AS asset SET unused_since = NULL
    WHERE unused_since IS NOT NULL AND (keep_in_library IS DISTINCT FROM FALSE OR ${hasReference})
  `);
  await db.execute(sql`
    UPDATE ${table} AS asset SET unused_since = now()
    WHERE keep_in_library IS FALSE AND unused_since IS NULL AND NOT ${hasReference}
  `);
  const { rows } = await db.execute<{ filename: string | null }>(sql`
    WITH expired AS (
      SELECT id FROM ${table} AS asset
      WHERE keep_in_library IS FALSE
        AND GREATEST(unused_since, updated_at) <= now() - make_interval(hours => ${gracePeriodHours})
        AND unused_since IS NOT NULL AND NOT ${hasReference}
      ORDER BY unused_since, id LIMIT ${batchSize}
    )
    DELETE FROM ${table} AS asset USING expired WHERE asset.id = expired.id
    RETURNING asset.filename
  `);

  // Commit record removal with its deletion request. A disk error can then be retried without reviving a broken upload.
  for (const { filename } of rows) {
    if (!filename) continue;
    if (collection === "media" && useAmplifyMedia) {
      await removeUnownedAmplifyImage(db, filename);
    } else {
      await db.execute(sql`
        INSERT INTO magie_upload_deletions (collection, filename) VALUES (${collection}, ${filename})
        ON CONFLICT DO NOTHING
      `);
    }
  }
  return rows.length;
}

async function removeQueuedFiles(db: DatabaseConnection, payload: Payload) {
  const { rows } = await db.execute<{ collection: UploadCollection; filename: string }>(sql`
    SELECT collection, filename FROM magie_upload_deletions
    ORDER BY last_attempt_at NULLS FIRST, queued_at LIMIT ${batchSize}
  `);
  let removed = 0;
  for (const { collection, filename } of rows) {
    const table = sql.identifier(uploadTables[collection]);
    const { rows: owners } = await db.execute(sql`SELECT 1 FROM ${table} WHERE filename = ${filename} LIMIT 1`);
    if (!owners.length) {
      const file = collection === "media" ? mediaFilePath(filename) : storedHomeVideoPath(filename);
      try {
        if (!file || /[\\/]/.test(filename)) throw new Error("Nombre de archivo no válido.");
        await unlink(file).catch((error: NodeJS.ErrnoException) => {
          if (error.code !== "ENOENT") throw error;
        });
        removed++;
      } catch (error) {
        payload.logger.error({ err: error, msg: "Quedó pendiente la eliminación de un archivo multimedia." });
        await db.execute(sql`
          UPDATE magie_upload_deletions SET last_attempt_at = now()
          WHERE collection = ${collection} AND filename = ${filename}
        `);
        continue;
      }
    }
    await db.execute(sql`DELETE FROM magie_upload_deletions WHERE collection = ${collection} AND filename = ${filename}`);
  }
  return removed;
}

export async function cleanUnusedUploads(payload: Payload) {
  const records = await withUploadWriteTransaction(payload, async (db) => {
    const images = await retireUnusedUploads(db, "media");
    const videos = await retireUnusedUploads(db, "home-videos");
    return images + videos;
  });
  const files = await withUploadWriteTransaction(payload, (db) => removeQueuedFiles(db, payload));
  return { records, files };
}

export const uploadCleanupTask: TaskConfig = {
  slug: "cleanUnusedUploads",
  label: "Limpiar archivos multimedia sin uso",
  schedule: [{ cron: "*/15 * * * *", queue: "media-maintenance" }],
  outputSchema: [
    { name: "records", type: "number" },
    { name: "files", type: "number" },
  ],
  handler: async ({ req }) => ({ output: await cleanUnusedUploads(req.payload) }),
};
