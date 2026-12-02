import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_feature_grid_layout_variant" AS ENUM('pillars-3', 'disciplines-interactive', 'services-pillars');
  CREATE TYPE "public"."enum_pages_blocks_process_steps_layout_variant" AS ENUM('timeline', 'interactive-tabs', 'cards-3');
  CREATE TYPE "public"."enum_pages_blocks_case_showcase_cases_category_key" AS ENUM('web', 'ads', 'brand', 'ai');
  CREATE TYPE "public"."enum__pages_v_blocks_feature_grid_layout_variant" AS ENUM('pillars-3', 'disciplines-interactive', 'services-pillars');
  CREATE TYPE "public"."enum__pages_v_blocks_process_steps_layout_variant" AS ENUM('timeline', 'interactive-tabs', 'cards-3');
  CREATE TYPE "public"."enum__pages_v_blocks_case_showcase_cases_category_key" AS ENUM('web', 'ads', 'brand', 'ai');
  ALTER TYPE "public"."enum_pages_page_template" ADD VALUE 'blog-overview' BEFORE 'contact';
  ALTER TYPE "public"."enum__pages_v_version_page_template" ADD VALUE 'blog-overview' BEFORE 'contact';
  CREATE TABLE "pages_blocks_hero_section_highlights" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "text" varchar
  );

  CREATE TABLE "pages_blocks_hero_section_side_panel_items_bullets" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "label" varchar
  );

  CREATE TABLE "pages_blocks_hero_section_side_panel_items" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "title" varchar,
    "tagline" varchar
  );

  CREATE TABLE "pages_blocks_feature_grid_items_highlights" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "label" varchar
  );

  CREATE TABLE "pages_blocks_process_steps_steps_focus_items" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "item" varchar
  );

  CREATE TABLE "pages_blocks_comparison_table_rows" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "title" varchar,
    "connected_approach" varchar,
    "traditional_agency" varchar
  );

  CREATE TABLE "pages_blocks_comparison_table" (
    "_order" integer NOT NULL,
    "_parent_id" uuid NOT NULL,
    "_path" text NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "eyebrow" varchar,
    "section_tag" varchar,
    "heading" varchar,
    "highlighted_phrase" varchar,
    "description" varchar,
    "left_column_label" varchar DEFAULT 'Talentwave Connected Model',
    "right_column_label" varchar DEFAULT 'Traditional Agency Silos',
    "block_name" varchar
  );

  CREATE TABLE "pages_blocks_principle_rows_items" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "step_label" varchar,
    "title" varchar,
    "tag" varchar,
    "statement" varchar,
    "description" varchar
  );

  CREATE TABLE "pages_blocks_principle_rows" (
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

  CREATE TABLE "pages_blocks_case_showcase_cases_deliverables" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "label" varchar
  );

  CREATE TABLE "pages_blocks_case_showcase_cases" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "number" varchar,
    "category_key" "enum_pages_blocks_case_showcase_cases_category_key" DEFAULT 'web',
    "category_label" varchar,
    "title" varchar,
    "client_archetype" varchar,
    "tagline" varchar,
    "description" varchar,
    "primary_metric" varchar,
    "secondary_metric" varchar,
    "badge_text" varchar,
    "href" varchar,
    "preview_media_id" uuid
  );

  CREATE TABLE "pages_blocks_case_showcase" (
    "_order" integer NOT NULL,
    "_parent_id" uuid NOT NULL,
    "_path" text NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "eyebrow" varchar,
    "section_tag" varchar,
    "heading" varchar,
    "description" varchar,
    "cta_label" varchar,
    "cta_href" varchar,
    "block_name" varchar
  );

  CREATE TABLE "pages_blocks_newsletter_section" (
    "_order" integer NOT NULL,
    "_parent_id" uuid NOT NULL,
    "_path" text NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "badge_text" varchar,
    "heading" varchar,
    "highlighted_phrase" varchar,
    "description" varchar,
    "email_placeholder" varchar DEFAULT 'Enter your work email',
    "submit_label" varchar DEFAULT 'Subscribe',
    "privacy_note" varchar,
    "is_subscription_enabled" boolean DEFAULT false,
    "block_name" varchar
  );

  CREATE TABLE "pages_blocks_contact_form_section_service_options" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "label" varchar
  );

  CREATE TABLE "pages_blocks_contact_form_section_budget_options" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "label" varchar
  );

  CREATE TABLE "pages_blocks_contact_form_section" (
    "_order" integer NOT NULL,
    "_parent_id" uuid NOT NULL,
    "_path" text NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "eyebrow" varchar,
    "section_tag" varchar,
    "heading" varchar,
    "description" varchar,
    "form_title" varchar,
    "submit_button_label" varchar DEFAULT 'Send Inquiry',
    "form_subtitle" varchar,
    "success_heading" varchar,
    "success_message" varchar,
    "show_studio_details" boolean DEFAULT true,
    "block_name" varchar
  );

  CREATE TABLE "_pages_v_blocks_hero_section_highlights" (
    "_order" integer NOT NULL,
    "_parent_id" uuid NOT NULL,
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "text" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_blocks_hero_section_side_panel_items_bullets" (
    "_order" integer NOT NULL,
    "_parent_id" uuid NOT NULL,
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "label" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_blocks_hero_section_side_panel_items" (
    "_order" integer NOT NULL,
    "_parent_id" uuid NOT NULL,
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "title" varchar,
    "tagline" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_blocks_feature_grid_items_highlights" (
    "_order" integer NOT NULL,
    "_parent_id" uuid NOT NULL,
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "label" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_blocks_process_steps_steps_focus_items" (
    "_order" integer NOT NULL,
    "_parent_id" uuid NOT NULL,
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "item" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_blocks_comparison_table_rows" (
    "_order" integer NOT NULL,
    "_parent_id" uuid NOT NULL,
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "title" varchar,
    "connected_approach" varchar,
    "traditional_agency" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_blocks_comparison_table" (
    "_order" integer NOT NULL,
    "_parent_id" uuid NOT NULL,
    "_path" text NOT NULL,
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "eyebrow" varchar,
    "section_tag" varchar,
    "heading" varchar,
    "highlighted_phrase" varchar,
    "description" varchar,
    "left_column_label" varchar DEFAULT 'Talentwave Connected Model',
    "right_column_label" varchar DEFAULT 'Traditional Agency Silos',
    "_uuid" varchar,
    "block_name" varchar
  );

  CREATE TABLE "_pages_v_blocks_principle_rows_items" (
    "_order" integer NOT NULL,
    "_parent_id" uuid NOT NULL,
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "step_label" varchar,
    "title" varchar,
    "tag" varchar,
    "statement" varchar,
    "description" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_blocks_principle_rows" (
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

  CREATE TABLE "_pages_v_blocks_case_showcase_cases_deliverables" (
    "_order" integer NOT NULL,
    "_parent_id" uuid NOT NULL,
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "label" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_blocks_case_showcase_cases" (
    "_order" integer NOT NULL,
    "_parent_id" uuid NOT NULL,
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "number" varchar,
    "category_key" "enum__pages_v_blocks_case_showcase_cases_category_key" DEFAULT 'web',
    "category_label" varchar,
    "title" varchar,
    "client_archetype" varchar,
    "tagline" varchar,
    "description" varchar,
    "primary_metric" varchar,
    "secondary_metric" varchar,
    "badge_text" varchar,
    "href" varchar,
    "preview_media_id" uuid,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_blocks_case_showcase" (
    "_order" integer NOT NULL,
    "_parent_id" uuid NOT NULL,
    "_path" text NOT NULL,
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "eyebrow" varchar,
    "section_tag" varchar,
    "heading" varchar,
    "description" varchar,
    "cta_label" varchar,
    "cta_href" varchar,
    "_uuid" varchar,
    "block_name" varchar
  );

  CREATE TABLE "_pages_v_blocks_newsletter_section" (
    "_order" integer NOT NULL,
    "_parent_id" uuid NOT NULL,
    "_path" text NOT NULL,
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "badge_text" varchar,
    "heading" varchar,
    "highlighted_phrase" varchar,
    "description" varchar,
    "email_placeholder" varchar DEFAULT 'Enter your work email',
    "submit_label" varchar DEFAULT 'Subscribe',
    "privacy_note" varchar,
    "is_subscription_enabled" boolean DEFAULT false,
    "_uuid" varchar,
    "block_name" varchar
  );

  CREATE TABLE "_pages_v_blocks_contact_form_section_service_options" (
    "_order" integer NOT NULL,
    "_parent_id" uuid NOT NULL,
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "label" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_blocks_contact_form_section_budget_options" (
    "_order" integer NOT NULL,
    "_parent_id" uuid NOT NULL,
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "label" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_pages_v_blocks_contact_form_section" (
    "_order" integer NOT NULL,
    "_parent_id" uuid NOT NULL,
    "_path" text NOT NULL,
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "eyebrow" varchar,
    "section_tag" varchar,
    "heading" varchar,
    "description" varchar,
    "form_title" varchar,
    "submit_button_label" varchar DEFAULT 'Send Inquiry',
    "form_subtitle" varchar,
    "success_heading" varchar,
    "success_message" varchar,
    "show_studio_details" boolean DEFAULT true,
    "_uuid" varchar,
    "block_name" varchar
  );

  ALTER TABLE "services" ADD COLUMN "seo_twitter_title" varchar;
  ALTER TABLE "services" ADD COLUMN "seo_twitter_description" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_seo_twitter_title" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_seo_twitter_description" varchar;
  ALTER TABLE "blog_posts" ADD COLUMN "seo_twitter_title" varchar;
  ALTER TABLE "blog_posts" ADD COLUMN "seo_twitter_description" varchar;
  ALTER TABLE "_blog_posts_v" ADD COLUMN "version_seo_twitter_title" varchar;
  ALTER TABLE "_blog_posts_v" ADD COLUMN "version_seo_twitter_description" varchar;
  ALTER TABLE "blog_categories" ADD COLUMN "seo_twitter_title" varchar;
  ALTER TABLE "blog_categories" ADD COLUMN "seo_twitter_description" varchar;
  ALTER TABLE "pages_blocks_hero_section" ADD COLUMN "highlighted_word" varchar;
  ALTER TABLE "pages_blocks_hero_section" ADD COLUMN "side_panel_eyebrow" varchar;
  ALTER TABLE "pages_blocks_hero_section" ADD COLUMN "side_panel_title" varchar;
  ALTER TABLE "pages_blocks_rich_content" ADD COLUMN "eyebrow" varchar;
  ALTER TABLE "pages_blocks_rich_content" ADD COLUMN "section_tag" varchar;
  ALTER TABLE "pages_blocks_feature_grid_items" ADD COLUMN "step_label" varchar;
  ALTER TABLE "pages_blocks_feature_grid_items" ADD COLUMN "role" varchar;
  ALTER TABLE "pages_blocks_feature_grid_items" ADD COLUMN "icon_key" varchar;
  ALTER TABLE "pages_blocks_feature_grid_items" ADD COLUMN "inputs_from" varchar;
  ALTER TABLE "pages_blocks_feature_grid_items" ADD COLUMN "compounds_with" varchar;
  ALTER TABLE "pages_blocks_feature_grid_items" ADD COLUMN "business_impact" varchar;
  ALTER TABLE "pages_blocks_feature_grid_items" ADD COLUMN "href" varchar;
  ALTER TABLE "pages_blocks_feature_grid" ADD COLUMN "eyebrow" varchar;
  ALTER TABLE "pages_blocks_feature_grid" ADD COLUMN "section_tag" varchar;
  ALTER TABLE "pages_blocks_feature_grid" ADD COLUMN "layout_variant" "enum_pages_blocks_feature_grid_layout_variant" DEFAULT 'pillars-3';
  ALTER TABLE "pages_blocks_feature_grid" ADD COLUMN "primary_link_label" varchar;
  ALTER TABLE "pages_blocks_feature_grid" ADD COLUMN "primary_link_href" varchar;
  ALTER TABLE "pages_blocks_process_steps_steps" ADD COLUMN "tagline" varchar;
  ALTER TABLE "pages_blocks_process_steps_steps" ADD COLUMN "deliverable" varchar;
  ALTER TABLE "pages_blocks_process_steps_steps" ADD COLUMN "icon_key" varchar;
  ALTER TABLE "pages_blocks_process_steps" ADD COLUMN "eyebrow" varchar;
  ALTER TABLE "pages_blocks_process_steps" ADD COLUMN "section_tag" varchar;
  ALTER TABLE "pages_blocks_process_steps" ADD COLUMN "layout_variant" "enum_pages_blocks_process_steps_layout_variant" DEFAULT 'timeline';
  ALTER TABLE "pages_blocks_process_steps" ADD COLUMN "section_description" varchar;
  ALTER TABLE "pages_blocks_call_to_action" ADD COLUMN "badge_text" varchar;
  ALTER TABLE "pages_blocks_call_to_action" ADD COLUMN "highlighted_phrase" varchar;
  ALTER TABLE "pages_blocks_call_to_action" ADD COLUMN "secondary_button_label" varchar;
  ALTER TABLE "pages_blocks_call_to_action" ADD COLUMN "secondary_button_href" varchar;
  ALTER TABLE "pages_blocks_call_to_action" ADD COLUMN "show_contact_meta" boolean DEFAULT true;
  ALTER TABLE "pages" ADD COLUMN "hero_config_top_tag" varchar;
  ALTER TABLE "pages" ADD COLUMN "hero_config_left_word" varchar;
  ALTER TABLE "pages" ADD COLUMN "hero_config_right_word" varchar;
  ALTER TABLE "pages" ADD COLUMN "hero_config_manifesto_badge" varchar;
  ALTER TABLE "pages" ADD COLUMN "hero_config_manifesto_heading" varchar;
  ALTER TABLE "pages" ADD COLUMN "hero_config_manifesto_body" varchar;
  ALTER TABLE "pages" ADD COLUMN "hero_config_corner_pillars" varchar;
  ALTER TABLE "pages" ADD COLUMN "hero_config_cta_label" varchar;
  ALTER TABLE "pages" ADD COLUMN "hero_config_cta_href" varchar;
  ALTER TABLE "pages" ADD COLUMN "legal_meta_badge_label" varchar;
  ALTER TABLE "pages" ADD COLUMN "legal_meta_last_updated_label" varchar;
  ALTER TABLE "pages" ADD COLUMN "legal_meta_effective_date_label" varchar;
  ALTER TABLE "pages" ADD COLUMN "legal_meta_show_contact_card" boolean DEFAULT true;
  ALTER TABLE "pages" ADD COLUMN "seo_twitter_title" varchar;
  ALTER TABLE "pages" ADD COLUMN "seo_twitter_description" varchar;
  ALTER TABLE "_pages_v_blocks_hero_section" ADD COLUMN "highlighted_word" varchar;
  ALTER TABLE "_pages_v_blocks_hero_section" ADD COLUMN "side_panel_eyebrow" varchar;
  ALTER TABLE "_pages_v_blocks_hero_section" ADD COLUMN "side_panel_title" varchar;
  ALTER TABLE "_pages_v_blocks_rich_content" ADD COLUMN "eyebrow" varchar;
  ALTER TABLE "_pages_v_blocks_rich_content" ADD COLUMN "section_tag" varchar;
  ALTER TABLE "_pages_v_blocks_feature_grid_items" ADD COLUMN "step_label" varchar;
  ALTER TABLE "_pages_v_blocks_feature_grid_items" ADD COLUMN "role" varchar;
  ALTER TABLE "_pages_v_blocks_feature_grid_items" ADD COLUMN "icon_key" varchar;
  ALTER TABLE "_pages_v_blocks_feature_grid_items" ADD COLUMN "inputs_from" varchar;
  ALTER TABLE "_pages_v_blocks_feature_grid_items" ADD COLUMN "compounds_with" varchar;
  ALTER TABLE "_pages_v_blocks_feature_grid_items" ADD COLUMN "business_impact" varchar;
  ALTER TABLE "_pages_v_blocks_feature_grid_items" ADD COLUMN "href" varchar;
  ALTER TABLE "_pages_v_blocks_feature_grid" ADD COLUMN "eyebrow" varchar;
  ALTER TABLE "_pages_v_blocks_feature_grid" ADD COLUMN "section_tag" varchar;
  ALTER TABLE "_pages_v_blocks_feature_grid" ADD COLUMN "layout_variant" "enum__pages_v_blocks_feature_grid_layout_variant" DEFAULT 'pillars-3';
  ALTER TABLE "_pages_v_blocks_feature_grid" ADD COLUMN "primary_link_label" varchar;
  ALTER TABLE "_pages_v_blocks_feature_grid" ADD COLUMN "primary_link_href" varchar;
  ALTER TABLE "_pages_v_blocks_process_steps_steps" ADD COLUMN "tagline" varchar;
  ALTER TABLE "_pages_v_blocks_process_steps_steps" ADD COLUMN "deliverable" varchar;
  ALTER TABLE "_pages_v_blocks_process_steps_steps" ADD COLUMN "icon_key" varchar;
  ALTER TABLE "_pages_v_blocks_process_steps" ADD COLUMN "eyebrow" varchar;
  ALTER TABLE "_pages_v_blocks_process_steps" ADD COLUMN "section_tag" varchar;
  ALTER TABLE "_pages_v_blocks_process_steps" ADD COLUMN "layout_variant" "enum__pages_v_blocks_process_steps_layout_variant" DEFAULT 'timeline';
  ALTER TABLE "_pages_v_blocks_process_steps" ADD COLUMN "section_description" varchar;
  ALTER TABLE "_pages_v_blocks_call_to_action" ADD COLUMN "badge_text" varchar;
  ALTER TABLE "_pages_v_blocks_call_to_action" ADD COLUMN "highlighted_phrase" varchar;
  ALTER TABLE "_pages_v_blocks_call_to_action" ADD COLUMN "secondary_button_label" varchar;
  ALTER TABLE "_pages_v_blocks_call_to_action" ADD COLUMN "secondary_button_href" varchar;
  ALTER TABLE "_pages_v_blocks_call_to_action" ADD COLUMN "show_contact_meta" boolean DEFAULT true;
  ALTER TABLE "_pages_v" ADD COLUMN "version_hero_config_top_tag" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_hero_config_left_word" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_hero_config_right_word" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_hero_config_manifesto_badge" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_hero_config_manifesto_heading" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_hero_config_manifesto_body" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_hero_config_corner_pillars" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_hero_config_cta_label" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_hero_config_cta_href" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_legal_meta_badge_label" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_legal_meta_last_updated_label" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_legal_meta_effective_date_label" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_legal_meta_show_contact_card" boolean DEFAULT true;
  ALTER TABLE "_pages_v" ADD COLUMN "version_seo_twitter_title" varchar;
  ALTER TABLE "_pages_v" ADD COLUMN "version_seo_twitter_description" varchar;
  ALTER TABLE "pages_blocks_hero_section_highlights" ADD CONSTRAINT "pages_blocks_hero_section_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_hero_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero_section_side_panel_items_bullets" ADD CONSTRAINT "pages_blocks_hero_section_side_panel_items_bullets_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_hero_section_side_panel_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero_section_side_panel_items" ADD CONSTRAINT "pages_blocks_hero_section_side_panel_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_hero_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_feature_grid_items_highlights" ADD CONSTRAINT "pages_blocks_feature_grid_items_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_feature_grid_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_process_steps_steps_focus_items" ADD CONSTRAINT "pages_blocks_process_steps_steps_focus_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_process_steps_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_comparison_table_rows" ADD CONSTRAINT "pages_blocks_comparison_table_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_comparison_table"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_comparison_table" ADD CONSTRAINT "pages_blocks_comparison_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_principle_rows_items" ADD CONSTRAINT "pages_blocks_principle_rows_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_principle_rows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_principle_rows" ADD CONSTRAINT "pages_blocks_principle_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_case_showcase_cases_deliverables" ADD CONSTRAINT "pages_blocks_case_showcase_cases_deliverables_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_case_showcase_cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_case_showcase_cases" ADD CONSTRAINT "pages_blocks_case_showcase_cases_preview_media_id_media_id_fk" FOREIGN KEY ("preview_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_case_showcase_cases" ADD CONSTRAINT "pages_blocks_case_showcase_cases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_case_showcase"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_case_showcase" ADD CONSTRAINT "pages_blocks_case_showcase_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_newsletter_section" ADD CONSTRAINT "pages_blocks_newsletter_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_contact_form_section_service_options" ADD CONSTRAINT "pages_blocks_contact_form_section_service_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_contact_form_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_contact_form_section_budget_options" ADD CONSTRAINT "pages_blocks_contact_form_section_budget_options_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_contact_form_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_contact_form_section" ADD CONSTRAINT "pages_blocks_contact_form_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_section_highlights" ADD CONSTRAINT "_pages_v_blocks_hero_section_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_hero_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_section_side_panel_items_bullets" ADD CONSTRAINT "_pages_v_blocks_hero_section_side_panel_items_bulle_7e2332aa_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_hero_section_side_panel_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_section_side_panel_items" ADD CONSTRAINT "_pages_v_blocks_hero_section_side_panel_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_hero_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_feature_grid_items_highlights" ADD CONSTRAINT "_pages_v_blocks_feature_grid_items_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_feature_grid_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_process_steps_steps_focus_items" ADD CONSTRAINT "_pages_v_blocks_process_steps_steps_focus_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_process_steps_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_comparison_table_rows" ADD CONSTRAINT "_pages_v_blocks_comparison_table_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_comparison_table"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_comparison_table" ADD CONSTRAINT "_pages_v_blocks_comparison_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_principle_rows_items" ADD CONSTRAINT "_pages_v_blocks_principle_rows_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_principle_rows"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_principle_rows" ADD CONSTRAINT "_pages_v_blocks_principle_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_case_showcase_cases_deliverables" ADD CONSTRAINT "_pages_v_blocks_case_showcase_cases_deliverables_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_case_showcase_cases"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_case_showcase_cases" ADD CONSTRAINT "_pages_v_blocks_case_showcase_cases_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_case_showcase"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_case_showcase_cases" ADD CONSTRAINT "_pages_v_blocks_case_showcase_cases_preview_media_i_8f76d2cc_fk" FOREIGN KEY ("preview_media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_case_showcase" ADD CONSTRAINT "_pages_v_blocks_case_showcase_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_newsletter_section" ADD CONSTRAINT "_pages_v_blocks_newsletter_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_contact_form_section_service_options" ADD CONSTRAINT "_pages_v_blocks_contact_form_section_service_option_8c45fef0_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_contact_form_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_contact_form_section_budget_options" ADD CONSTRAINT "_pages_v_blocks_contact_form_section_budget_options_bf5d2b24_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_contact_form_section"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_contact_form_section" ADD CONSTRAINT "_pages_v_blocks_contact_form_section_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_section_highlights_order_idx" ON "pages_blocks_hero_section_highlights" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_section_highlights_parent_id_idx" ON "pages_blocks_hero_section_highlights" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_section_side_panel_items_bullets_order_idx" ON "pages_blocks_hero_section_side_panel_items_bullets" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_section_side_panel_items_bullets_822a8c08_idx" ON "pages_blocks_hero_section_side_panel_items_bullets" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_section_side_panel_items_order_idx" ON "pages_blocks_hero_section_side_panel_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_section_side_panel_items_parent_id_idx" ON "pages_blocks_hero_section_side_panel_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_feature_grid_items_highlights_order_idx" ON "pages_blocks_feature_grid_items_highlights" USING btree ("_order");
  CREATE INDEX "pages_blocks_feature_grid_items_highlights_parent_id_idx" ON "pages_blocks_feature_grid_items_highlights" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_process_steps_steps_focus_items_order_idx" ON "pages_blocks_process_steps_steps_focus_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_process_steps_steps_focus_items_parent_id_idx" ON "pages_blocks_process_steps_steps_focus_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_comparison_table_rows_order_idx" ON "pages_blocks_comparison_table_rows" USING btree ("_order");
  CREATE INDEX "pages_blocks_comparison_table_rows_parent_id_idx" ON "pages_blocks_comparison_table_rows" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_comparison_table_order_idx" ON "pages_blocks_comparison_table" USING btree ("_order");
  CREATE INDEX "pages_blocks_comparison_table_parent_id_idx" ON "pages_blocks_comparison_table" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_comparison_table_path_idx" ON "pages_blocks_comparison_table" USING btree ("_path");
  CREATE INDEX "pages_blocks_principle_rows_items_order_idx" ON "pages_blocks_principle_rows_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_principle_rows_items_parent_id_idx" ON "pages_blocks_principle_rows_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_principle_rows_order_idx" ON "pages_blocks_principle_rows" USING btree ("_order");
  CREATE INDEX "pages_blocks_principle_rows_parent_id_idx" ON "pages_blocks_principle_rows" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_principle_rows_path_idx" ON "pages_blocks_principle_rows" USING btree ("_path");
  CREATE INDEX "pages_blocks_case_showcase_cases_deliverables_order_idx" ON "pages_blocks_case_showcase_cases_deliverables" USING btree ("_order");
  CREATE INDEX "pages_blocks_case_showcase_cases_deliverables_parent_id_idx" ON "pages_blocks_case_showcase_cases_deliverables" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_case_showcase_cases_order_idx" ON "pages_blocks_case_showcase_cases" USING btree ("_order");
  CREATE INDEX "pages_blocks_case_showcase_cases_parent_id_idx" ON "pages_blocks_case_showcase_cases" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_case_showcase_cases_preview_media_idx" ON "pages_blocks_case_showcase_cases" USING btree ("preview_media_id");
  CREATE INDEX "pages_blocks_case_showcase_order_idx" ON "pages_blocks_case_showcase" USING btree ("_order");
  CREATE INDEX "pages_blocks_case_showcase_parent_id_idx" ON "pages_blocks_case_showcase" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_case_showcase_path_idx" ON "pages_blocks_case_showcase" USING btree ("_path");
  CREATE INDEX "pages_blocks_newsletter_section_order_idx" ON "pages_blocks_newsletter_section" USING btree ("_order");
  CREATE INDEX "pages_blocks_newsletter_section_parent_id_idx" ON "pages_blocks_newsletter_section" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_newsletter_section_path_idx" ON "pages_blocks_newsletter_section" USING btree ("_path");
  CREATE INDEX "pages_blocks_contact_form_section_service_options_order_idx" ON "pages_blocks_contact_form_section_service_options" USING btree ("_order");
  CREATE INDEX "pages_blocks_contact_form_section_service_options_parent_id_idx" ON "pages_blocks_contact_form_section_service_options" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_contact_form_section_budget_options_order_idx" ON "pages_blocks_contact_form_section_budget_options" USING btree ("_order");
  CREATE INDEX "pages_blocks_contact_form_section_budget_options_parent_id_idx" ON "pages_blocks_contact_form_section_budget_options" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_contact_form_section_order_idx" ON "pages_blocks_contact_form_section" USING btree ("_order");
  CREATE INDEX "pages_blocks_contact_form_section_parent_id_idx" ON "pages_blocks_contact_form_section" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_contact_form_section_path_idx" ON "pages_blocks_contact_form_section" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_hero_section_highlights_order_idx" ON "_pages_v_blocks_hero_section_highlights" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_section_highlights_parent_id_idx" ON "_pages_v_blocks_hero_section_highlights" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_section_side_panel_items_bullets_order_idx" ON "_pages_v_blocks_hero_section_side_panel_items_bullets" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_section_side_panel_items_bull_d44336a4_idx" ON "_pages_v_blocks_hero_section_side_panel_items_bullets" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_section_side_panel_items_order_idx" ON "_pages_v_blocks_hero_section_side_panel_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_section_side_panel_items_parent_id_idx" ON "_pages_v_blocks_hero_section_side_panel_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_feature_grid_items_highlights_order_idx" ON "_pages_v_blocks_feature_grid_items_highlights" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_feature_grid_items_highlights_parent_id_idx" ON "_pages_v_blocks_feature_grid_items_highlights" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_process_steps_steps_focus_items_order_idx" ON "_pages_v_blocks_process_steps_steps_focus_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_process_steps_steps_focus_items_parent_id_idx" ON "_pages_v_blocks_process_steps_steps_focus_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_comparison_table_rows_order_idx" ON "_pages_v_blocks_comparison_table_rows" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_comparison_table_rows_parent_id_idx" ON "_pages_v_blocks_comparison_table_rows" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_comparison_table_order_idx" ON "_pages_v_blocks_comparison_table" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_comparison_table_parent_id_idx" ON "_pages_v_blocks_comparison_table" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_comparison_table_path_idx" ON "_pages_v_blocks_comparison_table" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_principle_rows_items_order_idx" ON "_pages_v_blocks_principle_rows_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_principle_rows_items_parent_id_idx" ON "_pages_v_blocks_principle_rows_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_principle_rows_order_idx" ON "_pages_v_blocks_principle_rows" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_principle_rows_parent_id_idx" ON "_pages_v_blocks_principle_rows" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_principle_rows_path_idx" ON "_pages_v_blocks_principle_rows" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_case_showcase_cases_deliverables_order_idx" ON "_pages_v_blocks_case_showcase_cases_deliverables" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_case_showcase_cases_deliverables_parent_id_idx" ON "_pages_v_blocks_case_showcase_cases_deliverables" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_case_showcase_cases_order_idx" ON "_pages_v_blocks_case_showcase_cases" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_case_showcase_cases_parent_id_idx" ON "_pages_v_blocks_case_showcase_cases" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_case_showcase_cases_preview_media_idx" ON "_pages_v_blocks_case_showcase_cases" USING btree ("preview_media_id");
  CREATE INDEX "_pages_v_blocks_case_showcase_order_idx" ON "_pages_v_blocks_case_showcase" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_case_showcase_parent_id_idx" ON "_pages_v_blocks_case_showcase" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_case_showcase_path_idx" ON "_pages_v_blocks_case_showcase" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_newsletter_section_order_idx" ON "_pages_v_blocks_newsletter_section" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_newsletter_section_parent_id_idx" ON "_pages_v_blocks_newsletter_section" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_newsletter_section_path_idx" ON "_pages_v_blocks_newsletter_section" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_contact_form_section_service_options_order_idx" ON "_pages_v_blocks_contact_form_section_service_options" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_contact_form_section_service_optio_18408ade_idx" ON "_pages_v_blocks_contact_form_section_service_options" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_contact_form_section_budget_options_order_idx" ON "_pages_v_blocks_contact_form_section_budget_options" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_contact_form_section_budget_option_f10c734a_idx" ON "_pages_v_blocks_contact_form_section_budget_options" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_contact_form_section_order_idx" ON "_pages_v_blocks_contact_form_section" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_contact_form_section_parent_id_idx" ON "_pages_v_blocks_contact_form_section" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_contact_form_section_path_idx" ON "_pages_v_blocks_contact_form_section" USING btree ("_path");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_hero_section_highlights" CASCADE;
  DROP TABLE "pages_blocks_hero_section_side_panel_items_bullets" CASCADE;
  DROP TABLE "pages_blocks_hero_section_side_panel_items" CASCADE;
  DROP TABLE "pages_blocks_feature_grid_items_highlights" CASCADE;
  DROP TABLE "pages_blocks_process_steps_steps_focus_items" CASCADE;
  DROP TABLE "pages_blocks_comparison_table_rows" CASCADE;
  DROP TABLE "pages_blocks_comparison_table" CASCADE;
  DROP TABLE "pages_blocks_principle_rows_items" CASCADE;
  DROP TABLE "pages_blocks_principle_rows" CASCADE;
  DROP TABLE "pages_blocks_case_showcase_cases_deliverables" CASCADE;
  DROP TABLE "pages_blocks_case_showcase_cases" CASCADE;
  DROP TABLE "pages_blocks_case_showcase" CASCADE;
  DROP TABLE "pages_blocks_newsletter_section" CASCADE;
  DROP TABLE "pages_blocks_contact_form_section_service_options" CASCADE;
  DROP TABLE "pages_blocks_contact_form_section_budget_options" CASCADE;
  DROP TABLE "pages_blocks_contact_form_section" CASCADE;
  DROP TABLE "_pages_v_blocks_hero_section_highlights" CASCADE;
  DROP TABLE "_pages_v_blocks_hero_section_side_panel_items_bullets" CASCADE;
  DROP TABLE "_pages_v_blocks_hero_section_side_panel_items" CASCADE;
  DROP TABLE "_pages_v_blocks_feature_grid_items_highlights" CASCADE;
  DROP TABLE "_pages_v_blocks_process_steps_steps_focus_items" CASCADE;
  DROP TABLE "_pages_v_blocks_comparison_table_rows" CASCADE;
  DROP TABLE "_pages_v_blocks_comparison_table" CASCADE;
  DROP TABLE "_pages_v_blocks_principle_rows_items" CASCADE;
  DROP TABLE "_pages_v_blocks_principle_rows" CASCADE;
  DROP TABLE "_pages_v_blocks_case_showcase_cases_deliverables" CASCADE;
  DROP TABLE "_pages_v_blocks_case_showcase_cases" CASCADE;
  DROP TABLE "_pages_v_blocks_case_showcase" CASCADE;
  DROP TABLE "_pages_v_blocks_newsletter_section" CASCADE;
  DROP TABLE "_pages_v_blocks_contact_form_section_service_options" CASCADE;
  DROP TABLE "_pages_v_blocks_contact_form_section_budget_options" CASCADE;
  DROP TABLE "_pages_v_blocks_contact_form_section" CASCADE;
  ALTER TABLE "pages" ALTER COLUMN "page_template" SET DATA TYPE text;
  ALTER TABLE "pages" ALTER COLUMN "page_template" SET DEFAULT 'standard'::text;
  DROP TYPE "public"."enum_pages_page_template";
  CREATE TYPE "public"."enum_pages_page_template" AS ENUM('standard', 'home', 'about', 'services-overview', 'contact', 'legal');
  ALTER TABLE "pages" ALTER COLUMN "page_template" SET DEFAULT 'standard'::"public"."enum_pages_page_template";
  ALTER TABLE "pages" ALTER COLUMN "page_template" SET DATA TYPE "public"."enum_pages_page_template" USING "page_template"::"public"."enum_pages_page_template";
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_template" SET DATA TYPE text;
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_template" SET DEFAULT 'standard'::text;
  DROP TYPE "public"."enum__pages_v_version_page_template";
  CREATE TYPE "public"."enum__pages_v_version_page_template" AS ENUM('standard', 'home', 'about', 'services-overview', 'contact', 'legal');
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_template" SET DEFAULT 'standard'::"public"."enum__pages_v_version_page_template";
  ALTER TABLE "_pages_v" ALTER COLUMN "version_page_template" SET DATA TYPE "public"."enum__pages_v_version_page_template" USING "version_page_template"::"public"."enum__pages_v_version_page_template";
  ALTER TABLE "services" DROP COLUMN "seo_twitter_title";
  ALTER TABLE "services" DROP COLUMN "seo_twitter_description";
  ALTER TABLE "_services_v" DROP COLUMN "version_seo_twitter_title";
  ALTER TABLE "_services_v" DROP COLUMN "version_seo_twitter_description";
  ALTER TABLE "blog_posts" DROP COLUMN "seo_twitter_title";
  ALTER TABLE "blog_posts" DROP COLUMN "seo_twitter_description";
  ALTER TABLE "_blog_posts_v" DROP COLUMN "version_seo_twitter_title";
  ALTER TABLE "_blog_posts_v" DROP COLUMN "version_seo_twitter_description";
  ALTER TABLE "blog_categories" DROP COLUMN "seo_twitter_title";
  ALTER TABLE "blog_categories" DROP COLUMN "seo_twitter_description";
  ALTER TABLE "pages_blocks_hero_section" DROP COLUMN "highlighted_word";
  ALTER TABLE "pages_blocks_hero_section" DROP COLUMN "side_panel_eyebrow";
  ALTER TABLE "pages_blocks_hero_section" DROP COLUMN "side_panel_title";
  ALTER TABLE "pages_blocks_rich_content" DROP COLUMN "eyebrow";
  ALTER TABLE "pages_blocks_rich_content" DROP COLUMN "section_tag";
  ALTER TABLE "pages_blocks_feature_grid_items" DROP COLUMN "step_label";
  ALTER TABLE "pages_blocks_feature_grid_items" DROP COLUMN "role";
  ALTER TABLE "pages_blocks_feature_grid_items" DROP COLUMN "icon_key";
  ALTER TABLE "pages_blocks_feature_grid_items" DROP COLUMN "inputs_from";
  ALTER TABLE "pages_blocks_feature_grid_items" DROP COLUMN "compounds_with";
  ALTER TABLE "pages_blocks_feature_grid_items" DROP COLUMN "business_impact";
  ALTER TABLE "pages_blocks_feature_grid_items" DROP COLUMN "href";
  ALTER TABLE "pages_blocks_feature_grid" DROP COLUMN "eyebrow";
  ALTER TABLE "pages_blocks_feature_grid" DROP COLUMN "section_tag";
  ALTER TABLE "pages_blocks_feature_grid" DROP COLUMN "layout_variant";
  ALTER TABLE "pages_blocks_feature_grid" DROP COLUMN "primary_link_label";
  ALTER TABLE "pages_blocks_feature_grid" DROP COLUMN "primary_link_href";
  ALTER TABLE "pages_blocks_process_steps_steps" DROP COLUMN "tagline";
  ALTER TABLE "pages_blocks_process_steps_steps" DROP COLUMN "deliverable";
  ALTER TABLE "pages_blocks_process_steps_steps" DROP COLUMN "icon_key";
  ALTER TABLE "pages_blocks_process_steps" DROP COLUMN "eyebrow";
  ALTER TABLE "pages_blocks_process_steps" DROP COLUMN "section_tag";
  ALTER TABLE "pages_blocks_process_steps" DROP COLUMN "layout_variant";
  ALTER TABLE "pages_blocks_process_steps" DROP COLUMN "section_description";
  ALTER TABLE "pages_blocks_call_to_action" DROP COLUMN "badge_text";
  ALTER TABLE "pages_blocks_call_to_action" DROP COLUMN "highlighted_phrase";
  ALTER TABLE "pages_blocks_call_to_action" DROP COLUMN "secondary_button_label";
  ALTER TABLE "pages_blocks_call_to_action" DROP COLUMN "secondary_button_href";
  ALTER TABLE "pages_blocks_call_to_action" DROP COLUMN "show_contact_meta";
  ALTER TABLE "pages" DROP COLUMN "hero_config_top_tag";
  ALTER TABLE "pages" DROP COLUMN "hero_config_left_word";
  ALTER TABLE "pages" DROP COLUMN "hero_config_right_word";
  ALTER TABLE "pages" DROP COLUMN "hero_config_manifesto_badge";
  ALTER TABLE "pages" DROP COLUMN "hero_config_manifesto_heading";
  ALTER TABLE "pages" DROP COLUMN "hero_config_manifesto_body";
  ALTER TABLE "pages" DROP COLUMN "hero_config_corner_pillars";
  ALTER TABLE "pages" DROP COLUMN "hero_config_cta_label";
  ALTER TABLE "pages" DROP COLUMN "hero_config_cta_href";
  ALTER TABLE "pages" DROP COLUMN "legal_meta_badge_label";
  ALTER TABLE "pages" DROP COLUMN "legal_meta_last_updated_label";
  ALTER TABLE "pages" DROP COLUMN "legal_meta_effective_date_label";
  ALTER TABLE "pages" DROP COLUMN "legal_meta_show_contact_card";
  ALTER TABLE "pages" DROP COLUMN "seo_twitter_title";
  ALTER TABLE "pages" DROP COLUMN "seo_twitter_description";
  ALTER TABLE "_pages_v_blocks_hero_section" DROP COLUMN "highlighted_word";
  ALTER TABLE "_pages_v_blocks_hero_section" DROP COLUMN "side_panel_eyebrow";
  ALTER TABLE "_pages_v_blocks_hero_section" DROP COLUMN "side_panel_title";
  ALTER TABLE "_pages_v_blocks_rich_content" DROP COLUMN "eyebrow";
  ALTER TABLE "_pages_v_blocks_rich_content" DROP COLUMN "section_tag";
  ALTER TABLE "_pages_v_blocks_feature_grid_items" DROP COLUMN "step_label";
  ALTER TABLE "_pages_v_blocks_feature_grid_items" DROP COLUMN "role";
  ALTER TABLE "_pages_v_blocks_feature_grid_items" DROP COLUMN "icon_key";
  ALTER TABLE "_pages_v_blocks_feature_grid_items" DROP COLUMN "inputs_from";
  ALTER TABLE "_pages_v_blocks_feature_grid_items" DROP COLUMN "compounds_with";
  ALTER TABLE "_pages_v_blocks_feature_grid_items" DROP COLUMN "business_impact";
  ALTER TABLE "_pages_v_blocks_feature_grid_items" DROP COLUMN "href";
  ALTER TABLE "_pages_v_blocks_feature_grid" DROP COLUMN "eyebrow";
  ALTER TABLE "_pages_v_blocks_feature_grid" DROP COLUMN "section_tag";
  ALTER TABLE "_pages_v_blocks_feature_grid" DROP COLUMN "layout_variant";
  ALTER TABLE "_pages_v_blocks_feature_grid" DROP COLUMN "primary_link_label";
  ALTER TABLE "_pages_v_blocks_feature_grid" DROP COLUMN "primary_link_href";
  ALTER TABLE "_pages_v_blocks_process_steps_steps" DROP COLUMN "tagline";
  ALTER TABLE "_pages_v_blocks_process_steps_steps" DROP COLUMN "deliverable";
  ALTER TABLE "_pages_v_blocks_process_steps_steps" DROP COLUMN "icon_key";
  ALTER TABLE "_pages_v_blocks_process_steps" DROP COLUMN "eyebrow";
  ALTER TABLE "_pages_v_blocks_process_steps" DROP COLUMN "section_tag";
  ALTER TABLE "_pages_v_blocks_process_steps" DROP COLUMN "layout_variant";
  ALTER TABLE "_pages_v_blocks_process_steps" DROP COLUMN "section_description";
  ALTER TABLE "_pages_v_blocks_call_to_action" DROP COLUMN "badge_text";
  ALTER TABLE "_pages_v_blocks_call_to_action" DROP COLUMN "highlighted_phrase";
  ALTER TABLE "_pages_v_blocks_call_to_action" DROP COLUMN "secondary_button_label";
  ALTER TABLE "_pages_v_blocks_call_to_action" DROP COLUMN "secondary_button_href";
  ALTER TABLE "_pages_v_blocks_call_to_action" DROP COLUMN "show_contact_meta";
  ALTER TABLE "_pages_v" DROP COLUMN "version_hero_config_top_tag";
  ALTER TABLE "_pages_v" DROP COLUMN "version_hero_config_left_word";
  ALTER TABLE "_pages_v" DROP COLUMN "version_hero_config_right_word";
  ALTER TABLE "_pages_v" DROP COLUMN "version_hero_config_manifesto_badge";
  ALTER TABLE "_pages_v" DROP COLUMN "version_hero_config_manifesto_heading";
  ALTER TABLE "_pages_v" DROP COLUMN "version_hero_config_manifesto_body";
  ALTER TABLE "_pages_v" DROP COLUMN "version_hero_config_corner_pillars";
  ALTER TABLE "_pages_v" DROP COLUMN "version_hero_config_cta_label";
  ALTER TABLE "_pages_v" DROP COLUMN "version_hero_config_cta_href";
  ALTER TABLE "_pages_v" DROP COLUMN "version_legal_meta_badge_label";
  ALTER TABLE "_pages_v" DROP COLUMN "version_legal_meta_last_updated_label";
  ALTER TABLE "_pages_v" DROP COLUMN "version_legal_meta_effective_date_label";
  ALTER TABLE "_pages_v" DROP COLUMN "version_legal_meta_show_contact_card";
  ALTER TABLE "_pages_v" DROP COLUMN "version_seo_twitter_title";
  ALTER TABLE "_pages_v" DROP COLUMN "version_seo_twitter_description";
  DROP TYPE "public"."enum_pages_blocks_feature_grid_layout_variant";
  DROP TYPE "public"."enum_pages_blocks_process_steps_layout_variant";
  DROP TYPE "public"."enum_pages_blocks_case_showcase_cases_category_key";
  DROP TYPE "public"."enum__pages_v_blocks_feature_grid_layout_variant";
  DROP TYPE "public"."enum__pages_v_blocks_process_steps_layout_variant";
  DROP TYPE "public"."enum__pages_v_blocks_case_showcase_cases_category_key";`)
}
