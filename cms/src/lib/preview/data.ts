import { createLocalReq, type Payload } from "payload";

import { getEnv } from "@/lib/env";

import {
  buildPreviewServiceCategories,
  mapPreviewBlogPost,
  mapPreviewService,
  mapPreviewWebsiteSettings,
  type PreviewBlogArticle,
  type PreviewServiceCategory,
  type PreviewServiceData,
  type PreviewSiteConfig,
} from "./mappers";
import type { PreviewCollection } from "./token";

export interface PreviewShellContext {
  site: PreviewSiteConfig;
  siteOrigin: string;
  cmsOrigin: string;
  serviceCategories: PreviewServiceCategory[];
  publishedServices: PreviewServiceData[];
  servicesLookup: Record<string, Record<string, unknown>>;
  publishedArticles: PreviewBlogArticle[];
  blogCategoryLabels: string[];
  postsLookup: Record<string, Record<string, unknown>>;
  categoriesLookup: Record<string, Record<string, unknown>>;
}

/**
 * Loads published surrounding site chrome (WebsiteSettings, Services catalog, and optionally Blog catalog)
 * using an anonymous Payload Local API request (`overrideAccess: false`, `draft: false`) so no unrelated
 * unpublished drafts are ever exposed in navigation, footer, or index previews.
 */
export async function loadPreviewShellContext(options: {
  payload: Payload;
  headers: Headers;
  collection: PreviewCollection;
  pageTemplate?: string | null;
}): Promise<PreviewShellContext> {
  const { payload, headers, collection, pageTemplate } = options;
  const env = getEnv();
  const cmsOrigin = new URL(env.NEXT_PUBLIC_CMS_URL).origin;
  const siteOrigin = env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");

  const anonReq = await createLocalReq({ req: { headers } }, payload);

  const needBlogCatalog =
    collection === "blog-posts" ||
    (collection === "pages" && pageTemplate === "blog-overview");

  const [settingsResult, servicesResult, postsResult, categoriesResult] =
    await Promise.all([
      payload
        .findGlobal({
          slug: "website-settings",
          depth: 1,
          overrideAccess: false,
          req: anonReq,
        })
        .catch(() => null),
      payload
        .find({
          collection: "services",
          where: {
            and: [
              { editorialStatus: { equals: "published" } },
              { _status: { equals: "published" } },
            ],
          },
          draft: false,
          depth: 0,
          limit: 50,
          sort: "sortOrder",
          overrideAccess: false,
          req: anonReq,
        })
        .catch(() => ({ docs: [] })),
      needBlogCatalog
        ? payload
            .find({
              collection: "blog-posts",
              where: {
                and: [
                  { editorialStatus: { equals: "published" } },
                  { _status: { equals: "published" } },
                ],
              },
              draft: false,
              depth: 1,
              limit: 50,
              sort: "-publishedAt",
              overrideAccess: false,
              req: anonReq,
            })
            .catch(() => ({ docs: [] }))
        : Promise.resolve({ docs: [] }),
      needBlogCatalog
        ? payload
            .find({
              collection: "blog-categories",
              depth: 0,
              limit: 50,
              sort: "sortOrder",
              overrideAccess: false,
              req: anonReq,
            })
            .catch(() => ({ docs: [] }))
        : Promise.resolve({ docs: [] }),
    ]);

  const rawServices = servicesResult.docs as unknown as Array<
    Record<string, unknown>
  >;
  const servicesLookup: Record<string, Record<string, unknown>> = {};
  for (const svc of rawServices) {
    if (svc.id) {
      servicesLookup[String(svc.id)] = svc;
    }
  }

  const publishedServices = rawServices.map((svc) =>
    mapPreviewService(svc, servicesLookup),
  );

  const rawCategories = categoriesResult.docs as unknown as Array<
    Record<string, unknown>
  >;
  const categoriesLookup: Record<string, Record<string, unknown>> = {};
  const blogCategoryLabels: string[] = ["All Articles"];
  for (const cat of rawCategories) {
    if (cat.id) {
      categoriesLookup[String(cat.id)] = cat;
    }
    if (typeof cat.name === "string" && cat.name.trim()) {
      const name = cat.name.trim();
      if (!blogCategoryLabels.includes(name)) {
        blogCategoryLabels.push(name);
      }
    }
  }

  const rawPosts = postsResult.docs as unknown as Array<Record<string, unknown>>;
  const postsLookup: Record<string, Record<string, unknown>> = {};
  for (const post of rawPosts) {
    if (post.id) {
      postsLookup[String(post.id)] = post;
    }
  }

  const publishedArticles = rawPosts.map((post) =>
    mapPreviewBlogPost(post, cmsOrigin, postsLookup, categoriesLookup),
  );

  return {
    site: mapPreviewWebsiteSettings(
      settingsResult as unknown as Record<string, unknown> | null,
      cmsOrigin,
    ),
    siteOrigin,
    cmsOrigin,
    serviceCategories: buildPreviewServiceCategories(publishedServices),
    publishedServices,
    servicesLookup,
    publishedArticles,
    blogCategoryLabels,
    postsLookup,
    categoriesLookup,
  };
}
