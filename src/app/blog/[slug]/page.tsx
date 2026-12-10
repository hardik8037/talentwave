import * as React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getBlogCatalogFromSource,
  getBlogPostBySlugFromSource,
  getCmsConfig,
  getPublicCmsOrigin,
  getRelatedArticlesFromList,
  getSiteConfigFromSource,
} from "@/lib/cms";
import { buildBlogPostMetadata } from "@/lib/seo/metadata";
import {
  buildBlogPostingJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqPageJsonLd,
  buildWebPageJsonLd,
} from "@/lib/seo/jsonld";
import { ArticleHeader } from "@/components/blog/article-header";
import { ArticleContent } from "@/components/blog/article-content";
import { ArticleRelated } from "@/components/blog/article-related";
import { BlogNewsletter } from "@/components/blog/blog-newsletter";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const { articles } = await getBlogCatalogFromSource();
  return articles.map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [article, { config: siteConfig }] = await Promise.all([
    getBlogPostBySlugFromSource(slug),
    getSiteConfigFromSource(),
  ]);

  if (!article || !article.isPublished) {
    return {
      title: `Article Not Found — ${siteConfig.name}`,
      description: "The requested article could not be found.",
      robots: { index: false, follow: false },
    };
  }

  return buildBlogPostMetadata(
    article,
    siteConfig,
    getCmsConfig().cmsOrigin
  );
}

export default async function BlogArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const [article, catalog, { config: siteConfig }] = await Promise.all([
    getBlogPostBySlugFromSource(slug),
    getBlogCatalogFromSource(),
    getSiteConfigFromSource(),
  ]);

  // Return 404 for invalid or unpublished articles
  if (!article || !article.isPublished) {
    notFound();
  }

  const relatedArticles = getRelatedArticlesFromList(
    catalog.articles,
    article.slug,
    article.relatedSlugs,
    2
  );

  const blogPostingJsonLd = buildBlogPostingJsonLd({
    article,
    siteConfig,
  });
  const blogWebPageJsonLd = buildWebPageJsonLd({
    pathname: `/blog/${article.slug}`,
    canonicalOverride: article.seoMeta?.canonicalUrl,
    name: article.seoMeta?.seoTitle || `${article.title} — ${siteConfig.name}`,
    description: article.seoMeta?.metaDescription || article.excerpt,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    hasBreadcrumb: true,
    mainEntity: {
      "@id": String(blogPostingJsonLd["@id"]),
    },
  });
  const faqPageJsonLd = buildFaqPageJsonLd(article.faqs);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(
    [
      { name: "Home", path: "/" },
      { name: "Blog", path: "/blog" },
      { name: article.title, path: `/blog/${article.slug}` },
    ],
    `/blog/${article.slug}`
  );

  return (
    <main className="relative min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white overflow-x-hidden">
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogWebPageJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingJsonLd) }}
      />
      {breadcrumbJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(breadcrumbJsonLd),
          }}
        />
      )}
      {faqPageJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageJsonLd) }}
        />
      )}

      {/* 01. ARTICLE EDITORIAL HEADER */}
      <ArticleHeader article={article} />

      {/* 02. MAIN CONTENT WITH STICKY TOC */}
      <ArticleContent article={article} cmsOrigin={getPublicCmsOrigin()} />

      {/* 03. RELATED PERSPECTIVES */}
      <ArticleRelated relatedArticles={relatedArticles} />

      {/* 04. NEWSLETTER CTA */}
      <BlogNewsletter />
    </main>
  );
}
