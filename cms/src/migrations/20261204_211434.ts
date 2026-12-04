import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_portfolio_projects_services_delivered" AS ENUM('SEO', 'Web Development', 'Social Media', 'Google Ads', 'AI Jewellery Shoot', 'AI Reels');
  CREATE TYPE "public"."enum_portfolio_projects_growth_track" AS ENUM('india', 'australia', 'jewellery');
  CREATE TYPE "public"."enum_portfolio_projects_editorial_status" AS ENUM('draft', 'in_review', 'published', 'archived');
  CREATE TYPE "public"."enum_portfolio_projects_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__portfolio_projects_v_version_services_delivered" AS ENUM('SEO', 'Web Development', 'Social Media', 'Google Ads', 'AI Jewellery Shoot', 'AI Reels');
  CREATE TYPE "public"."enum__portfolio_projects_v_version_growth_track" AS ENUM('india', 'australia', 'jewellery');
  CREATE TYPE "public"."enum__portfolio_projects_v_version_editorial_status" AS ENUM('draft', 'in_review', 'published', 'archived');
  CREATE TYPE "public"."enum__portfolio_projects_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "portfolio_projects_services_delivered" (
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"value" "enum_portfolio_projects_services_delivered",
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );
  
  CREATE TABLE "portfolio_projects_gallery_images" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" uuid,
  	"caption" varchar
  );
  
  CREATE TABLE "portfolio_projects_seo_seo_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"keyword" varchar
  );
  
  CREATE TABLE "portfolio_projects" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"title" varchar,
  	"client_name" varchar,
  	"client_domain" varchar,
  	"client_website_url" varchar,
  	"growth_track" "enum_portfolio_projects_growth_track",
  	"track_label" varchar,
  	"country_market" varchar,
  	"category" varchar,
  	"short_description" varchar,
  	"detailed_description" jsonb,
  	"cta_label" varchar,
  	"cta_url" varchar,
  	"project_logo_id" uuid,
  	"featured_image_id" uuid,
  	"seo_seo_title" varchar,
  	"seo_meta_description" varchar,
  	"seo_canonical_url" varchar,
  	"seo_og_title" varchar,
  	"seo_og_image_id" uuid,
  	"seo_og_description" varchar,
  	"seo_twitter_title" varchar,
  	"seo_twitter_description" varchar,
  	"seo_robots_no_index" boolean DEFAULT false,
  	"seo_robots_no_follow" boolean DEFAULT false,
  	"slug" varchar,
  	"legacy_id" varchar,
  	"featured" boolean DEFAULT true,
  	"display_order" numeric DEFAULT 0,
  	"editorial_status" "enum_portfolio_projects_editorial_status" DEFAULT 'draft',
  	"published_at" timestamp(3) with time zone,
  	"published_by_id" uuid,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_portfolio_projects_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_portfolio_projects_v_version_services_delivered" (
  	"order" integer NOT NULL,
  	"parent_id" uuid NOT NULL,
  	"value" "enum__portfolio_projects_v_version_services_delivered",
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL
  );
  
  CREATE TABLE "_portfolio_projects_v_version_gallery_images" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"image_id" uuid,
  	"caption" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_portfolio_projects_v_version_seo_seo_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"keyword" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_portfolio_projects_v" (
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"parent_id" uuid,
  	"version_title" varchar,
  	"version_client_name" varchar,
  	"version_client_domain" varchar,
  	"version_client_website_url" varchar,
  	"version_growth_track" "enum__portfolio_projects_v_version_growth_track",
  	"version_track_label" varchar,
  	"version_country_market" varchar,
  	"version_category" varchar,
  	"version_short_description" varchar,
  	"version_detailed_description" jsonb,
  	"version_cta_label" varchar,
  	"version_cta_url" varchar,
  	"version_project_logo_id" uuid,
  	"version_featured_image_id" uuid,
  	"version_seo_seo_title" varchar,
  	"version_seo_meta_description" varchar,
  	"version_seo_canonical_url" varchar,
  	"version_seo_og_title" varchar,
  	"version_seo_og_image_id" uuid,
  	"version_seo_og_description" varchar,
  	"version_seo_twitter_title" varchar,
  	"version_seo_twitter_description" varchar,
  	"version_seo_robots_no_index" boolean DEFAULT false,
  	"version_seo_robots_no_follow" boolean DEFAULT false,
  	"version_slug" varchar,
  	"version_legacy_id" varchar,
  	"version_featured" boolean DEFAULT true,
  	"version_display_order" numeric DEFAULT 0,
  	"version_editorial_status" "enum__portfolio_projects_v_version_editorial_status" DEFAULT 'draft',
  	"version_published_at" timestamp(3) with time zone,
  	"version_published_by_id" uuid,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__portfolio_projects_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "users" ADD COLUMN "permissions_portfolio_projects_view" boolean DEFAULT false;
  ALTER TABLE "users" ADD COLUMN "permissions_portfolio_projects_create" boolean DEFAULT false;
  ALTER TABLE "users" ADD COLUMN "permissions_portfolio_projects_edit" boolean DEFAULT false;
  ALTER TABLE "users" ADD COLUMN "permissions_portfolio_projects_delete" boolean DEFAULT false;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "portfolio_projects_id" uuid;
  ALTER TABLE "portfolio_projects_services_delivered" ADD CONSTRAINT "portfolio_projects_services_delivered_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."portfolio_projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portfolio_projects_gallery_images" ADD CONSTRAINT "portfolio_projects_gallery_images_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "portfolio_projects_gallery_images" ADD CONSTRAINT "portfolio_projects_gallery_images_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."portfolio_projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portfolio_projects_seo_seo_keywords" ADD CONSTRAINT "portfolio_projects_seo_seo_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."portfolio_projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "portfolio_projects" ADD CONSTRAINT "portfolio_projects_project_logo_id_media_id_fk" FOREIGN KEY ("project_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "portfolio_projects" ADD CONSTRAINT "portfolio_projects_featured_image_id_media_id_fk" FOREIGN KEY ("featured_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "portfolio_projects" ADD CONSTRAINT "portfolio_projects_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "portfolio_projects" ADD CONSTRAINT "portfolio_projects_published_by_id_users_id_fk" FOREIGN KEY ("published_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_portfolio_projects_v_version_services_delivered" ADD CONSTRAINT "_portfolio_projects_v_version_services_delivered_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_portfolio_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_portfolio_projects_v_version_gallery_images" ADD CONSTRAINT "_portfolio_projects_v_version_gallery_images_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_portfolio_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_portfolio_projects_v_version_gallery_images" ADD CONSTRAINT "_portfolio_projects_v_version_gallery_images_image__b11a8eb0_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_portfolio_projects_v_version_seo_seo_keywords" ADD CONSTRAINT "_portfolio_projects_v_version_seo_seo_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_portfolio_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_portfolio_projects_v" ADD CONSTRAINT "_portfolio_projects_v_parent_id_portfolio_projects_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."portfolio_projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_portfolio_projects_v" ADD CONSTRAINT "_portfolio_projects_v_version_project_logo_id_media_id_fk" FOREIGN KEY ("version_project_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_portfolio_projects_v" ADD CONSTRAINT "_portfolio_projects_v_version_featured_image_id_media_id_fk" FOREIGN KEY ("version_featured_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_portfolio_projects_v" ADD CONSTRAINT "_portfolio_projects_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_portfolio_projects_v" ADD CONSTRAINT "_portfolio_projects_v_version_published_by_id_users_id_fk" FOREIGN KEY ("version_published_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "portfolio_projects_services_delivered_order_idx" ON "portfolio_projects_services_delivered" USING btree ("order");
  CREATE INDEX "portfolio_projects_services_delivered_parent_idx" ON "portfolio_projects_services_delivered" USING btree ("parent_id");
  CREATE INDEX "portfolio_projects_gallery_images_order_idx" ON "portfolio_projects_gallery_images" USING btree ("_order");
  CREATE INDEX "portfolio_projects_gallery_images_parent_id_idx" ON "portfolio_projects_gallery_images" USING btree ("_parent_id");
  CREATE INDEX "portfolio_projects_gallery_images_image_idx" ON "portfolio_projects_gallery_images" USING btree ("image_id");
  CREATE INDEX "portfolio_projects_seo_seo_keywords_order_idx" ON "portfolio_projects_seo_seo_keywords" USING btree ("_order");
  CREATE INDEX "portfolio_projects_seo_seo_keywords_parent_id_idx" ON "portfolio_projects_seo_seo_keywords" USING btree ("_parent_id");
  CREATE INDEX "portfolio_projects_growth_track_idx" ON "portfolio_projects" USING btree ("growth_track");
  CREATE INDEX "portfolio_projects_project_logo_idx" ON "portfolio_projects" USING btree ("project_logo_id");
  CREATE INDEX "portfolio_projects_featured_image_idx" ON "portfolio_projects" USING btree ("featured_image_id");
  CREATE INDEX "portfolio_projects_seo_seo_og_image_idx" ON "portfolio_projects" USING btree ("seo_og_image_id");
  CREATE UNIQUE INDEX "portfolio_projects_slug_idx" ON "portfolio_projects" USING btree ("slug");
  CREATE UNIQUE INDEX "portfolio_projects_legacy_id_idx" ON "portfolio_projects" USING btree ("legacy_id");
  CREATE INDEX "portfolio_projects_featured_idx" ON "portfolio_projects" USING btree ("featured");
  CREATE INDEX "portfolio_projects_display_order_idx" ON "portfolio_projects" USING btree ("display_order");
  CREATE INDEX "portfolio_projects_editorial_status_idx" ON "portfolio_projects" USING btree ("editorial_status");
  CREATE INDEX "portfolio_projects_published_by_idx" ON "portfolio_projects" USING btree ("published_by_id");
  CREATE INDEX "portfolio_projects_updated_at_idx" ON "portfolio_projects" USING btree ("updated_at");
  CREATE INDEX "portfolio_projects_created_at_idx" ON "portfolio_projects" USING btree ("created_at");
  CREATE INDEX "portfolio_projects__status_idx" ON "portfolio_projects" USING btree ("_status");
  CREATE INDEX "_portfolio_projects_v_version_services_delivered_order_idx" ON "_portfolio_projects_v_version_services_delivered" USING btree ("order");
  CREATE INDEX "_portfolio_projects_v_version_services_delivered_parent_idx" ON "_portfolio_projects_v_version_services_delivered" USING btree ("parent_id");
  CREATE INDEX "_portfolio_projects_v_version_gallery_images_order_idx" ON "_portfolio_projects_v_version_gallery_images" USING btree ("_order");
  CREATE INDEX "_portfolio_projects_v_version_gallery_images_parent_id_idx" ON "_portfolio_projects_v_version_gallery_images" USING btree ("_parent_id");
  CREATE INDEX "_portfolio_projects_v_version_gallery_images_image_idx" ON "_portfolio_projects_v_version_gallery_images" USING btree ("image_id");
  CREATE INDEX "_portfolio_projects_v_version_seo_seo_keywords_order_idx" ON "_portfolio_projects_v_version_seo_seo_keywords" USING btree ("_order");
  CREATE INDEX "_portfolio_projects_v_version_seo_seo_keywords_parent_id_idx" ON "_portfolio_projects_v_version_seo_seo_keywords" USING btree ("_parent_id");
  CREATE INDEX "_portfolio_projects_v_parent_idx" ON "_portfolio_projects_v" USING btree ("parent_id");
  CREATE INDEX "_portfolio_projects_v_version_version_growth_track_idx" ON "_portfolio_projects_v" USING btree ("version_growth_track");
  CREATE INDEX "_portfolio_projects_v_version_version_project_logo_idx" ON "_portfolio_projects_v" USING btree ("version_project_logo_id");
  CREATE INDEX "_portfolio_projects_v_version_version_featured_image_idx" ON "_portfolio_projects_v" USING btree ("version_featured_image_id");
  CREATE INDEX "_portfolio_projects_v_version_seo_version_seo_og_image_idx" ON "_portfolio_projects_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX "_portfolio_projects_v_version_version_slug_idx" ON "_portfolio_projects_v" USING btree ("version_slug");
  CREATE INDEX "_portfolio_projects_v_version_version_legacy_id_idx" ON "_portfolio_projects_v" USING btree ("version_legacy_id");
  CREATE INDEX "_portfolio_projects_v_version_version_featured_idx" ON "_portfolio_projects_v" USING btree ("version_featured");
  CREATE INDEX "_portfolio_projects_v_version_version_display_order_idx" ON "_portfolio_projects_v" USING btree ("version_display_order");
  CREATE INDEX "_portfolio_projects_v_version_version_editorial_status_idx" ON "_portfolio_projects_v" USING btree ("version_editorial_status");
  CREATE INDEX "_portfolio_projects_v_version_version_published_by_idx" ON "_portfolio_projects_v" USING btree ("version_published_by_id");
  CREATE INDEX "_portfolio_projects_v_version_version_updated_at_idx" ON "_portfolio_projects_v" USING btree ("version_updated_at");
  CREATE INDEX "_portfolio_projects_v_version_version_created_at_idx" ON "_portfolio_projects_v" USING btree ("version_created_at");
  CREATE INDEX "_portfolio_projects_v_version_version__status_idx" ON "_portfolio_projects_v" USING btree ("version__status");
  CREATE INDEX "_portfolio_projects_v_created_at_idx" ON "_portfolio_projects_v" USING btree ("created_at");
  CREATE INDEX "_portfolio_projects_v_updated_at_idx" ON "_portfolio_projects_v" USING btree ("updated_at");
  CREATE INDEX "_portfolio_projects_v_latest_idx" ON "_portfolio_projects_v" USING btree ("latest");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_portfolio_projects_fk" FOREIGN KEY ("portfolio_projects_id") REFERENCES "public"."portfolio_projects"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_portfolio_projects_id_idx" ON "payload_locked_documents_rels" USING btree ("portfolio_projects_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "portfolio_projects_services_delivered" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "portfolio_projects_gallery_images" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "portfolio_projects_seo_seo_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "portfolio_projects" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_portfolio_projects_v_version_services_delivered" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_portfolio_projects_v_version_gallery_images" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_portfolio_projects_v_version_seo_seo_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_portfolio_projects_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "portfolio_projects_services_delivered" CASCADE;
  DROP TABLE "portfolio_projects_gallery_images" CASCADE;
  DROP TABLE "portfolio_projects_seo_seo_keywords" CASCADE;
  DROP TABLE "portfolio_projects" CASCADE;
  DROP TABLE "_portfolio_projects_v_version_services_delivered" CASCADE;
  DROP TABLE "_portfolio_projects_v_version_gallery_images" CASCADE;
  DROP TABLE "_portfolio_projects_v_version_seo_seo_keywords" CASCADE;
  DROP TABLE "_portfolio_projects_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_portfolio_projects_fk";
  
  DROP INDEX "payload_locked_documents_rels_portfolio_projects_id_idx";
  ALTER TABLE "users" DROP COLUMN "permissions_portfolio_projects_view";
  ALTER TABLE "users" DROP COLUMN "permissions_portfolio_projects_create";
  ALTER TABLE "users" DROP COLUMN "permissions_portfolio_projects_edit";
  ALTER TABLE "users" DROP COLUMN "permissions_portfolio_projects_delete";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "portfolio_projects_id";
  DROP TYPE "public"."enum_portfolio_projects_services_delivered";
  DROP TYPE "public"."enum_portfolio_projects_growth_track";
  DROP TYPE "public"."enum_portfolio_projects_editorial_status";
  DROP TYPE "public"."enum_portfolio_projects_status";
  DROP TYPE "public"."enum__portfolio_projects_v_version_services_delivered";
  DROP TYPE "public"."enum__portfolio_projects_v_version_growth_track";
  DROP TYPE "public"."enum__portfolio_projects_v_version_editorial_status";
  DROP TYPE "public"."enum__portfolio_projects_v_version_status";`)
}
