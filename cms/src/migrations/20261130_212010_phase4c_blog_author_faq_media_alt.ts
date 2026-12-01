import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "blog_posts_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar
  );
  
  CREATE TABLE "_blog_posts_v_version_faqs" (
  	"_order" integer NOT NULL,
  	"_parent_id" uuid NOT NULL,
  	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  	"question" varchar,
  	"answer" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "media" ALTER COLUMN "alt_text" DROP NOT NULL;
  ALTER TABLE "blog_posts" ADD COLUMN "author_bio" varchar;
  ALTER TABLE "blog_posts" ADD COLUMN "author_image_id" uuid;
  ALTER TABLE "blog_posts" ADD COLUMN "author_profile_url" varchar;
  ALTER TABLE "_blog_posts_v" ADD COLUMN "version_author_bio" varchar;
  ALTER TABLE "_blog_posts_v" ADD COLUMN "version_author_image_id" uuid;
  ALTER TABLE "_blog_posts_v" ADD COLUMN "version_author_profile_url" varchar;
  ALTER TABLE "media" ADD COLUMN "is_decorative" boolean DEFAULT false;
  ALTER TABLE "blog_posts_faqs" ADD CONSTRAINT "blog_posts_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."blog_posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_blog_posts_v_version_faqs" ADD CONSTRAINT "_blog_posts_v_version_faqs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_blog_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "blog_posts_faqs_order_idx" ON "blog_posts_faqs" USING btree ("_order");
  CREATE INDEX "blog_posts_faqs_parent_id_idx" ON "blog_posts_faqs" USING btree ("_parent_id");
  CREATE INDEX "_blog_posts_v_version_faqs_order_idx" ON "_blog_posts_v_version_faqs" USING btree ("_order");
  CREATE INDEX "_blog_posts_v_version_faqs_parent_id_idx" ON "_blog_posts_v_version_faqs" USING btree ("_parent_id");
  ALTER TABLE "blog_posts" ADD CONSTRAINT "blog_posts_author_image_id_media_id_fk" FOREIGN KEY ("author_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_blog_posts_v" ADD CONSTRAINT "_blog_posts_v_version_author_image_id_media_id_fk" FOREIGN KEY ("version_author_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "blog_posts_author_image_idx" ON "blog_posts" USING btree ("author_image_id");
  CREATE INDEX "_blog_posts_v_version_version_author_image_idx" ON "_blog_posts_v" USING btree ("version_author_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "blog_posts_faqs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_blog_posts_v_version_faqs" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "blog_posts_faqs" CASCADE;
  DROP TABLE "_blog_posts_v_version_faqs" CASCADE;
  ALTER TABLE "blog_posts" DROP CONSTRAINT "blog_posts_author_image_id_media_id_fk";
  
  ALTER TABLE "_blog_posts_v" DROP CONSTRAINT "_blog_posts_v_version_author_image_id_media_id_fk";
  
  DROP INDEX "blog_posts_author_image_idx";
  DROP INDEX "_blog_posts_v_version_version_author_image_idx";
  ALTER TABLE "media" ALTER COLUMN "alt_text" SET NOT NULL;
  ALTER TABLE "blog_posts" DROP COLUMN "author_bio";
  ALTER TABLE "blog_posts" DROP COLUMN "author_image_id";
  ALTER TABLE "blog_posts" DROP COLUMN "author_profile_url";
  ALTER TABLE "_blog_posts_v" DROP COLUMN "version_author_bio";
  ALTER TABLE "_blog_posts_v" DROP COLUMN "version_author_image_id";
  ALTER TABLE "_blog_posts_v" DROP COLUMN "version_author_profile_url";
  ALTER TABLE "media" DROP COLUMN "is_decorative";`)
}
