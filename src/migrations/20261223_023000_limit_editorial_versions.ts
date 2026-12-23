import { type MigrateUpArgs, type MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db, payload }: MigrateUpArgs): Promise<void> {
  // Use the same advisory lock as editorial writes and multimedia cleanup.
  await db.execute(sql`SELECT pg_advisory_xact_lock(127823317, 17)`);
  for (const name of ["_pages_v", "_services_v", "_projects_v"]) {
    const table = sql.identifier(name);
    const result = await db.execute(sql`
      WITH ranked_history AS (
        SELECT id, latest, version__status,
          ROW_NUMBER() OVER (
            PARTITION BY parent_id
            ORDER BY (latest IS TRUE) DESC,
              (version__status = 'published') DESC NULLS LAST,
              updated_at DESC, id DESC
          ) AS position
        FROM ${table}
        WHERE parent_id IS NOT NULL
      )
      DELETE FROM ${table} AS version
      USING ranked_history AS history
      WHERE version.id = history.id
        AND (history.position > 3 OR (history.version__status = 'draft' AND history.latest IS NOT TRUE))
    `);
    const { rows } = await db.execute<{ maximum: number }>(sql`
      SELECT COALESCE(MAX(total), 0)::integer AS maximum
      FROM (SELECT COUNT(*) AS total FROM ${table} WHERE parent_id IS NOT NULL GROUP BY parent_id) history
    `);
    const maximum = rows[0]?.maximum ?? 0;
    if (maximum > 3) throw new Error(`El historial de ${name} sigue superando tres versiones.`);
    payload.logger.info(`Historial ${name}: ${result.rowCount ?? 0} versiones retiradas; máximo ${maximum}.`);
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Retired versions can be recovered from the PostgreSQL backup created before deployment.
}
