
import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TYPE "public"."enum_portfolio_projects_services_delivered"
    ADD VALUE IF NOT EXISTS 'Pre-Production';

    ALTER TYPE "public"."enum_portfolio_projects_services_delivered"
    ADD VALUE IF NOT EXISTS 'Post-Production';

    ALTER TYPE "public"."enum__portfolio_projects_v_version_services_delivered"
    ADD VALUE IF NOT EXISTS 'Pre-Production';

    ALTER TYPE "public"."enum__portfolio_projects_v_version_services_delivered"
    ADD VALUE IF NOT EXISTS 'Post-Production';
  `)
}

// PostgreSQL does not support directly removing enum values.
// Intentionally leave this migration irreversible to protect existing data.
export async function down(_args: MigrateDownArgs): Promise<void> {
  // No operation.
}

