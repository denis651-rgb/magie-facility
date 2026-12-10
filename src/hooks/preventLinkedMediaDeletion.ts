import { sql } from "@payloadcms/db-postgres";
import { APIError, type CollectionBeforeDeleteHook } from "payload";

export const preventLinkedMediaDeletion: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const db = req.payload.db;
  const transactionID = await req.transactionID;
  const transaction = transactionID ? db.sessions?.[transactionID]?.db : undefined;
  const connection = (transaction ?? db.drizzle) as typeof db.drizzle;
  const mediaID = Number(id);
  const reference = sql`'$.** ? (@.relationTo == "media" && (@.value == $id || @.value == $textID || @.value.id == $id || @.value.id == $textID))'`;
  const values = sql`jsonb_build_object('id', ${mediaID}::integer, 'textID', ${String(id)}::text)`;

  const { rows } = await connection.execute<{ area: string }>(sql`
    SELECT area FROM (
      SELECT 'Datos de la empresa' AS area FROM company_settings WHERE logo_id = ${mediaID}
      UNION ALL SELECT 'Configuración del sitio' FROM site_settings WHERE favicon_id = ${mediaID}
      UNION ALL SELECT 'Categorías de servicios' FROM service_categories WHERE image_id = ${mediaID}
      UNION ALL SELECT 'Páginas' FROM pages WHERE ${mediaID} IN (hero_image_id, about_first_image_id, about_second_image_id, services_content_presentation_image_id)
      UNION ALL SELECT 'Versiones de páginas' FROM _pages_v
        WHERE ${mediaID} IN (version_hero_image_id, version_about_first_image_id, version_about_second_image_id, version_services_content_presentation_image_id)
      UNION ALL SELECT 'Servicios' FROM services WHERE cover_image_id = ${mediaID}
      UNION ALL SELECT 'Versiones de servicios' FROM _services_v WHERE version_cover_image_id = ${mediaID}
      UNION ALL SELECT 'Galerías de servicios' FROM services_rels WHERE media_id = ${mediaID}
      UNION ALL SELECT 'Versiones de servicios' FROM _services_v_rels WHERE media_id = ${mediaID}
      UNION ALL SELECT 'Galerías de trabajos' FROM projects_rels WHERE media_id = ${mediaID}
      UNION ALL SELECT 'Versiones de trabajos' FROM _projects_v_rels WHERE media_id = ${mediaID}
      UNION ALL SELECT 'Contenido de páginas' FROM pages_locales WHERE jsonb_path_exists(content, ${reference}, ${values})
      UNION ALL SELECT 'Versiones de páginas' FROM _pages_v_locales WHERE jsonb_path_exists(version_content, ${reference}, ${values})
      UNION ALL SELECT 'Contenido de servicios' FROM services_locales WHERE jsonb_path_exists(description, ${reference}, ${values})
      UNION ALL SELECT 'Versiones de servicios' FROM _services_v_locales WHERE jsonb_path_exists(version_description, ${reference}, ${values})
    ) AS references_in_use LIMIT 1
  `);

  if (rows[0]) {
    throw new APIError(`No puedes eliminar esta imagen porque está vinculada en ${rows[0].area}.`, 409, null, true);
  }
};
