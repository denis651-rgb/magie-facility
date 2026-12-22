import { sql } from "@payloadcms/db-postgres";
import type { CollectionAfterChangeHook } from "payload";
import { uploadWriteTransaction, type DatabaseConnection } from "./upload-lifecycle";

const versionTables = {
  pages: "_pages_v",
  services: "_services_v",
  projects: "_projects_v",
} as const;

const publicationLimits = { pages: 3, services: 4, projects: 4 } as const;

// Disable Payload's common cap so drafts cannot push publications out of history.
export const editorialVersions = { drafts: true, maxPerDoc: 0 } as const;

export const editorialCollections = ["pages", "services", "projects"] as const;
type EditorialCollection = typeof editorialCollections[number];

export async function trimEditorialHistory(
  db: DatabaseConnection,
  collection: EditorialCollection,
  { apply, parentId }: { apply: boolean; parentId?: number | string },
) {
  const table = sql.identifier(versionTables[collection]);
  const scope = parentId === undefined ? sql`parent_id IS NOT NULL` : sql`parent_id = ${parentId}`;
  const obsolete = sql`
    WITH publication_history AS (
      SELECT id, ROW_NUMBER() OVER (PARTITION BY parent_id ORDER BY updated_at DESC, id DESC) AS position
      FROM ${table}
      WHERE ${scope} AND version__status = 'published'
    )
    SELECT id FROM ${table}
    WHERE ${scope} AND latest IS NOT TRUE
      AND (version__status = 'draft' OR id IN (
        SELECT id FROM publication_history WHERE position > ${publicationLimits[collection]}
      ))
  `;
  if (apply) {
    const result = await db.execute(sql`
      DELETE FROM ${table} AS version USING (${obsolete}) AS obsolete WHERE version.id = obsolete.id
    `);
    return result.rowCount ?? 0;
  }
  const { rows } = await db.execute<{ count: number }>(sql`
    SELECT count(*)::integer AS count FROM (${obsolete}) AS obsolete
  `);
  return rows[0].count;
}

export const retainEditorialHistory: CollectionAfterChangeHook = async ({ collection, doc, req }) => {
  const db = await uploadWriteTransaction(req);
  await trimEditorialHistory(db, collection.slug as EditorialCollection, { apply: true, parentId: doc.id });
  return doc;
};
