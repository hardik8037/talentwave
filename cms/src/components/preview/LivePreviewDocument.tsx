"use client";

import { useLivePreview } from "@payloadcms/live-preview-react";
import * as React from "react";

import type { PreviewShellContext } from "@/lib/preview/data";
import {
  mapPreviewBlogPost,
  mapPreviewPage,
  mapPreviewService,
  type PreviewBlogArticle,
  type PreviewEditorialStatus,
} from "@/lib/preview/mappers";
import type { PreviewCollection } from "@/lib/preview/token";
import { PreviewBlogRenderer } from "./PreviewBlogRenderer";
import {
  PreviewFooter,
  PreviewHeader,
  PreviewModeBanner,
} from "./PreviewChrome";
import { PreviewPageRenderer } from "./PreviewPageRenderer";
import { PreviewServiceRenderer } from "./PreviewServiceRenderer";

function selectRelatedPreviewArticles(
  publishedArticles: PreviewBlogArticle[],
  currentSlug: string,
  currentCategory: string,
  relatedSlugs: string[],
  limit = 2,
): PreviewBlogArticle[] {
  const candidates = publishedArticles.filter((a) => a.slug !== currentSlug);
  if (candidates.length === 0) {
    return [];
  }

  const picked: PreviewBlogArticle[] = [];
  const used = new Set<string>();

  for (const slug of relatedSlugs) {
    const match = candidates.find((a) => a.slug === slug && !used.has(a.slug));
    if (match) {
      picked.push(match);
      used.add(match.slug);
    }
    if (picked.length >= limit) {
      return picked;
    }
  }

  for (const candidate of candidates) {
    if (used.has(candidate.slug)) continue;
    if (candidate.category === currentCategory) {
      picked.push(candidate);
      used.add(candidate.slug);
      if (picked.length >= limit) return picked;
    }
  }

  for (const candidate of candidates) {
    if (used.has(candidate.slug)) continue;
    picked.push(candidate);
    used.add(candidate.slug);
    if (picked.length >= limit) break;
  }

  return picked;
}

function getLiveSeoTitle(
  doc: Record<string, unknown>,
  fallbackTitle: string,
): string {
  const seo = doc.seo;
  if (seo && typeof seo === "object" && "seoTitle" in seo) {
    const raw = (seo as { seoTitle?: unknown }).seoTitle;
    if (typeof raw === "string" && raw.trim().length > 0) {
      return raw.trim();
    }
  }
  return fallbackTitle;
}

export function LivePreviewDocument({
  collection,
  documentId,
  initialDocument,
  shell,
  initialIsLiveMode,
}: {
  collection: PreviewCollection;
  documentId: string;
  initialDocument: Record<string, unknown>;
  shell: PreviewShellContext;
  initialIsLiveMode: boolean;
}) {
  const { data } = useLivePreview<Record<string, unknown>>({
    initialData: initialDocument,
    serverURL: shell.cmsOrigin,
    depth: 2,
  });

  const isEmbeddedFrame = React.useSyncExternalStore(
    () => () => {},
    () => {
      try {
        return window.self !== window.top;
      } catch {
        return true;
      }
    },
    () => initialIsLiveMode,
  );

  // Reject mismatched document payloads from any unexpected same-origin message
  const liveDocument = React.useMemo(() => {
    if (!data || typeof data !== "object") {
      return initialDocument;
    }
    if (data.id !== undefined && data.id !== null && String(data.id) !== documentId) {
      return initialDocument;
    }
    return data;
  }, [data, documentId, initialDocument]);

  const viewModel = React.useMemo(() => {
    if (collection === "pages") {
      const mapped = mapPreviewPage(liveDocument);
      return {
        kind: "pages" as const,
        title: mapped.title,
        slug: mapped.slug,
        editorialStatus: mapped.editorialStatus,
        page: mapped,
      };
    }

    if (collection === "services") {
      const mapped = mapPreviewService(liveDocument, shell.servicesLookup);
      return {
        kind: "services" as const,
        title: mapped.title,
        slug: `services/${mapped.slug}`,
        editorialStatus: mapped.editorialStatus,
        service: mapped,
      };
    }

    const mapped = mapPreviewBlogPost(
      liveDocument,
      shell.cmsOrigin,
      shell.postsLookup,
      shell.categoriesLookup,
    );
    const relatedArticles = selectRelatedPreviewArticles(
      shell.publishedArticles,
      mapped.slug,
      mapped.category,
      mapped.relatedSlugs,
      2,
    );
    return {
      kind: "blog-posts" as const,
      title: mapped.title,
      slug: `blog/${mapped.slug}`,
      editorialStatus: mapped.editorialStatus,
      article: mapped,
      relatedArticles,
    };
  }, [
    collection,
    liveDocument,
    shell.categoriesLookup,
    shell.cmsOrigin,
    shell.postsLookup,
    shell.publishedArticles,
    shell.servicesLookup,
  ]);

  React.useEffect(() => {
    const seoTitle = getLiveSeoTitle(liveDocument, viewModel.title);
    document.title = `${seoTitle} | Talentwave Digital Preview`;
  }, [liveDocument, viewModel.title]);

  const bannerStatus: PreviewEditorialStatus = viewModel.editorialStatus;

  return (
    <>
      <div className="sticky top-0 z-[60]">
        {!isEmbeddedFrame ? (
          <PreviewModeBanner
            collection={collection}
            documentId={documentId}
            title={viewModel.title}
            slug={viewModel.slug}
            editorialStatus={bannerStatus}
          />
        ) : null}
        <PreviewHeader
          serviceCategories={shell.serviceCategories}
          site={shell.site}
          siteOrigin={shell.siteOrigin}
        />
      </div>

      <div className="flex-1">
        {viewModel.kind === "pages" ? (
          <PreviewPageRenderer page={viewModel.page} shell={shell} />
        ) : viewModel.kind === "services" ? (
          <PreviewServiceRenderer
            service={viewModel.service}
            site={shell.site}
            siteOrigin={shell.siteOrigin}
            cmsOrigin={shell.cmsOrigin}
          />
        ) : (
          <PreviewBlogRenderer
            article={viewModel.article}
            relatedArticles={viewModel.relatedArticles}
            siteOrigin={shell.siteOrigin}
            cmsOrigin={shell.cmsOrigin}
          />
        )}
      </div>

      <PreviewFooter
        serviceCategories={shell.serviceCategories}
        site={shell.site}
        siteOrigin={shell.siteOrigin}
      />
    </>
  );
}
