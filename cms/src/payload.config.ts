import path from "path";
import { fileURLToPath } from "url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { buildConfig, type SanitizedConfig } from "payload";
import sharp from "sharp";

import { AuditLogs } from "@/collections/AuditLogs";
import { BlogCategories } from "@/collections/BlogCategories";
import { BlogPosts } from "@/collections/BlogPosts";
import { Inquiries } from "@/collections/Inquiries";
import { Media } from "@/collections/Media";
import { Pages } from "@/collections/Pages";
import { PortfolioProjects } from "@/collections/PortfolioProjects";
import { Services } from "@/collections/Services";
import { Users } from "@/collections/Users";
import { WebsiteSettings } from "@/globals/WebsiteSettings";
import { foundationEmailAdapter } from "@/lib/email/adapter";
import { getEnv, resolveCorsOrigins } from "@/lib/env";
import { cmsRichTextEditor } from "@/lib/lexical/editor";
import { createR2StoragePlugin, generateR2FileURL } from "@/lib/storage/r2";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

let resolvedConfigPromise: Promise<SanitizedConfig> | null = null;

/**
 * Resolves and validates CMS environment + Payload config lazily when awaited at runtime or CLI,
 * allowing Next.js production builds to collect route metadata without runtime DB/secret credentials.
 */
function getPayloadConfigPromise(): Promise<SanitizedConfig> {
  if (resolvedConfigPromise) {
    return resolvedConfigPromise;
  }

  const env = getEnv();

  resolvedConfigPromise = buildConfig({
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
      PortfolioProjects,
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
          generateFileURL: generateR2FileURL,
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
    cors: resolveCorsOrigins(env),
    csrf: resolveCorsOrigins(env),
    sharp,
  });

  return resolvedConfigPromise;
}

const lazyPayloadConfig: Promise<SanitizedConfig> = {
  then(onfulfilled, onrejected) {
    return getPayloadConfigPromise().then(onfulfilled, onrejected);
  },
  catch(onrejected) {
    return getPayloadConfigPromise().catch(onrejected);
  },
  finally(onfinally) {
    return getPayloadConfigPromise().finally(onfinally);
  },
  [Symbol.toStringTag]: "Promise",
};

export default lazyPayloadConfig;
