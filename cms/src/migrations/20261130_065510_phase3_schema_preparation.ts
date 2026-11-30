import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_services_visual_identity_diagram_type" AS ENUM('funnel', 'matrix', 'system', 'architecture', 'workflow', 'timeline');
  CREATE TYPE "public"."enum__services_v_version_visual_identity_diagram_type" AS ENUM('funnel', 'matrix', 'system', 'architecture', 'workflow', 'timeline');
  CREATE TABLE "services_hero_capabilities" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"capability" varchar
  );
  
  CREATE TABLE "services_challenges" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"symptom" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "services_features_tags" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"tag" varchar
  );
  
  CREATE TABLE "services_deliverables_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"item" varchar
  );
  
  CREATE TABLE "services_deliverables" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"category" varchar,
  	"format" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "services_seo_seo_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"keyword" varchar
  );
  
  CREATE TABLE "_services_v_version_hero_capabilities" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"capability" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_services_v_version_challenges" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"title" varchar,
  	"symptom" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_services_v_version_features_tags" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"tag" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_services_v_version_deliverables_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"item" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_services_v_version_deliverables" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"title" varchar,
  	"category" varchar,
  	"format" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_services_v_version_seo_seo_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"keyword" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "blog_posts_table_of_contents" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"anchor_id" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "blog_posts_seo_seo_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"keyword" varchar
  );
  
  CREATE TABLE "_blog_posts_v_version_table_of_contents" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"anchor_id" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_blog_posts_v_version_seo_seo_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"keyword" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "blog_categories_seo_seo_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"keyword" varchar NOT NULL
  );
  
  CREATE TABLE "pages_seo_seo_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"keyword" varchar
  );
  
  CREATE TABLE "_pages_v_version_seo_seo_keywords" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"keyword" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "services_benefits" ADD COLUMN "practical_value" varchar;
  ALTER TABLE "services_process_steps" ADD COLUMN "tagline" varchar;
  ALTER TABLE "services_process_steps" ADD COLUMN "outcome" varchar;
  ALTER TABLE "services" ADD COLUMN "short_title" varchar;
  ALTER TABLE "services" ADD COLUMN "legacy_id" varchar;
  ALTER TABLE "services" ADD COLUMN "category" varchar;
  ALTER TABLE "services" ADD COLUMN "category_number" varchar;
  ALTER TABLE "services" ADD COLUMN "service_number" varchar;
  ALTER TABLE "services" ADD COLUMN "hero_supporting_copy" varchar;
  ALTER TABLE "services" ADD COLUMN "visual_identity_accent_color" varchar DEFAULT '#0CC0FD';
  ALTER TABLE "services" ADD COLUMN "visual_identity_ambient_glow" varchar DEFAULT 'rgba(12, 192, 253, 0.15)';
  ALTER TABLE "services" ADD COLUMN "visual_identity_diagram_type" "enum_services_visual_identity_diagram_type" DEFAULT 'funnel';
  ALTER TABLE "services" ADD COLUMN "challenges_section_eyebrow" varchar;
  ALTER TABLE "services" ADD COLUMN "challenges_section_heading" varchar;
  ALTER TABLE "services" ADD COLUMN "challenges_section_description" varchar;
  ALTER TABLE "services" ADD COLUMN "capabilities_section_eyebrow" varchar;
  ALTER TABLE "services" ADD COLUMN "capabilities_section_heading" varchar;
  ALTER TABLE "services" ADD COLUMN "capabilities_section_description" varchar;
  ALTER TABLE "services" ADD COLUMN "deliverables_section_eyebrow" varchar;
  ALTER TABLE "services" ADD COLUMN "deliverables_section_heading" varchar;
  ALTER TABLE "services" ADD COLUMN "deliverables_section_description" varchar;
  ALTER TABLE "services" ADD COLUMN "approach_section_eyebrow" varchar;
  ALTER TABLE "services" ADD COLUMN "approach_section_heading" varchar;
  ALTER TABLE "services" ADD COLUMN "approach_section_description" varchar;
  ALTER TABLE "services" ADD COLUMN "why_section_eyebrow" varchar;
  ALTER TABLE "services" ADD COLUMN "why_section_heading" varchar;
  ALTER TABLE "services" ADD COLUMN "why_section_description" varchar;
  ALTER TABLE "services" ADD COLUMN "faqs_section_eyebrow" varchar;
  ALTER TABLE "services" ADD COLUMN "faqs_section_heading" varchar;
  ALTER TABLE "_services_v_version_benefits" ADD COLUMN "practical_value" varchar;
  ALTER TABLE "_services_v_version_process_steps" ADD COLUMN "tagline" varchar;
  ALTER TABLE "_services_v_version_process_steps" ADD COLUMN "outcome" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_short_title" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_legacy_id" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_category" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_category_number" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_service_number" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_hero_supporting_copy" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_visual_identity_accent_color" varchar DEFAULT '#0CC0FD';
  ALTER TABLE "_services_v" ADD COLUMN "version_visual_identity_ambient_glow" varchar DEFAULT 'rgba(12, 192, 253, 0.15)';
  ALTER TABLE "_services_v" ADD COLUMN "version_visual_identity_diagram_type" "enum__services_v_version_visual_identity_diagram_type" DEFAULT 'funnel';
  ALTER TABLE "_services_v" ADD COLUMN "version_challenges_section_eyebrow" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_challenges_section_heading" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_challenges_section_description" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_capabilities_section_eyebrow" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_capabilities_section_heading" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_capabilities_section_description" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_deliverables_section_eyebrow" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_deliverables_section_heading" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_deliverables_section_description" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_approach_section_eyebrow" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_approach_section_heading" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_approach_section_description" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_why_section_eyebrow" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_why_section_heading" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_why_section_description" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_faqs_section_eyebrow" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_faqs_section_heading" varchar;
  ALTER TABLE "blog_posts" ADD COLUMN "legacy_id" varchar;
  ALTER TABLE "blog_posts" ADD COLUMN "author_display_name" varchar;
  ALTER TABLE "blog_posts" ADD COLUMN "author_role" varchar;
  ALTER TABLE "_blog_posts_v" ADD COLUMN "version_legacy_id" varchar;
  ALTER TABLE "_blog_posts_v" ADD COLUMN "version_author_display_name" varchar;
  ALTER TABLE "_blog_posts_v" ADD COLUMN "version_author_role" varchar;
  ALTER TABLE "blog_categories" ADD COLUMN "legacy_id" varchar;
  ALTER TABLE "media" ADD COLUMN "source_path" varchar;
  ALTER TABLE "media" ADD COLUMN "sha256" varchar;
  ALTER TABLE "website_settings_social_links" ADD COLUMN "is_verified" boolean DEFAULT true;
  ALTER TABLE "website_settings" ADD COLUMN "short_name" varchar;
  ALTER TABLE "website_settings" ADD COLUMN "tagline" varchar;
  ALTER TABLE "website_settings" ADD COLUMN "site_url" varchar;
  ALTER TABLE "website_settings" ADD COLUMN "site_description" varchar;
  ALTER TABLE "website_settings" ADD COLUMN "raw_phone_number" varchar;
  ALTER TABLE "website_settings" ADD COLUMN "consultation_url" varchar;
  ALTER TABLE "website_settings" ADD COLUMN "availability_is_accepting_clients" boolean DEFAULT true;
  ALTER TABLE "website_settings" ADD COLUMN "availability_intake_notice" varchar;
  ALTER TABLE "website_settings" ADD COLUMN "availability_status_text" varchar;
  ALTER TABLE "website_settings" ADD COLUMN "studio_city" varchar;
  ALTER TABLE "website_settings" ADD COLUMN "studio_timezone" varchar;
  ALTER TABLE "website_settings" ADD COLUMN "studio_timezone_label" varchar;
  ALTER TABLE "website_settings" ADD COLUMN "studio_location" varchar;
  ALTER TABLE "services_hero_capabilities" ADD CONSTRAINT "services_hero_capabilities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_challenges" ADD CONSTRAINT "services_challenges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_features_tags" ADD CONSTRAINT "services_features_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services_features"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_deliverables_items" ADD CONSTRAINT "services_deliverables_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services_deliverables"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_deliverables" ADD CONSTRAINT "services_deliverables_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_seo_seo_keywords" ADD CONSTRAINT "services_seo_seo_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_hero_capabilities" ADD CONSTRAINT "_services_v_version_hero_capabilities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_challenges" ADD CONSTRAINT "_services_v_version_challenges_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_features_tags" ADD CONSTRAINT "_services_v_version_features_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v_version_features"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_deliverables_items" ADD CONSTRAINT "_services_v_version_deliverables_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v_version_deliverables"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_deliverables" ADD CONSTRAINT "_services_v_version_deliverables_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_seo_seo_keywords" ADD CONSTRAINT "_services_v_version_seo_seo_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "blog_posts_table_of_contents" ADD CONSTRAINT "blog_posts_table_of_contents_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."blog_posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "blog_posts_seo_seo_keywords" ADD CONSTRAINT "blog_posts_seo_seo_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."blog_posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_blog_posts_v_version_table_of_contents" ADD CONSTRAINT "_blog_posts_v_version_table_of_contents_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_blog_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_blog_posts_v_version_seo_seo_keywords" ADD CONSTRAINT "_blog_posts_v_version_seo_seo_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_blog_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "blog_categories_seo_seo_keywords" ADD CONSTRAINT "blog_categories_seo_seo_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."blog_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_seo_seo_keywords" ADD CONSTRAINT "pages_seo_seo_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_seo_seo_keywords" ADD CONSTRAINT "_pages_v_version_seo_seo_keywords_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "services_hero_capabilities_order_idx" ON "services_hero_capabilities" USING btree ("_order");
  CREATE INDEX "services_hero_capabilities_parent_id_idx" ON "services_hero_capabilities" USING btree ("_parent_id");
  CREATE INDEX "services_challenges_order_idx" ON "services_challenges" USING btree ("_order");
  CREATE INDEX "services_challenges_parent_id_idx" ON "services_challenges" USING btree ("_parent_id");
  CREATE INDEX "services_features_tags_order_idx" ON "services_features_tags" USING btree ("_order");
  CREATE INDEX "services_features_tags_parent_id_idx" ON "services_features_tags" USING btree ("_parent_id");
  CREATE INDEX "services_deliverables_items_order_idx" ON "services_deliverables_items" USING btree ("_order");
  CREATE INDEX "services_deliverables_items_parent_id_idx" ON "services_deliverables_items" USING btree ("_parent_id");
  CREATE INDEX "services_deliverables_order_idx" ON "services_deliverables" USING btree ("_order");
  CREATE INDEX "services_deliverables_parent_id_idx" ON "services_deliverables" USING btree ("_parent_id");
  CREATE INDEX "services_seo_seo_keywords_order_idx" ON "services_seo_seo_keywords" USING btree ("_order");
  CREATE INDEX "services_seo_seo_keywords_parent_id_idx" ON "services_seo_seo_keywords" USING btree ("_parent_id");
  CREATE INDEX "_services_v_version_hero_capabilities_order_idx" ON "_services_v_version_hero_capabilities" USING btree ("_order");
  CREATE INDEX "_services_v_version_hero_capabilities_parent_id_idx" ON "_services_v_version_hero_capabilities" USING btree ("_parent_id");
  CREATE INDEX "_services_v_version_challenges_order_idx" ON "_services_v_version_challenges" USING btree ("_order");
  CREATE INDEX "_services_v_version_challenges_parent_id_idx" ON "_services_v_version_challenges" USING btree ("_parent_id");
  CREATE INDEX "_services_v_version_features_tags_order_idx" ON "_services_v_version_features_tags" USING btree ("_order");
  CREATE INDEX "_services_v_version_features_tags_parent_id_idx" ON "_services_v_version_features_tags" USING btree ("_parent_id");
  CREATE INDEX "_services_v_version_deliverables_items_order_idx" ON "_services_v_version_deliverables_items" USING btree ("_order");
  CREATE INDEX "_services_v_version_deliverables_items_parent_id_idx" ON "_services_v_version_deliverables_items" USING btree ("_parent_id");
  CREATE INDEX "_services_v_version_deliverables_order_idx" ON "_services_v_version_deliverables" USING btree ("_order");
  CREATE INDEX "_services_v_version_deliverables_parent_id_idx" ON "_services_v_version_deliverables" USING btree ("_parent_id");
  CREATE INDEX "_services_v_version_seo_seo_keywords_order_idx" ON "_services_v_version_seo_seo_keywords" USING btree ("_order");
  CREATE INDEX "_services_v_version_seo_seo_keywords_parent_id_idx" ON "_services_v_version_seo_seo_keywords" USING btree ("_parent_id");
  CREATE INDEX "blog_posts_table_of_contents_order_idx" ON "blog_posts_table_of_contents" USING btree ("_order");
  CREATE INDEX "blog_posts_table_of_contents_parent_id_idx" ON "blog_posts_table_of_contents" USING btree ("_parent_id");
  CREATE INDEX "blog_posts_seo_seo_keywords_order_idx" ON "blog_posts_seo_seo_keywords" USING btree ("_order");
  CREATE INDEX "blog_posts_seo_seo_keywords_parent_id_idx" ON "blog_posts_seo_seo_keywords" USING btree ("_parent_id");
  CREATE INDEX "_blog_posts_v_version_table_of_contents_order_idx" ON "_blog_posts_v_version_table_of_contents" USING btree ("_order");
  CREATE INDEX "_blog_posts_v_version_table_of_contents_parent_id_idx" ON "_blog_posts_v_version_table_of_contents" USING btree ("_parent_id");
  CREATE INDEX "_blog_posts_v_version_seo_seo_keywords_order_idx" ON "_blog_posts_v_version_seo_seo_keywords" USING btree ("_order");
  CREATE INDEX "_blog_posts_v_version_seo_seo_keywords_parent_id_idx" ON "_blog_posts_v_version_seo_seo_keywords" USING btree ("_parent_id");
  CREATE INDEX "blog_categories_seo_seo_keywords_order_idx" ON "blog_categories_seo_seo_keywords" USING btree ("_order");
  CREATE INDEX "blog_categories_seo_seo_keywords_parent_id_idx" ON "blog_categories_seo_seo_keywords" USING btree ("_parent_id");
  CREATE INDEX "pages_seo_seo_keywords_order_idx" ON "pages_seo_seo_keywords" USING btree ("_order");
  CREATE INDEX "pages_seo_seo_keywords_parent_id_idx" ON "pages_seo_seo_keywords" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_seo_seo_keywords_order_idx" ON "_pages_v_version_seo_seo_keywords" USING btree ("_order");
  CREATE INDEX "_pages_v_version_seo_seo_keywords_parent_id_idx" ON "_pages_v_version_seo_seo_keywords" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "services_legacy_id_idx" ON "services" USING btree ("legacy_id");
  CREATE INDEX "_services_v_version_version_legacy_id_idx" ON "_services_v" USING btree ("version_legacy_id");
  CREATE UNIQUE INDEX "blog_posts_legacy_id_idx" ON "blog_posts" USING btree ("legacy_id");
  CREATE INDEX "_blog_posts_v_version_version_legacy_id_idx" ON "_blog_posts_v" USING btree ("version_legacy_id");
  CREATE UNIQUE INDEX "blog_categories_legacy_id_idx" ON "blog_categories" USING btree ("legacy_id");
  CREATE INDEX "media_source_path_idx" ON "media" USING btree ("source_path");
  CREATE INDEX "media_sha256_idx" ON "media" USING btree ("sha256");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "services_hero_capabilities" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "services_challenges" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "services_features_tags" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "services_deliverables_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "services_deliverables" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "services_seo_seo_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_services_v_version_hero_capabilities" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_services_v_version_challenges" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_services_v_version_features_tags" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_services_v_version_deliverables_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_services_v_version_deliverables" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_services_v_version_seo_seo_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "blog_posts_table_of_contents" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "blog_posts_seo_seo_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_blog_posts_v_version_table_of_contents" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_blog_posts_v_version_seo_seo_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "blog_categories_seo_seo_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_seo_seo_keywords" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_version_seo_seo_keywords" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "services_hero_capabilities" CASCADE;
  DROP TABLE "services_challenges" CASCADE;
  DROP TABLE "services_features_tags" CASCADE;
  DROP TABLE "services_deliverables_items" CASCADE;
  DROP TABLE "services_deliverables" CASCADE;
  DROP TABLE "services_seo_seo_keywords" CASCADE;
  DROP TABLE "_services_v_version_hero_capabilities" CASCADE;
  DROP TABLE "_services_v_version_challenges" CASCADE;
  DROP TABLE "_services_v_version_features_tags" CASCADE;
  DROP TABLE "_services_v_version_deliverables_items" CASCADE;
  DROP TABLE "_services_v_version_deliverables" CASCADE;
  DROP TABLE "_services_v_version_seo_seo_keywords" CASCADE;
  DROP TABLE "blog_posts_table_of_contents" CASCADE;
  DROP TABLE "blog_posts_seo_seo_keywords" CASCADE;
  DROP TABLE "_blog_posts_v_version_table_of_contents" CASCADE;
  DROP TABLE "_blog_posts_v_version_seo_seo_keywords" CASCADE;
  DROP TABLE "blog_categories_seo_seo_keywords" CASCADE;
  DROP TABLE "pages_seo_seo_keywords" CASCADE;
  DROP TABLE "_pages_v_version_seo_seo_keywords" CASCADE;
  DROP INDEX "services_legacy_id_idx";
  DROP INDEX "_services_v_version_version_legacy_id_idx";
  DROP INDEX "blog_posts_legacy_id_idx";
  DROP INDEX "_blog_posts_v_version_version_legacy_id_idx";
  DROP INDEX "blog_categories_legacy_id_idx";
  DROP INDEX "media_source_path_idx";
  DROP INDEX "media_sha256_idx";
  ALTER TABLE "services_process_steps" DROP COLUMN "tagline";
  ALTER TABLE "services_process_steps" DROP COLUMN "outcome";
  ALTER TABLE "services_benefits" DROP COLUMN "practical_value";
  ALTER TABLE "services" DROP COLUMN "short_title";
  ALTER TABLE "services" DROP COLUMN "legacy_id";
  ALTER TABLE "services" DROP COLUMN "category";
  ALTER TABLE "services" DROP COLUMN "category_number";
  ALTER TABLE "services" DROP COLUMN "service_number";
  ALTER TABLE "services" DROP COLUMN "hero_supporting_copy";
  ALTER TABLE "services" DROP COLUMN "visual_identity_accent_color";
  ALTER TABLE "services" DROP COLUMN "visual_identity_ambient_glow";
  ALTER TABLE "services" DROP COLUMN "visual_identity_diagram_type";
  ALTER TABLE "services" DROP COLUMN "challenges_section_eyebrow";
  ALTER TABLE "services" DROP COLUMN "challenges_section_heading";
  ALTER TABLE "services" DROP COLUMN "challenges_section_description";
  ALTER TABLE "services" DROP COLUMN "capabilities_section_eyebrow";
  ALTER TABLE "services" DROP COLUMN "capabilities_section_heading";
  ALTER TABLE "services" DROP COLUMN "capabilities_section_description";
  ALTER TABLE "services" DROP COLUMN "deliverables_section_eyebrow";
  ALTER TABLE "services" DROP COLUMN "deliverables_section_heading";
  ALTER TABLE "services" DROP COLUMN "deliverables_section_description";
  ALTER TABLE "services" DROP COLUMN "approach_section_eyebrow";
  ALTER TABLE "services" DROP COLUMN "approach_section_heading";
  ALTER TABLE "services" DROP COLUMN "approach_section_description";
  ALTER TABLE "services" DROP COLUMN "why_section_eyebrow";
  ALTER TABLE "services" DROP COLUMN "why_section_heading";
  ALTER TABLE "services" DROP COLUMN "why_section_description";
  ALTER TABLE "services" DROP COLUMN "faqs_section_eyebrow";
  ALTER TABLE "services" DROP COLUMN "faqs_section_heading";
  ALTER TABLE "_services_v_version_process_steps" DROP COLUMN "tagline";
  ALTER TABLE "_services_v_version_process_steps" DROP COLUMN "outcome";
  ALTER TABLE "_services_v_version_benefits" DROP COLUMN "practical_value";
  ALTER TABLE "_services_v" DROP COLUMN "version_short_title";
  ALTER TABLE "_services_v" DROP COLUMN "version_legacy_id";
  ALTER TABLE "_services_v" DROP COLUMN "version_category";
  ALTER TABLE "_services_v" DROP COLUMN "version_category_number";
  ALTER TABLE "_services_v" DROP COLUMN "version_service_number";
  ALTER TABLE "_services_v" DROP COLUMN "version_hero_supporting_copy";
  ALTER TABLE "_services_v" DROP COLUMN "version_visual_identity_accent_color";
  ALTER TABLE "_services_v" DROP COLUMN "version_visual_identity_ambient_glow";
  ALTER TABLE "_services_v" DROP COLUMN "version_visual_identity_diagram_type";
  ALTER TABLE "_services_v" DROP COLUMN "version_challenges_section_eyebrow";
  ALTER TABLE "_services_v" DROP COLUMN "version_challenges_section_heading";
  ALTER TABLE "_services_v" DROP COLUMN "version_challenges_section_description";
  ALTER TABLE "_services_v" DROP COLUMN "version_capabilities_section_eyebrow";
  ALTER TABLE "_services_v" DROP COLUMN "version_capabilities_section_heading";
  ALTER TABLE "_services_v" DROP COLUMN "version_capabilities_section_description";
  ALTER TABLE "_services_v" DROP COLUMN "version_deliverables_section_eyebrow";
  ALTER TABLE "_services_v" DROP COLUMN "version_deliverables_section_heading";
  ALTER TABLE "_services_v" DROP COLUMN "version_deliverables_section_description";
  ALTER TABLE "_services_v" DROP COLUMN "version_approach_section_eyebrow";
  ALTER TABLE "_services_v" DROP COLUMN "version_approach_section_heading";
  ALTER TABLE "_services_v" DROP COLUMN "version_approach_section_description";
  ALTER TABLE "_services_v" DROP COLUMN "version_why_section_eyebrow";
  ALTER TABLE "_services_v" DROP COLUMN "version_why_section_heading";
  ALTER TABLE "_services_v" DROP COLUMN "version_why_section_description";
  ALTER TABLE "_services_v" DROP COLUMN "version_faqs_section_eyebrow";
  ALTER TABLE "_services_v" DROP COLUMN "version_faqs_section_heading";
  ALTER TABLE "blog_posts" DROP COLUMN "legacy_id";
  ALTER TABLE "blog_posts" DROP COLUMN "author_display_name";
  ALTER TABLE "blog_posts" DROP COLUMN "author_role";
  ALTER TABLE "_blog_posts_v" DROP COLUMN "version_legacy_id";
  ALTER TABLE "_blog_posts_v" DROP COLUMN "version_author_display_name";
  ALTER TABLE "_blog_posts_v" DROP COLUMN "version_author_role";
  ALTER TABLE "blog_categories" DROP COLUMN "legacy_id";
  ALTER TABLE "media" DROP COLUMN "source_path";
  ALTER TABLE "media" DROP COLUMN "sha256";
  ALTER TABLE "website_settings_social_links" DROP COLUMN "is_verified";
  ALTER TABLE "website_settings" DROP COLUMN "short_name";
  ALTER TABLE "website_settings" DROP COLUMN "tagline";
  ALTER TABLE "website_settings" DROP COLUMN "site_url";
  ALTER TABLE "website_settings" DROP COLUMN "site_description";
  ALTER TABLE "website_settings" DROP COLUMN "raw_phone_number";
  ALTER TABLE "website_settings" DROP COLUMN "consultation_url";
  ALTER TABLE "website_settings" DROP COLUMN "availability_is_accepting_clients";
  ALTER TABLE "website_settings" DROP COLUMN "availability_intake_notice";
  ALTER TABLE "website_settings" DROP COLUMN "availability_status_text";
  ALTER TABLE "website_settings" DROP COLUMN "studio_city";
  ALTER TABLE "website_settings" DROP COLUMN "studio_timezone";
  ALTER TABLE "website_settings" DROP COLUMN "studio_timezone_label";
  ALTER TABLE "website_settings" DROP COLUMN "studio_location";
  DROP TYPE "public"."enum_services_visual_identity_diagram_type";
  DROP TYPE "public"."enum__services_v_version_visual_identity_diagram_type";`)
}
