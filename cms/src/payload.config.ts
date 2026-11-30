import path from "path";
import { fileURLToPath } from "url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { buildConfig } from "payload";
import sharp from "sharp";

import { AuditLogs } from "@/collections/AuditLogs";
import { BlogCategories } from "@/collections/BlogCategories";
import { BlogPosts } from "@/collections/BlogPosts";
import { Inquiries } from "@/collections/Inquiries";
import { Media } from "@/collections/Media";
import { Pages } from "@/collections/Pages";
import { Services } from "@/collections/Services";
import { Users } from "@/collections/Users";
import { WebsiteSettings } from "@/globals/WebsiteSettings";
import { foundationEmailAdapter } from "@/lib/email/adapter";
import { getEnv } from "@/lib/env";
import { cmsRichTextEditor } from "@/lib/lexical/editor";
import { createR2StoragePlugin } from "@/lib/storage/r2";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

const env = getEnv();

export default buildConfig({
  serverURL: env.NEXT_PUBLIC_CMS_URL,
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: "— Talentwave Digital CMS",
    },
    components: {
      graphics: {
        Logo: "@/components/admin/BrandGraphics#BrandLogo",
        Icon: "@/components/admin/BrandGraphics#BrandIcon",
      },
      beforeNavLinks: ["@/components/admin/DashboardNavLink"],
      actions: ["@/components/admin/HeaderAccountMenu"],
      beforeDashboard: ["@/components/admin/DashboardOverview"],
      views: {
        account: {
          Component: "@/components/admin/AccountView",
        },
      },
    },
  },
  collections: [
    Services,
    BlogPosts,
    BlogCategories,
    Pages,
    Media,
    Inquiries,
    Users,
    AuditLogs,
  ],
  globals: [WebsiteSettings],
  editor: cmsRichTextEditor,
  email: foundationEmailAdapter,
  plugins: [
    createR2StoragePlugin({
      media: {
        prefix: "media",
      },
    }),
  ],
  secret: env.PAYLOAD_SECRET,
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  db: postgresAdapter({
    idType: "uuid",
    disableCreateDatabase: true,
    push: env.NODE_ENV === "development" && env.PAYLOAD_DB_PUSH,
    migrationDir: path.resolve(dirname, "migrations"),
    pool: {
      connectionString: env.PAYLOAD_DATABASE_URL,
      max: env.NODE_ENV === "production" ? 10 : 5,
    },
  }),
  cors: [env.NEXT_PUBLIC_CMS_URL, env.NEXT_PUBLIC_SITE_URL],
  csrf: [env.NEXT_PUBLIC_CMS_URL, env.NEXT_PUBLIC_SITE_URL],
  sharp,
});
