import * as React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import {
  EMPTY_DYNAMIC_SENTINEL,
  getCmsConfig,
  getPageBySlugFromSource,
  getPagesCatalogFromSource,
  getServicesCatalogFromSource,
  getSiteConfigFromSource,
  isPublishableDynamicCmsPage,
  RESERVED_STATIC_SLUGS,
} from "@/lib/cms";
import {
  buildBreadcrumbJsonLd,
  buildWebPageJsonLd,
} from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { PageAeoSummary } from "@/components/blocks/aeo-summary";
import { PageBlockRenderer } from "@/components/blocks/page-block-renderer";
import { LexicalRenderer } from "@/components/blog/lexical-renderer";

export const dynamicParams = false;

interface DynamicPageParams {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  const { pages } = await getPagesCatalogFromSource({ depth: 0 });
  const dynamicSlugs = pages
    .filter(isPublishableDynamicCmsPage)
    .map((page) => ({ slug: page.slug }));

  // Next.js 15 static export requires generateStaticParams() to yield at least one entry;
  // when no extra dynamic pages are published yet, this sentinel resolves to notFound()
  // and emits zero public HTML files in `out/`.
  return dynamicSlugs.length > 0 ? dynamicSlugs : [{ slug: EMPTY_DYNAMIC_SENTINEL }];
}

export async function generateMetadata({
  params,
}: DynamicPageParams): Promise<Metadata> {
  const { slug } = await params;
  if (
    slug === EMPTY_DYNAMIC_SENTINEL ||
    RESERVED_STATIC_SLUGS.has(slug.trim().toLowerCase())
  ) {
    notFound();
  }

  const [{ page }, { config: siteConfig }] = await Promise.all([
    getPageBySlugFromSource(slug, { depth: 1 }),
    getSiteConfigFromSource(),
  ]);

  if (!page || !page.isPublished) {
    notFound();
  }

  const { cmsOrigin } = getCmsConfig();
  return buildPageMetadata(page, siteConfig, {
    pathname: `/${page.slug}`,
    cmsOrigin,
    fallbackTitle: `${page.title} — ${siteConfig.name}`,
    fallbackDescription: page.summary || siteConfig.description,
  });
}

export default async function DynamicCmsPage({ params }: DynamicPageParams) {
  const { slug } = await params;
  if (
    slug === EMPTY_DYNAMIC_SENTINEL ||
    RESERVED_STATIC_SLUGS.has(slug.trim().toLowerCase())
  ) {
    notFound();
  }

  const [{ page }, { config: siteConfig }, servicesCatalog] = await Promise.all([
    getPageBySlugFromSource(slug, { depth: 1 }),
    getSiteConfigFromSource(),
    getServicesCatalogFromSource(),
  ]);

  if (!page || !page.isPublished) {
    notFound();
  }

  const { cmsOrigin } = getCmsConfig();
  const firstHeroIndex = page.sections.findIndex(
    (block) => block.blockType === "heroSection"
  );
  const leadingHeroBlock =
    firstHeroIndex >= 0 ? page.sections[firstHeroIndex] : null;
  const bodySections =
    firstHeroIndex >= 0
      ? page.sections.filter((_, idx) => idx !== firstHeroIndex)
      : page.sections;

  const webPageJsonLd = buildWebPageJsonLd({
    pathname: `/${page.slug}`,
    canonicalOverride: page.seoMeta?.canonicalUrl,
    name: page.seoMeta?.seoTitle || page.title,
    description: page.seoMeta?.metaDescription || page.summary || siteConfig.description,
    datePublished: page.publishedAt,
    dateModified: page.updatedAt,
    hasBreadcrumb: !leadingHeroBlock,
  });
  const breadcrumbJsonLd = !leadingHeroBlock
    ? buildBreadcrumbJsonLd(
        [
          { name: "Home", path: "/" },
          { name: page.title, path: `/${page.slug}` },
        ],
        `/${page.slug}`
      )
    : null;

  return (
    <main className="relative min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }}
      />
      {breadcrumbJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
      )}

      {leadingHeroBlock ? (
        <PageBlockRenderer
          block={leadingHeroBlock}
          site={siteConfig}
          cmsOrigin={cmsOrigin}
          services={servicesCatalog.services}
        />
      ) : (
        <section className="w-full bg-[#08090B] pt-28 sm:pt-36 pb-10 sm:pb-14">
          <div className="container-fluid max-w-5xl space-y-6">
            <nav aria-label="Breadcrumb">
              <ol className="flex items-center gap-2 font-mono text-xs text-secondary-text">
                <li>
                  <Link href="/" className="hover:text-cyan transition-colors">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="w-3.5 h-3.5 text-tertiary-text" />
                </li>
                <li className="text-cyan font-medium" aria-current="page">
                  {page.title}
                </li>
              </ol>
            </nav>

            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-primary-text leading-[1.06]">
              {page.title}
            </h1>

            {page.summary ? (
              <p className="font-body text-secondary-text text-base sm:text-lg lg:text-xl leading-relaxed max-w-3xl">
                {page.summary}
              </p>
            ) : null}
          </div>
        </section>
      )}

      <PageAeoSummary aeo={page.aeo} maxWidthClass="max-w-5xl" />

      {bodySections.map((block, idx) => {
        const key = block.id ?? `${block.blockType}-${idx}`;
        return (
          <div key={key} className="content-deferred">
            <PageBlockRenderer
              block={block}
              site={siteConfig}
              cmsOrigin={cmsOrigin}
              services={servicesCatalog.services}
            />
          </div>
        );
      })}

      {page.contentLexical ? (
        <section className="w-full bg-[#08090B] py-12 sm:py-16 border-t border-border-subtle/50">
          <div className="container-fluid max-w-4xl">
            <LexicalRenderer
              content={page.contentLexical}
              cmsOrigin={cmsOrigin}
              className="space-y-6 text-secondary-text font-body text-sm sm:text-base leading-relaxed"
            />
          </div>
        </section>
      ) : null}
    </main>
  );
}
