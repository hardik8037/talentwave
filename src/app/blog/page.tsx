import * as React from "react";
import type { Metadata } from "next";
import { BlogHero } from "@/components/blog/blog-hero";
import { BlogFeatured } from "@/components/blog/blog-featured";
import { BlogCategoriesAndGrid } from "@/components/blog/blog-categories-and-grid";
import { BlogNewsletter } from "@/components/blog/blog-newsletter";
import {
  findPageBlock,
  getBlogCatalogFromSource,
  getCmsConfig,
  getPageBySlugFromSource,
  getSiteConfigFromSource,
} from "@/lib/cms";
import {
  buildBreadcrumbJsonLd,
  buildWebPageJsonLd,
} from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

const BLOG_FALLBACK_TITLE =
  "Blog & Perspectives — Talentwave Digital | Digital Growth Insights";
const BLOG_FALLBACK_DESCRIPTION =
  "Explore practical insights, strategies and perspectives on digital marketing, creative thinking, technology and business growth from Talentwave Digital.";

export async function generateMetadata(): Promise<Metadata> {
  const [{ page }, { config: siteConfig }] = await Promise.all([
    getPageBySlugFromSource("blog"),
    getSiteConfigFromSource(),
  ]);
  const { cmsOrigin } = getCmsConfig();

  return buildPageMetadata(page, siteConfig, {
    pathname: "/blog",
    cmsOrigin,
    fallbackTitle: BLOG_FALLBACK_TITLE,
    fallbackDescription: BLOG_FALLBACK_DESCRIPTION,
  });
}

export default async function BlogIndexPage() {
  const [{ articles, featuredArticle, filterLabels }, { page }] =
    await Promise.all([
      getBlogCatalogFromSource(),
      getPageBySlugFromSource("blog"),
    ]);

  const heroSection = findPageBlock(page, "heroSection");
  const newsletterSection = findPageBlock(page, "newsletterSection");

  const blogCollectionJsonLd = buildWebPageJsonLd({
    pageType: "CollectionPage",
    pathname: "/blog",
    canonicalOverride: page?.seoMeta?.canonicalUrl,
    name: page?.seoMeta?.seoTitle || BLOG_FALLBACK_TITLE,
    description:
      page?.seoMeta?.metaDescription ||
      page?.summary ||
      BLOG_FALLBACK_DESCRIPTION,
    datePublished: page?.publishedAt,
    dateModified: page?.updatedAt,
    hasBreadcrumb: true,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: articles.length,
      itemListElement: articles.map((article, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: article.title,
        url: `https://talentwavedigital.com/blog/${article.slug}`,
      })),
    },
  });
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(
    [
      { name: "Home", path: "/" },
      { name: "Blog", path: "/blog" },
    ],
    "/blog"
  );

  return (
    <main className="relative min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogCollectionJsonLd) }}
      />
      {breadcrumbJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
      )}
      {/* 01. BLOG HERO */}
      <BlogHero section={heroSection} />

      {/* 02. FEATURED ARTICLE AREA */}
      {featuredArticle && <BlogFeatured article={featuredArticle} />}

      {/* 03 & 04. CATEGORIES FILTER & ARTICLE GRID */}
      <BlogCategoriesAndGrid articles={articles} categories={filterLabels} />

      {/* 05. NEWSLETTER CTA */}
      <BlogNewsletter section={newsletterSection} />
    </main>
  );
}
