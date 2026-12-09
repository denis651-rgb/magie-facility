import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres';

// The preceding three home-video migrations already create these relations.
// Keep their combined snapshot so future migration generation sees the schema.
export async function up(_args: MigrateUpArgs): Promise<void> {}
export async function down(_args: MigrateDownArgs): Promise<void> {}
