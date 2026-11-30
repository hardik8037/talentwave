import * as React from "react";
import type { Metadata } from "next";
import { BlogHero } from "@/components/blog/blog-hero";
import { BlogFeatured } from "@/components/blog/blog-featured";
import { BlogCategoriesAndGrid } from "@/components/blog/blog-categories-and-grid";
import { BlogNewsletter } from "@/components/blog/blog-newsletter";
import { getAllPublishedArticles, getFeaturedArticle } from "@/data/blog";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Blog & Perspectives — Talentwave Digital | Digital Growth Insights",
  description:
    "Explore practical insights, strategies and perspectives on digital marketing, creative thinking, technology and business growth from Talentwave Digital.",
  alternates: {
    canonical: "https://talentwavedigital.com/blog",
  },
  openGraph: {
    title: "Blog & Perspectives — Talentwave Digital | Digital Growth Insights",
    description:
      "Explore practical insights, strategies and perspectives on digital marketing, creative thinking, technology and business growth from Talentwave Digital.",
    url: "https://talentwavedigital.com/blog",
    siteName: siteConfig.name,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog & Perspectives — Talentwave Digital | Digital Growth Insights",
    description:
      "Explore practical insights, strategies and perspectives on digital marketing, creative thinking, technology and business growth from Talentwave Digital.",
  },
};

export default function BlogIndexPage() {
  const publishedArticles = getAllPublishedArticles();
  const featuredArticle = getFeaturedArticle();

  return (
    <main className="relative min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white overflow-x-hidden">
      {/* 01. BLOG HERO */}
      <BlogHero />

      {/* 02. FEATURED ARTICLE AREA */}
      {featuredArticle && <BlogFeatured article={featuredArticle} />}

      {/* 03 & 04. CATEGORIES FILTER & ARTICLE GRID */}
      <BlogCategoriesAndGrid articles={publishedArticles} />

      {/* 05. NEWSLETTER CTA */}
      <BlogNewsletter />
    </main>
  );
}
