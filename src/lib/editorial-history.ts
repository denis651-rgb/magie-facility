import { sql } from "@payloadcms/db-postgres";
import type { CollectionAfterChangeHook } from "payload";
import { uploadWriteTransaction, type DatabaseConnection } from "./upload-lifecycle";

const versionTables = {
  pages: "_pages_v",
  services: "_services_v",
  projects: "_projects_v",
} as const;

export const editorialVersionLimit = 3;

// Keep the current published content and the active draft (if any) inside the same limit.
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
    WITH ranked_history AS (
      SELECT id, latest, version__status,
        ROW_NUMBER() OVER (
          PARTITION BY parent_id
          ORDER BY (latest IS TRUE) DESC,
            (version__status = 'published') DESC NULLS LAST,
            updated_at DESC, id DESC
        ) AS position
      FROM ${table}
      WHERE ${scope}
    )
    SELECT id FROM ranked_history
    WHERE position > ${editorialVersionLimit}
      OR (version__status = 'draft' AND latest IS NOT TRUE)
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
