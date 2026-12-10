import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_portfolio_projects_services_delivered" ADD VALUE 'Social Media Management' BEFORE 'Google Ads';
  ALTER TYPE "public"."enum_portfolio_projects_services_delivered" ADD VALUE 'Meta Ads' BEFORE 'AI Jewellery Shoot';
  ALTER TYPE "public"."enum_portfolio_projects_services_delivered" ADD VALUE 'Shopify Development' BEFORE 'AI Jewellery Shoot';
  ALTER TYPE "public"."enum__portfolio_projects_v_version_services_delivered" ADD VALUE 'Social Media Management' BEFORE 'Google Ads';
  ALTER TYPE "public"."enum__portfolio_projects_v_version_services_delivered" ADD VALUE 'Meta Ads' BEFORE 'AI Jewellery Shoot';
  ALTER TYPE "public"."enum__portfolio_projects_v_version_services_delivered" ADD VALUE 'Shopify Development' BEFORE 'AI Jewellery Shoot';
  ALTER TABLE "audit_logs" ALTER COLUMN "metadata" DROP DEFAULT;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "portfolio_projects_services_delivered" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum_portfolio_projects_services_delivered";
  CREATE TYPE "public"."enum_portfolio_projects_services_delivered" AS ENUM('SEO', 'Web Development', 'Social Media', 'Google Ads', 'AI Jewellery Shoot', 'AI Reels');
  ALTER TABLE "portfolio_projects_services_delivered" ALTER COLUMN "value" SET DATA TYPE "public"."enum_portfolio_projects_services_delivered" USING "value"::"public"."enum_portfolio_projects_services_delivered";
  ALTER TABLE "_portfolio_projects_v_version_services_delivered" ALTER COLUMN "value" SET DATA TYPE text;
  DROP TYPE "public"."enum__portfolio_projects_v_version_services_delivered";
  CREATE TYPE "public"."enum__portfolio_projects_v_version_services_delivered" AS ENUM('SEO', 'Web Development', 'Social Media', 'Google Ads', 'AI Jewellery Shoot', 'AI Reels');
  ALTER TABLE "_portfolio_projects_v_version_services_delivered" ALTER COLUMN "value" SET DATA TYPE "public"."enum__portfolio_projects_v_version_services_delivered" USING "value"::"public"."enum__portfolio_projects_v_version_services_delivered";
  ALTER TABLE "audit_logs" ALTER COLUMN "metadata" SET DEFAULT 'null'::jsonb;`)
}
