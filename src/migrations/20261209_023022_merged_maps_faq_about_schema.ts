import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres';

// Both branches already create their columns in the preceding migrations.
// This migration records the combined schema snapshot for future generation.
export async function up(_args: MigrateUpArgs): Promise<void> {}
export async function down(_args: MigrateDownArgs): Promise<void> {}
