import { sql } from "@payloadcms/db-postgres";
import { APIError, type CollectionBeforeDeleteHook } from "payload";

export const preventLinkedHomeVideoDeletion: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const db = req.payload.db;
  const transactionID = await req.transactionID;
  const transaction = transactionID ? db.sessions?.[transactionID]?.db : undefined;
  const connection = (transaction ?? db.drizzle) as typeof db.drizzle;
  const videoID = Number(id);
  const { rows } = await connection.execute<{ area: string }>(sql`
    SELECT area FROM (
      SELECT 'Portada de Inicio' AS area FROM pages_home WHERE hero_video_id = ${videoID}
      UNION ALL
      SELECT 'Borradores de Inicio' AS area FROM _pages_v_version_home WHERE hero_video_id = ${videoID}
    ) AS linked_home_videos LIMIT 1
  `);
  if (rows[0]) {
    throw new APIError(`No puedes eliminar este video porque está vinculado a ${rows[0].area}.`, 409, null, true);
  }
};
