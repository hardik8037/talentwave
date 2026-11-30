import * as React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAllPublishedArticles,
  getArticleBySlug,
  getRelatedArticles,
} from "@/data/blog";
import { ArticleHeader } from "@/components/blog/article-header";
import { ArticleContent } from "@/components/blog/article-content";
import { ArticleRelated } from "@/components/blog/article-related";
import { BlogNewsletter } from "@/components/blog/blog-newsletter";
import { siteConfig } from "@/config/site";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export function generateStaticParams() {
  return getAllPublishedArticles().map((article) => ({
    slug: article.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article || !article.isPublished) {
    return {
      title: "Article Not Found — Talentwave Digital",
      description: "The requested article could not be found.",
    };
  }

  const canonicalUrl = `https://talentwavedigital.com/blog/${article.slug}`;

  return {
    title: `${article.title} — Talentwave Digital`,
    description: article.excerpt,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: article.title,
      description: article.excerpt,
      url: canonicalUrl,
      siteName: siteConfig.name,
      locale: "en_US",
      type: "article",
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt || article.publishedAt,
      authors: [article.author.name],
      tags: [article.category, "Digital Marketing", "Talentwave Digital"],
      images: [
        {
          url: article.coverImage,
          alt: article.coverImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.excerpt,
      images: [article.coverImage],
    },
  };
}

export default async function BlogArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  // Return 404 for invalid or unpublished articles
  if (!article || !article.isPublished) {
    notFound();
  }

  const relatedArticles = getRelatedArticles(article.slug, 2);

  // JSON-LD Article Schema
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    image: `https://talentwavedigital.com${article.coverImage}`,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    author: {
      "@type": "Organization",
      name: article.author.name,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://talentwavedigital.com/blog/${article.slug}`,
    },
  };

  return (
    <main className="relative min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white overflow-x-hidden">
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      {/* 01. ARTICLE EDITORIAL HEADER */}
      <ArticleHeader article={article} />

      {/* 02. MAIN CONTENT WITH STICKY TOC */}
      <ArticleContent article={article} />

      {/* 03. RELATED PERSPECTIVES */}
      <ArticleRelated relatedArticles={relatedArticles} />

      {/* 04. NEWSLETTER CTA */}
      <BlogNewsletter />
    </main>
  );
}
