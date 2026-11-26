import { sql, type MigrateUpArgs } from '@payloadcms/db-postgres'
import { slugFromLabel } from '../hooks/automaticSlug'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  const { rows } = await db.execute<{ id: number; name: string; slug: string | null }>(
    sql`SELECT id, name, slug FROM service_categories_locales WHERE name IS NOT NULL FOR UPDATE`,
  )
  for (const { id, name, slug } of rows) {
    const normalized = slugFromLabel(name)
    if (normalized && normalized !== slug) {
      await db.execute(sql`UPDATE service_categories_locales SET slug = ${normalized} WHERE id = ${id}`)
    }
  }
}

export async function down(): Promise<void> {
  // Previous identifiers cannot be reconstructed from the current names.
}
