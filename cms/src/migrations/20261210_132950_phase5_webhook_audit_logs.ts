import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_audit_logs_action" ADD VALUE 'PUBLISH_WEBHOOK_DISPATCHED';
  ALTER TYPE "public"."enum_audit_logs_action" ADD VALUE 'PUBLISH_WEBHOOK_FAILED';
  ALTER TYPE "public"."enum_audit_logs_action" ADD VALUE 'PUBLISH_WEBHOOK_DISABLED';
  ALTER TYPE "public"."enum_audit_logs_action" ADD VALUE 'PUBLISH_WEBHOOK_UNCONFIGURED';
  ALTER TABLE "audit_logs" ADD COLUMN "metadata" jsonb DEFAULT 'null'::jsonb;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "audit_logs" ALTER COLUMN "action" SET DATA TYPE text;
  DROP TYPE "public"."enum_audit_logs_action";
  CREATE TYPE "public"."enum_audit_logs_action" AS ENUM('LOGIN', 'LOGOUT', 'USER_CREATE', 'USER_UPDATE', 'USER_DEACTIVATE', 'PERMISSION_CHANGE', 'CREATE', 'UPDATE', 'PUBLISH', 'UNPUBLISH', 'ARCHIVE', 'DELETE', 'MEDIA_UPLOAD', 'SETTINGS_UPDATE');
  ALTER TABLE "audit_logs" ALTER COLUMN "action" SET DATA TYPE "public"."enum_audit_logs_action" USING "action"::"public"."enum_audit_logs_action";
  ALTER TABLE "audit_logs" DROP COLUMN "metadata";`)
}
