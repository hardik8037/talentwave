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

  return (
    <main className="relative min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white overflow-x-hidden">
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
