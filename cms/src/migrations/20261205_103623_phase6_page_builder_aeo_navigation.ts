import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_blog_posts_aeo_content_type" AS ENUM('editorial', 'guide', 'comparison', 'case-study');
  CREATE TYPE "public"."enum__blog_posts_v_version_aeo_content_type" AS ENUM('editorial', 'guide', 'comparison', 'case-study');
  CREATE TYPE "public"."enum_pages_blocks_rich_content_max_width" AS ENUM('narrow', 'wide');
  CREATE TYPE "public"."enum_pages_blocks_image_text_section_alignment" AS ENUM('image-right', 'image-left');
  CREATE TYPE "public"."enum_pages_blocks_image_gallery_columns" AS ENUM('2', '3', '4');
  CREATE TYPE "public"."enum_pages_blocks_services_showcase_layout_variant" AS ENUM('cards-grid', 'pillars-directory');
  CREATE TYPE "public"."enum_pages_blocks_video_section_source_type" AS ENUM('external', 'poster-link');
  CREATE TYPE "public"."enum_pages_aeo_content_type" AS ENUM('standard', 'guide', 'comparison', 'case-study', 'faq-hub');
  CREATE TYPE "public"."enum__pages_v_blocks_rich_content_max_width" AS ENUM('narrow', 'wide');
  CREATE TYPE "public"."enum__pages_v_blocks_image_text_section_alignment" AS ENUM('image-right', 'image-left');
  CREATE TYPE "public"."enum__pages_v_blocks_image_gallery_columns" AS ENUM('2', '3', '4');
  CREATE TYPE "public"."enum__pages_v_blocks_services_showcase_layout_variant" AS ENUM('cards-grid', 'pillars-directory');
  CREATE TYPE "public"."enum__pages_v_blocks_video_section_source_type" AS ENUM('external', 'poster-link');
  CREATE TYPE "public"."enum__pages_v_version_aeo_content_type" AS ENUM('standard', 'guide', 'comparison', 'case-study', 'faq-hub');
  CREATE TYPE "public"."enum_website_settings_header_nav_items_nav_type" AS ENUM('link', 'services-megamenu', 'dropdown');
  CREATE TABLE "services_aeo_key_takeaways" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "services_aeo_references" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "_services_v_version_aeo_key_takeaways" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_services_v_version_aeo_references" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"label" varchar,
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "blog_posts_aeo_key_takeaways" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "blog_posts_aeo_references" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "_blog_posts_v_version_aeo_key_takeaways" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_blog_posts_v_version_aeo_references" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"label" varchar,
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "pages_blocks_image_text_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"section_tag" varchar,
  	"alignment" "enum_pages_blocks_image_text_section_alignment" DEFAULT 'image-right',
  	"heading" varchar,
  	"highlighted_phrase" varchar,
  	"copy" jsonb,
  	"desktop_media_id" uuid,
  	"mobile_media_id" uuid,
  	"cta_label" varchar,
  	"cta_href" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_image_gallery_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"caption" varchar,
  	"desktop_media_id" uuid,
  	"mobile_media_id" uuid,
  	"href" varchar
  );
  
  CREATE TABLE "pages_blocks_image_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"section_tag" varchar,
  	"columns" "enum_pages_blocks_image_gallery_columns" DEFAULT '3',
  	"heading" varchar,
  	"description" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_services_showcase" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"section_tag" varchar,
  	"layout_variant" "enum_pages_blocks_services_showcase_layout_variant" DEFAULT 'cards-grid',
  	"heading" varchar,
  	"highlighted_phrase" varchar,
  	"description" varchar,
  	"use_all_published_services" boolean DEFAULT true,
  	"cta_label" varchar,
  	"cta_href" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_statistics_section_metrics" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"context" varchar,
  	"source_note" varchar
  );
  
  CREATE TABLE "pages_blocks_statistics_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"section_tag" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_testimonials_section_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"quote" varchar,
  	"author_name" varchar,
  	"author_role" varchar,
  	"company" varchar,
  	"verified_permission" boolean DEFAULT false
  );
  
  CREATE TABLE "pages_blocks_testimonials_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"section_tag" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_pricing_section_tiers_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar
  );
  
  CREATE TABLE "pages_blocks_pricing_section_tiers" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"badge" varchar,
  	"highlighted" boolean DEFAULT false,
  	"price_label" varchar,
  	"billing_period" varchar,
  	"description" varchar,
  	"cta_label" varchar,
  	"cta_href" varchar
  );
  
  CREATE TABLE "pages_blocks_pricing_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"section_tag" varchar,
  	"heading" varchar,
  	"highlighted_phrase" varchar,
  	"description" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_logo_showcase_logos" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"category_tag" varchar,
  	"href" varchar,
  	"logo_id" uuid
  );
  
  CREATE TABLE "pages_blocks_logo_showcase" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"section_tag" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_video_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"section_tag" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"source_type" "enum_pages_blocks_video_section_source_type" DEFAULT 'external',
  	"duration_label" varchar,
  	"external_video_url" varchar,
  	"poster_desktop_id" uuid,
  	"poster_mobile_id" uuid,
  	"transcript_summary" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_aeo_key_takeaways" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "pages_aeo_references" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "pages_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"services_id" uuid
  );
  
  CREATE TABLE "_pages_v_blocks_image_text_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"eyebrow" varchar,
  	"section_tag" varchar,
  	"alignment" "enum__pages_v_blocks_image_text_section_alignment" DEFAULT 'image-right',
  	"heading" varchar,
  	"highlighted_phrase" varchar,
  	"copy" jsonb,
  	"desktop_media_id" uuid,
  	"mobile_media_id" uuid,
  	"cta_label" varchar,
  	"cta_href" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_image_gallery_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"title" varchar,
  	"caption" varchar,
  	"desktop_media_id" uuid,
  	"mobile_media_id" uuid,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_image_gallery" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"eyebrow" varchar,
  	"section_tag" varchar,
  	"columns" "enum__pages_v_blocks_image_gallery_columns" DEFAULT '3',
  	"heading" varchar,
  	"description" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_services_showcase" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"eyebrow" varchar,
  	"section_tag" varchar,
  	"layout_variant" "enum__pages_v_blocks_services_showcase_layout_variant" DEFAULT 'cards-grid',
  	"heading" varchar,
  	"highlighted_phrase" varchar,
  	"description" varchar,
  	"use_all_published_services" boolean DEFAULT true,
  	"cta_label" varchar,
  	"cta_href" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_statistics_section_metrics" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"context" varchar,
  	"source_note" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_statistics_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"eyebrow" varchar,
  	"section_tag" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_testimonials_section_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"quote" varchar,
  	"author_name" varchar,
  	"author_role" varchar,
  	"company" varchar,
  	"verified_permission" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_testimonials_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"eyebrow" varchar,
  	"section_tag" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_pricing_section_tiers_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_pricing_section_tiers" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"name" varchar,
  	"badge" varchar,
  	"highlighted" boolean DEFAULT false,
  	"price_label" varchar,
  	"billing_period" varchar,
  	"description" varchar,
  	"cta_label" varchar,
  	"cta_href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_pricing_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"eyebrow" varchar,
  	"section_tag" varchar,
  	"heading" varchar,
  	"highlighted_phrase" varchar,
  	"description" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_logo_showcase_logos" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"name" varchar,
  	"category_tag" varchar,
  	"href" varchar,
  	"logo_id" uuid,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_logo_showcase" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"eyebrow" varchar,
  	"section_tag" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_video_section" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"_path" text NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"eyebrow" varchar,
  	"section_tag" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"source_type" "enum__pages_v_blocks_video_section_source_type" DEFAULT 'external',
  	"duration_label" varchar,
  	"external_video_url" varchar,
  	"poster_desktop_id" uuid,
  	"poster_mobile_id" uuid,
  	"transcript_summary" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_version_aeo_key_takeaways" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_version_aeo_references" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"label" varchar,
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" uuid NOT NULL,
  	"path" varchar NOT NULL,
  	"services_id" uuid
  );
  
  CREATE TABLE "website_settings_header_nav_items_dropdown_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"href" varchar,
  	"badge" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "website_settings_header_nav_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL,
  	"nav_type" "enum_website_settings_header_nav_items_nav_type" DEFAULT 'link',
  	"external" boolean DEFAULT false
  );
  
  CREATE TABLE "website_settings_footer_columns_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL,
  	"external" boolean DEFAULT false
  );
  
  CREATE TABLE "website_settings_footer_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL
  );
  
  ALTER TABLE "services" ADD COLUMN "aeo_direct_answer" varchar;
  ALTER TABLE "services" ADD COLUMN "aeo_reviewed_by" varchar;
  ALTER TABLE "services" ADD COLUMN "aeo_last_verified_at" timestamp(3) with time zone;
  ALTER TABLE "_services_v" ADD COLUMN "version_aeo_direct_answer" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_aeo_reviewed_by" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_aeo_last_verified_at" timestamp(3) with time zone;
  ALTER TABLE "blog_posts" ADD COLUMN "aeo_content_type" "enum_blog_posts_aeo_content_type" DEFAULT 'editorial';
  ALTER TABLE "blog_posts" ADD COLUMN "aeo_direct_answer" varchar;
  ALTER TABLE "blog_posts" ADD COLUMN "aeo_reviewed_by" varchar;
  ALTER TABLE "blog_posts" ADD COLUMN "aeo_last_verified_at" timestamp(3) with time zone;
  ALTER TABLE "_blog_posts_v" ADD COLUMN "version_aeo_content_type" "enum__blog_posts_v_version_aeo_content_type" DEFAULT 'editorial';
  ALTER TABLE "_blog_posts_v" ADD COLUMN "version_aeo_direct_answer" varchar;
  ALTER TABLE "_blog_posts_v" ADD COLUMN "version_aeo_reviewed_by" varchar;
  ALTER TABLE "_blog_posts_v" ADD COLUMN "version_aeo_last_verified_at" timestamp(3) with time zone;
  ALTER TABLE "pages_blocks_hero_section" ADD COLUMN "mobile_media_id" uuid;
  ALTER TABLE "pages_blocks_hero_section" ADD COLUMN "direct_answer" varchar;
  ALTER TABLE "pages_blocks_rich_content" ADD COLUMN "max_width" "enum_pages_blocks_rich_content_max_width" DEFAULT 'narrow';
  ALTER TABLE "pages_blocks_rich_content" ADD COLUMN "direct_answer" varchar;
  ALTER TABLE "pages_blocks_faq_section" ADD COLUMN "eyebrow" varchar;
  ALTER TABLE "pages_blocks_faq_section" ADD COLUMN "description" varchar;
  ALTER TABLE "pages_blocks_faq_section" ADD COLUMN "emit_faq_schema" boolean DEFAULT true;
  ALTER TABLE "pages" ADD COLUMN "aeo_content_type" "enum_pages_aeo_content_type" DEFAULT 'standard';
  ALTER TABLE "pages" ADD COLUMN "aeo_direct_answer" varchar;
  ALTER TABLE "pages" ADD COLUMN "aeo_reviewed_by" varchar;
  ALTER TABLE "pages" ADD COLUMN "aeo_last_verified_at" timestamp(3) with time zone;
  ALTER TABLE "_pages_v_blocks_hero_section" ADD COLUMN "mobile_media_id" uuid;
  ALTER TABLE "_pages_v_blocks_hero_section" ADD COLUMN "direct_answer" varchar;
  ALTER TABLE "_pages_v_blocks_rich_content" ADD COLUMN "max_width" "enum__pages_v_blocks_rich_content_max_width" DEFAULT 'narrow';
  ALTER TABLE "_pages_v_blocks_rich_content" ADD COLUMN "direct_answer" varchar;
  ALTER TABLE "_pages_v_blocks_faq_section" ADD COLUMN "eyebrow" varchar;
  ALTER TABLE "_pages_v_blocks_faq_section" ADD COLUMN "description" varchar;
  ALTER TABLE "_pages_v_blocks_faq_section" ADD COLUMN "emit_faq_schema" boolean DEFAULT true;
  ALTER TABLE "_pages_v" ADD COLUMN "version_aeo_content_type" "enum__pages_v_version_aeo_content_type" DEFAULT 'standard';
  ALTER TABLE "_pages_v" ADD COLUMN "version_aeo_direct_answer" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_aeo_reviewed_by" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_aeo_last_verified_at" timestamp(3) with time zone;
  ALTER TABLE "website_settings" ADD COLUMN "header_cta_label" varchar;
  ALTER TABLE "website_settings" ADD COLUMN "header_cta_href" varchar;
  ALTER TABLE "website_settings" ADD COLUMN "default_twitter_handle" varchar;
  ALTER TABLE "website_settings" ADD COLUMN "llms_summary" varchar;
  ALTER TABLE "services_aeo_key_takeaways" ADD CONSTRAINT "services_aeo_key_takeaways_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services_aeo_references" ADD CONSTRAINT "services_aeo_references_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_aeo_key_takeaways" ADD CONSTRAINT "_services_v_version_aeo_key_takeaways_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_services_v_version_aeo_references" ADD CONSTRAINT "_services_v_version_aeo_references_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_services_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "blog_posts_aeo_key_takeaways" ADD CONSTRAINT "blog_posts_aeo_key_takeaways_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."blog_posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "blog_posts_aeo_references" ADD CONSTRAINT "blog_posts_aeo_references_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."blog_posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_blog_posts_v_version_aeo_key_takeaways" ADD CONSTRAINT "_blog_posts_v_version_aeo_key_takeaways_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_blog_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_blog_posts_v_version_aeo_references" ADD CONSTRAINT "_blog_posts_v_version_aeo_references_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_blog_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_image_text_section" ADD CONSTRAINT "pages_blocks_image_text_section_desktop_media_id_media_id_fk" FOREIGN KEY ("desktop_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_image_text_section" ADD CONSTRAINT "pages_blocks_image_text_section_mobile_media_id_media_id_fk" FOREIGN KEY ("mobile_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_image_text_section" ADD CONSTRAINT "pages_blocks_image_text_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_image_gallery_items" ADD CONSTRAINT "pages_blocks_image_gallery_items_desktop_media_id_media_id_fk" FOREIGN KEY ("desktop_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_image_gallery_items" ADD CONSTRAINT "pages_blocks_image_gallery_items_mobile_media_id_media_id_fk" FOREIGN KEY ("mobile_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_image_gallery_items" ADD CONSTRAINT "pages_blocks_image_gallery_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_image_gallery"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_image_gallery" ADD CONSTRAINT "pages_blocks_image_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_services_showcase" ADD CONSTRAINT "pages_blocks_services_showcase_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_statistics_section_metrics" ADD CONSTRAINT "pages_blocks_statistics_section_metrics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_statistics_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_statistics_section" ADD CONSTRAINT "pages_blocks_statistics_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_testimonials_section_items" ADD CONSTRAINT "pages_blocks_testimonials_section_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_testimonials_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_testimonials_section" ADD CONSTRAINT "pages_blocks_testimonials_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_pricing_section_tiers_features" ADD CONSTRAINT "pages_blocks_pricing_section_tiers_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_pricing_section_tiers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_pricing_section_tiers" ADD CONSTRAINT "pages_blocks_pricing_section_tiers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_pricing_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_pricing_section" ADD CONSTRAINT "pages_blocks_pricing_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_logo_showcase_logos" ADD CONSTRAINT "pages_blocks_logo_showcase_logos_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_logo_showcase_logos" ADD CONSTRAINT "pages_blocks_logo_showcase_logos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_logo_showcase"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_logo_showcase" ADD CONSTRAINT "pages_blocks_logo_showcase_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_video_section" ADD CONSTRAINT "pages_blocks_video_section_poster_desktop_id_media_id_fk" FOREIGN KEY ("poster_desktop_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_video_section" ADD CONSTRAINT "pages_blocks_video_section_poster_mobile_id_media_id_fk" FOREIGN KEY ("poster_mobile_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_video_section" ADD CONSTRAINT "pages_blocks_video_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_aeo_key_takeaways" ADD CONSTRAINT "pages_aeo_key_takeaways_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_aeo_references" ADD CONSTRAINT "pages_aeo_references_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_image_text_section" ADD CONSTRAINT "_pages_v_blocks_image_text_section_desktop_media_id_media_id_fk" FOREIGN KEY ("desktop_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_image_text_section" ADD CONSTRAINT "_pages_v_blocks_image_text_section_mobile_media_id_media_id_fk" FOREIGN KEY ("mobile_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_image_text_section" ADD CONSTRAINT "_pages_v_blocks_image_text_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_image_gallery_items" ADD CONSTRAINT "_pages_v_blocks_image_gallery_items_mobile_media_id_media_id_fk" FOREIGN KEY ("mobile_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_image_gallery_items" ADD CONSTRAINT "_pages_v_blocks_image_gallery_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_image_gallery"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_image_gallery_items" ADD CONSTRAINT "_pages_v_blocks_image_gallery_items_desktop_media_i_916ae533_fk" FOREIGN KEY ("desktop_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_image_gallery" ADD CONSTRAINT "_pages_v_blocks_image_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_services_showcase" ADD CONSTRAINT "_pages_v_blocks_services_showcase_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_statistics_section_metrics" ADD CONSTRAINT "_pages_v_blocks_statistics_section_metrics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_statistics_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_statistics_section" ADD CONSTRAINT "_pages_v_blocks_statistics_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_testimonials_section_items" ADD CONSTRAINT "_pages_v_blocks_testimonials_section_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_testimonials_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_testimonials_section" ADD CONSTRAINT "_pages_v_blocks_testimonials_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_pricing_section_tiers_features" ADD CONSTRAINT "_pages_v_blocks_pricing_section_tiers_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_pricing_section_tiers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_pricing_section_tiers" ADD CONSTRAINT "_pages_v_blocks_pricing_section_tiers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_pricing_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_pricing_section" ADD CONSTRAINT "_pages_v_blocks_pricing_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_logo_showcase_logos" ADD CONSTRAINT "_pages_v_blocks_logo_showcase_logos_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_logo_showcase_logos" ADD CONSTRAINT "_pages_v_blocks_logo_showcase_logos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_logo_showcase"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_logo_showcase" ADD CONSTRAINT "_pages_v_blocks_logo_showcase_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_video_section" ADD CONSTRAINT "_pages_v_blocks_video_section_poster_desktop_id_media_id_fk" FOREIGN KEY ("poster_desktop_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_video_section" ADD CONSTRAINT "_pages_v_blocks_video_section_poster_mobile_id_media_id_fk" FOREIGN KEY ("poster_mobile_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_video_section" ADD CONSTRAINT "_pages_v_blocks_video_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_aeo_key_takeaways" ADD CONSTRAINT "_pages_v_version_aeo_key_takeaways_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_version_aeo_references" ADD CONSTRAINT "_pages_v_version_aeo_references_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "website_settings_header_nav_items_dropdown_items" ADD CONSTRAINT "website_settings_header_nav_items_dropdown_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."website_settings_header_nav_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "website_settings_header_nav_items" ADD CONSTRAINT "website_settings_header_nav_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."website_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "website_settings_footer_columns_links" ADD CONSTRAINT "website_settings_footer_columns_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."website_settings_footer_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "website_settings_footer_columns" ADD CONSTRAINT "website_settings_footer_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."website_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "services_aeo_key_takeaways_order_idx" ON "services_aeo_key_takeaways" USING btree ("_order");
  CREATE INDEX "services_aeo_key_takeaways_parent_id_idx" ON "services_aeo_key_takeaways" USING btree ("_parent_id");
  CREATE INDEX "services_aeo_references_order_idx" ON "services_aeo_references" USING btree ("_order");
  CREATE INDEX "services_aeo_references_parent_id_idx" ON "services_aeo_references" USING btree ("_parent_id");
  CREATE INDEX "_services_v_version_aeo_key_takeaways_order_idx" ON "_services_v_version_aeo_key_takeaways" USING btree ("_order");
  CREATE INDEX "_services_v_version_aeo_key_takeaways_parent_id_idx" ON "_services_v_version_aeo_key_takeaways" USING btree ("_parent_id");
  CREATE INDEX "_services_v_version_aeo_references_order_idx" ON "_services_v_version_aeo_references" USING btree ("_order");
  CREATE INDEX "_services_v_version_aeo_references_parent_id_idx" ON "_services_v_version_aeo_references" USING btree ("_parent_id");
  CREATE INDEX "blog_posts_aeo_key_takeaways_order_idx" ON "blog_posts_aeo_key_takeaways" USING btree ("_order");
  CREATE INDEX "blog_posts_aeo_key_takeaways_parent_id_idx" ON "blog_posts_aeo_key_takeaways" USING btree ("_parent_id");
  CREATE INDEX "blog_posts_aeo_references_order_idx" ON "blog_posts_aeo_references" USING btree ("_order");
  CREATE INDEX "blog_posts_aeo_references_parent_id_idx" ON "blog_posts_aeo_references" USING btree ("_parent_id");
  CREATE INDEX "_blog_posts_v_version_aeo_key_takeaways_order_idx" ON "_blog_posts_v_version_aeo_key_takeaways" USING btree ("_order");
  CREATE INDEX "_blog_posts_v_version_aeo_key_takeaways_parent_id_idx" ON "_blog_posts_v_version_aeo_key_takeaways" USING btree ("_parent_id");
  CREATE INDEX "_blog_posts_v_version_aeo_references_order_idx" ON "_blog_posts_v_version_aeo_references" USING btree ("_order");
  CREATE INDEX "_blog_posts_v_version_aeo_references_parent_id_idx" ON "_blog_posts_v_version_aeo_references" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_image_text_section_order_idx" ON "pages_blocks_image_text_section" USING btree ("_order");
  CREATE INDEX "pages_blocks_image_text_section_parent_id_idx" ON "pages_blocks_image_text_section" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_image_text_section_path_idx" ON "pages_blocks_image_text_section" USING btree ("_path");
  CREATE INDEX "pages_blocks_image_text_section_desktop_media_idx" ON "pages_blocks_image_text_section" USING btree ("desktop_media_id");
  CREATE INDEX "pages_blocks_image_text_section_mobile_media_idx" ON "pages_blocks_image_text_section" USING btree ("mobile_media_id");
  CREATE INDEX "pages_blocks_image_gallery_items_order_idx" ON "pages_blocks_image_gallery_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_image_gallery_items_parent_id_idx" ON "pages_blocks_image_gallery_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_image_gallery_items_desktop_media_idx" ON "pages_blocks_image_gallery_items" USING btree ("desktop_media_id");
  CREATE INDEX "pages_blocks_image_gallery_items_mobile_media_idx" ON "pages_blocks_image_gallery_items" USING btree ("mobile_media_id");
  CREATE INDEX "pages_blocks_image_gallery_order_idx" ON "pages_blocks_image_gallery" USING btree ("_order");
  CREATE INDEX "pages_blocks_image_gallery_parent_id_idx" ON "pages_blocks_image_gallery" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_image_gallery_path_idx" ON "pages_blocks_image_gallery" USING btree ("_path");
  CREATE INDEX "pages_blocks_services_showcase_order_idx" ON "pages_blocks_services_showcase" USING btree ("_order");
  CREATE INDEX "pages_blocks_services_showcase_parent_id_idx" ON "pages_blocks_services_showcase" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_services_showcase_path_idx" ON "pages_blocks_services_showcase" USING btree ("_path");
  CREATE INDEX "pages_blocks_statistics_section_metrics_order_idx" ON "pages_blocks_statistics_section_metrics" USING btree ("_order");
  CREATE INDEX "pages_blocks_statistics_section_metrics_parent_id_idx" ON "pages_blocks_statistics_section_metrics" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_statistics_section_order_idx" ON "pages_blocks_statistics_section" USING btree ("_order");
  CREATE INDEX "pages_blocks_statistics_section_parent_id_idx" ON "pages_blocks_statistics_section" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_statistics_section_path_idx" ON "pages_blocks_statistics_section" USING btree ("_path");
  CREATE INDEX "pages_blocks_testimonials_section_items_order_idx" ON "pages_blocks_testimonials_section_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_testimonials_section_items_parent_id_idx" ON "pages_blocks_testimonials_section_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_testimonials_section_order_idx" ON "pages_blocks_testimonials_section" USING btree ("_order");
  CREATE INDEX "pages_blocks_testimonials_section_parent_id_idx" ON "pages_blocks_testimonials_section" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_testimonials_section_path_idx" ON "pages_blocks_testimonials_section" USING btree ("_path");
  CREATE INDEX "pages_blocks_pricing_section_tiers_features_order_idx" ON "pages_blocks_pricing_section_tiers_features" USING btree ("_order");
  CREATE INDEX "pages_blocks_pricing_section_tiers_features_parent_id_idx" ON "pages_blocks_pricing_section_tiers_features" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_pricing_section_tiers_order_idx" ON "pages_blocks_pricing_section_tiers" USING btree ("_order");
  CREATE INDEX "pages_blocks_pricing_section_tiers_parent_id_idx" ON "pages_blocks_pricing_section_tiers" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_pricing_section_order_idx" ON "pages_blocks_pricing_section" USING btree ("_order");
  CREATE INDEX "pages_blocks_pricing_section_parent_id_idx" ON "pages_blocks_pricing_section" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_pricing_section_path_idx" ON "pages_blocks_pricing_section" USING btree ("_path");
  CREATE INDEX "pages_blocks_logo_showcase_logos_order_idx" ON "pages_blocks_logo_showcase_logos" USING btree ("_order");
  CREATE INDEX "pages_blocks_logo_showcase_logos_parent_id_idx" ON "pages_blocks_logo_showcase_logos" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_logo_showcase_logos_logo_idx" ON "pages_blocks_logo_showcase_logos" USING btree ("logo_id");
  CREATE INDEX "pages_blocks_logo_showcase_order_idx" ON "pages_blocks_logo_showcase" USING btree ("_order");
  CREATE INDEX "pages_blocks_logo_showcase_parent_id_idx" ON "pages_blocks_logo_showcase" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_logo_showcase_path_idx" ON "pages_blocks_logo_showcase" USING btree ("_path");
  CREATE INDEX "pages_blocks_video_section_order_idx" ON "pages_blocks_video_section" USING btree ("_order");
  CREATE INDEX "pages_blocks_video_section_parent_id_idx" ON "pages_blocks_video_section" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_video_section_path_idx" ON "pages_blocks_video_section" USING btree ("_path");
  CREATE INDEX "pages_blocks_video_section_poster_desktop_idx" ON "pages_blocks_video_section" USING btree ("poster_desktop_id");
  CREATE INDEX "pages_blocks_video_section_poster_mobile_idx" ON "pages_blocks_video_section" USING btree ("poster_mobile_id");
  CREATE INDEX "pages_aeo_key_takeaways_order_idx" ON "pages_aeo_key_takeaways" USING btree ("_order");
  CREATE INDEX "pages_aeo_key_takeaways_parent_id_idx" ON "pages_aeo_key_takeaways" USING btree ("_parent_id");
  CREATE INDEX "pages_aeo_references_order_idx" ON "pages_aeo_references" USING btree ("_order");
  CREATE INDEX "pages_aeo_references_parent_id_idx" ON "pages_aeo_references" USING btree ("_parent_id");
  CREATE INDEX "pages_rels_order_idx" ON "pages_rels" USING btree ("order");
  CREATE INDEX "pages_rels_parent_idx" ON "pages_rels" USING btree ("parent_id");
  CREATE INDEX "pages_rels_path_idx" ON "pages_rels" USING btree ("path");
  CREATE INDEX "pages_rels_services_id_idx" ON "pages_rels" USING btree ("services_id");
  CREATE INDEX "_pages_v_blocks_image_text_section_order_idx" ON "_pages_v_blocks_image_text_section" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_image_text_section_parent_id_idx" ON "_pages_v_blocks_image_text_section" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_image_text_section_path_idx" ON "_pages_v_blocks_image_text_section" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_image_text_section_desktop_media_idx" ON "_pages_v_blocks_image_text_section" USING btree ("desktop_media_id");
  CREATE INDEX "_pages_v_blocks_image_text_section_mobile_media_idx" ON "_pages_v_blocks_image_text_section" USING btree ("mobile_media_id");
  CREATE INDEX "_pages_v_blocks_image_gallery_items_order_idx" ON "_pages_v_blocks_image_gallery_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_image_gallery_items_parent_id_idx" ON "_pages_v_blocks_image_gallery_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_image_gallery_items_desktop_media_idx" ON "_pages_v_blocks_image_gallery_items" USING btree ("desktop_media_id");
  CREATE INDEX "_pages_v_blocks_image_gallery_items_mobile_media_idx" ON "_pages_v_blocks_image_gallery_items" USING btree ("mobile_media_id");
  CREATE INDEX "_pages_v_blocks_image_gallery_order_idx" ON "_pages_v_blocks_image_gallery" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_image_gallery_parent_id_idx" ON "_pages_v_blocks_image_gallery" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_image_gallery_path_idx" ON "_pages_v_blocks_image_gallery" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_services_showcase_order_idx" ON "_pages_v_blocks_services_showcase" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_services_showcase_parent_id_idx" ON "_pages_v_blocks_services_showcase" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_services_showcase_path_idx" ON "_pages_v_blocks_services_showcase" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_statistics_section_metrics_order_idx" ON "_pages_v_blocks_statistics_section_metrics" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_statistics_section_metrics_parent_id_idx" ON "_pages_v_blocks_statistics_section_metrics" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_statistics_section_order_idx" ON "_pages_v_blocks_statistics_section" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_statistics_section_parent_id_idx" ON "_pages_v_blocks_statistics_section" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_statistics_section_path_idx" ON "_pages_v_blocks_statistics_section" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_testimonials_section_items_order_idx" ON "_pages_v_blocks_testimonials_section_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_testimonials_section_items_parent_id_idx" ON "_pages_v_blocks_testimonials_section_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_testimonials_section_order_idx" ON "_pages_v_blocks_testimonials_section" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_testimonials_section_parent_id_idx" ON "_pages_v_blocks_testimonials_section" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_testimonials_section_path_idx" ON "_pages_v_blocks_testimonials_section" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_pricing_section_tiers_features_order_idx" ON "_pages_v_blocks_pricing_section_tiers_features" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_pricing_section_tiers_features_parent_id_idx" ON "_pages_v_blocks_pricing_section_tiers_features" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_pricing_section_tiers_order_idx" ON "_pages_v_blocks_pricing_section_tiers" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_pricing_section_tiers_parent_id_idx" ON "_pages_v_blocks_pricing_section_tiers" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_pricing_section_order_idx" ON "_pages_v_blocks_pricing_section" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_pricing_section_parent_id_idx" ON "_pages_v_blocks_pricing_section" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_pricing_section_path_idx" ON "_pages_v_blocks_pricing_section" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_logo_showcase_logos_order_idx" ON "_pages_v_blocks_logo_showcase_logos" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_logo_showcase_logos_parent_id_idx" ON "_pages_v_blocks_logo_showcase_logos" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_logo_showcase_logos_logo_idx" ON "_pages_v_blocks_logo_showcase_logos" USING btree ("logo_id");
  CREATE INDEX "_pages_v_blocks_logo_showcase_order_idx" ON "_pages_v_blocks_logo_showcase" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_logo_showcase_parent_id_idx" ON "_pages_v_blocks_logo_showcase" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_logo_showcase_path_idx" ON "_pages_v_blocks_logo_showcase" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_video_section_order_idx" ON "_pages_v_blocks_video_section" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_video_section_parent_id_idx" ON "_pages_v_blocks_video_section" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_video_section_path_idx" ON "_pages_v_blocks_video_section" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_video_section_poster_desktop_idx" ON "_pages_v_blocks_video_section" USING btree ("poster_desktop_id");
  CREATE INDEX "_pages_v_blocks_video_section_poster_mobile_idx" ON "_pages_v_blocks_video_section" USING btree ("poster_mobile_id");
  CREATE INDEX "_pages_v_version_aeo_key_takeaways_order_idx" ON "_pages_v_version_aeo_key_takeaways" USING btree ("_order");
  CREATE INDEX "_pages_v_version_aeo_key_takeaways_parent_id_idx" ON "_pages_v_version_aeo_key_takeaways" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_version_aeo_references_order_idx" ON "_pages_v_version_aeo_references" USING btree ("_order");
  CREATE INDEX "_pages_v_version_aeo_references_parent_id_idx" ON "_pages_v_version_aeo_references" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_rels_order_idx" ON "_pages_v_rels" USING btree ("order");
  CREATE INDEX "_pages_v_rels_parent_idx" ON "_pages_v_rels" USING btree ("parent_id");
  CREATE INDEX "_pages_v_rels_path_idx" ON "_pages_v_rels" USING btree ("path");
  CREATE INDEX "_pages_v_rels_services_id_idx" ON "_pages_v_rels" USING btree ("services_id");
  CREATE INDEX "website_settings_header_nav_items_dropdown_items_order_idx" ON "website_settings_header_nav_items_dropdown_items" USING btree ("_order");
  CREATE INDEX "website_settings_header_nav_items_dropdown_items_parent_id_idx" ON "website_settings_header_nav_items_dropdown_items" USING btree ("_parent_id");
  CREATE INDEX "website_settings_header_nav_items_order_idx" ON "website_settings_header_nav_items" USING btree ("_order");
  CREATE INDEX "website_settings_header_nav_items_parent_id_idx" ON "website_settings_header_nav_items" USING btree ("_parent_id");
  CREATE INDEX "website_settings_footer_columns_links_order_idx" ON "website_settings_footer_columns_links" USING btree ("_order");
  CREATE INDEX "website_settings_footer_columns_links_parent_id_idx" ON "website_settings_footer_columns_links" USING btree ("_parent_id");
  CREATE INDEX "website_settings_footer_columns_order_idx" ON "website_settings_footer_columns" USING btree ("_order");
  CREATE INDEX "website_settings_footer_columns_parent_id_idx" ON "website_settings_footer_columns" USING btree ("_parent_id");
  ALTER TABLE "pages_blocks_hero_section" ADD CONSTRAINT "pages_blocks_hero_section_mobile_media_id_media_id_fk" FOREIGN KEY ("mobile_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_section" ADD CONSTRAINT "_pages_v_blocks_hero_section_mobile_media_id_media_id_fk" FOREIGN KEY ("mobile_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_section_mobile_media_idx" ON "pages_blocks_hero_section" USING btree ("mobile_media_id");
  CREATE INDEX "_pages_v_blocks_hero_section_mobile_media_idx" ON "_pages_v_blocks_hero_section" USING btree ("mobile_media_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "services_aeo_key_takeaways" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "services_aeo_references" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_services_v_version_aeo_key_takeaways" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_services_v_version_aeo_references" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "blog_posts_aeo_key_takeaways" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "blog_posts_aeo_references" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_blog_posts_v_version_aeo_key_takeaways" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_blog_posts_v_version_aeo_references" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_image_text_section" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_image_gallery_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_image_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_services_showcase" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_statistics_section_metrics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_statistics_section" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_testimonials_section_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_testimonials_section" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_pricing_section_tiers_features" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_pricing_section_tiers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_pricing_section" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_logo_showcase_logos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_logo_showcase" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_video_section" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_aeo_key_takeaways" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_aeo_references" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_image_text_section" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_image_gallery_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_image_gallery" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_services_showcase" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_statistics_section_metrics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_statistics_section" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_testimonials_section_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_testimonials_section" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_pricing_section_tiers_features" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_pricing_section_tiers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_pricing_section" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_logo_showcase_logos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_logo_showcase" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_video_section" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_version_aeo_key_takeaways" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_version_aeo_references" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "website_settings_header_nav_items_dropdown_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "website_settings_header_nav_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "website_settings_footer_columns_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "website_settings_footer_columns" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "services_aeo_key_takeaways" CASCADE;
  DROP TABLE "services_aeo_references" CASCADE;
  DROP TABLE "_services_v_version_aeo_key_takeaways" CASCADE;
  DROP TABLE "_services_v_version_aeo_references" CASCADE;
  DROP TABLE "blog_posts_aeo_key_takeaways" CASCADE;
  DROP TABLE "blog_posts_aeo_references" CASCADE;
  DROP TABLE "_blog_posts_v_version_aeo_key_takeaways" CASCADE;
  DROP TABLE "_blog_posts_v_version_aeo_references" CASCADE;
  DROP TABLE "pages_blocks_image_text_section" CASCADE;
  DROP TABLE "pages_blocks_image_gallery_items" CASCADE;
  DROP TABLE "pages_blocks_image_gallery" CASCADE;
  DROP TABLE "pages_blocks_services_showcase" CASCADE;
  DROP TABLE "pages_blocks_statistics_section_metrics" CASCADE;
  DROP TABLE "pages_blocks_statistics_section" CASCADE;
  DROP TABLE "pages_blocks_testimonials_section_items" CASCADE;
  DROP TABLE "pages_blocks_testimonials_section" CASCADE;
  DROP TABLE "pages_blocks_pricing_section_tiers_features" CASCADE;
  DROP TABLE "pages_blocks_pricing_section_tiers" CASCADE;
  DROP TABLE "pages_blocks_pricing_section" CASCADE;
  DROP TABLE "pages_blocks_logo_showcase_logos" CASCADE;
  DROP TABLE "pages_blocks_logo_showcase" CASCADE;
  DROP TABLE "pages_blocks_video_section" CASCADE;
  DROP TABLE "pages_aeo_key_takeaways" CASCADE;
  DROP TABLE "pages_aeo_references" CASCADE;
  DROP TABLE "pages_rels" CASCADE;
  DROP TABLE "_pages_v_blocks_image_text_section" CASCADE;
  DROP TABLE "_pages_v_blocks_image_gallery_items" CASCADE;
  DROP TABLE "_pages_v_blocks_image_gallery" CASCADE;
  DROP TABLE "_pages_v_blocks_services_showcase" CASCADE;
  DROP TABLE "_pages_v_blocks_statistics_section_metrics" CASCADE;
  DROP TABLE "_pages_v_blocks_statistics_section" CASCADE;
  DROP TABLE "_pages_v_blocks_testimonials_section_items" CASCADE;
  DROP TABLE "_pages_v_blocks_testimonials_section" CASCADE;
  DROP TABLE "_pages_v_blocks_pricing_section_tiers_features" CASCADE;
  DROP TABLE "_pages_v_blocks_pricing_section_tiers" CASCADE;
  DROP TABLE "_pages_v_blocks_pricing_section" CASCADE;
  DROP TABLE "_pages_v_blocks_logo_showcase_logos" CASCADE;
  DROP TABLE "_pages_v_blocks_logo_showcase" CASCADE;
  DROP TABLE "_pages_v_blocks_video_section" CASCADE;
  DROP TABLE "_pages_v_version_aeo_key_takeaways" CASCADE;
  DROP TABLE "_pages_v_version_aeo_references" CASCADE;
  DROP TABLE "_pages_v_rels" CASCADE;
  DROP TABLE "website_settings_header_nav_items_dropdown_items" CASCADE;
  DROP TABLE "website_settings_header_nav_items" CASCADE;
  DROP TABLE "website_settings_footer_columns_links" CASCADE;
  DROP TABLE "website_settings_footer_columns" CASCADE;
  ALTER TABLE "pages_blocks_hero_section" DROP CONSTRAINT "pages_blocks_hero_section_mobile_media_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_hero_section" DROP CONSTRAINT "_pages_v_blocks_hero_section_mobile_media_id_media_id_fk";
  
  DROP INDEX "pages_blocks_hero_section_mobile_media_idx";
  DROP INDEX "_pages_v_blocks_hero_section_mobile_media_idx";
  ALTER TABLE "services" DROP COLUMN "aeo_direct_answer";
  ALTER TABLE "services" DROP COLUMN "aeo_reviewed_by";
  ALTER TABLE "services" DROP COLUMN "aeo_last_verified_at";
  ALTER TABLE "_services_v" DROP COLUMN "version_aeo_direct_answer";
  ALTER TABLE "_services_v" DROP COLUMN "version_aeo_reviewed_by";
  ALTER TABLE "_services_v" DROP COLUMN "version_aeo_last_verified_at";
  ALTER TABLE "blog_posts" DROP COLUMN "aeo_content_type";
  ALTER TABLE "blog_posts" DROP COLUMN "aeo_direct_answer";
  ALTER TABLE "blog_posts" DROP COLUMN "aeo_reviewed_by";
  ALTER TABLE "blog_posts" DROP COLUMN "aeo_last_verified_at";
  ALTER TABLE "_blog_posts_v" DROP COLUMN "version_aeo_content_type";
  ALTER TABLE "_blog_posts_v" DROP COLUMN "version_aeo_direct_answer";
  ALTER TABLE "_blog_posts_v" DROP COLUMN "version_aeo_reviewed_by";
  ALTER TABLE "_blog_posts_v" DROP COLUMN "version_aeo_last_verified_at";
  ALTER TABLE "pages_blocks_hero_section" DROP COLUMN "mobile_media_id";
  ALTER TABLE "pages_blocks_hero_section" DROP COLUMN "direct_answer";
  ALTER TABLE "pages_blocks_rich_content" DROP COLUMN "max_width";
  ALTER TABLE "pages_blocks_rich_content" DROP COLUMN "direct_answer";
  ALTER TABLE "pages_blocks_faq_section" DROP COLUMN "eyebrow";
  ALTER TABLE "pages_blocks_faq_section" DROP COLUMN "description";
  ALTER TABLE "pages_blocks_faq_section" DROP COLUMN "emit_faq_schema";
  ALTER TABLE "pages" DROP COLUMN "aeo_content_type";
  ALTER TABLE "pages" DROP COLUMN "aeo_direct_answer";
  ALTER TABLE "pages" DROP COLUMN "aeo_reviewed_by";
  ALTER TABLE "pages" DROP COLUMN "aeo_last_verified_at";
  ALTER TABLE "_pages_v_blocks_hero_section" DROP COLUMN "mobile_media_id";
  ALTER TABLE "_pages_v_blocks_hero_section" DROP COLUMN "direct_answer";
  ALTER TABLE "_pages_v_blocks_rich_content" DROP COLUMN "max_width";
  ALTER TABLE "_pages_v_blocks_rich_content" DROP COLUMN "direct_answer";
  ALTER TABLE "_pages_v_blocks_faq_section" DROP COLUMN "eyebrow";
  ALTER TABLE "_pages_v_blocks_faq_section" DROP COLUMN "description";
  ALTER TABLE "_pages_v_blocks_faq_section" DROP COLUMN "emit_faq_schema";
  ALTER TABLE "_pages_v" DROP COLUMN "version_aeo_content_type";
  ALTER TABLE "_pages_v" DROP COLUMN "version_aeo_direct_answer";
  ALTER TABLE "_pages_v" DROP COLUMN "version_aeo_reviewed_by";
  ALTER TABLE "_pages_v" DROP COLUMN "version_aeo_last_verified_at";
  ALTER TABLE "website_settings" DROP COLUMN "header_cta_label";
  ALTER TABLE "website_settings" DROP COLUMN "header_cta_href";
  ALTER TABLE "website_settings" DROP COLUMN "default_twitter_handle";
  ALTER TABLE "website_settings" DROP COLUMN "llms_summary";
  DROP TYPE "public"."enum_blog_posts_aeo_content_type";
  DROP TYPE "public"."enum__blog_posts_v_version_aeo_content_type";
  DROP TYPE "public"."enum_pages_blocks_rich_content_max_width";
  DROP TYPE "public"."enum_pages_blocks_image_text_section_alignment";
  DROP TYPE "public"."enum_pages_blocks_image_gallery_columns";
  DROP TYPE "public"."enum_pages_blocks_services_showcase_layout_variant";
  DROP TYPE "public"."enum_pages_blocks_video_section_source_type";
  DROP TYPE "public"."enum_pages_aeo_content_type";
  DROP TYPE "public"."enum__pages_v_blocks_rich_content_max_width";
  DROP TYPE "public"."enum__pages_v_blocks_image_text_section_alignment";
  DROP TYPE "public"."enum__pages_v_blocks_image_gallery_columns";
  DROP TYPE "public"."enum__pages_v_blocks_services_showcase_layout_variant";
  DROP TYPE "public"."enum__pages_v_blocks_video_section_source_type";
  DROP TYPE "public"."enum__pages_v_version_aeo_content_type";
  DROP TYPE "public"."enum_website_settings_header_nav_items_nav_type";`)
}
