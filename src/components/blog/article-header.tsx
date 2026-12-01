"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronRight, ArrowLeft, Clock, Calendar, RefreshCw } from "lucide-react";
import { BlogArticle } from "@/data/blog";
import { LiquidGlassBadge } from "@/components/ui/liquid-glass";
import { ArticleShare } from "@/components/blog/article-share";
import { sanitizeLexicalHref } from "@/components/blog/lexical-renderer";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

interface ArticleHeaderProps {
  article: BlogArticle;
}

export const ArticleHeader: React.FC<ArticleHeaderProps> = ({ article }) => {
  const safeAuthorProfileUrl = sanitizeLexicalHref(article.author.profileUrl);
  return (
    <header className="relative w-full pt-28 sm:pt-36 pb-10 sm:pb-14 border-b border-border-subtle/40 bg-[#08090B] overflow-hidden">
      {/* Background Ambience */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[500px] pointer-events-none -z-10 opacity-50"
        style={{
          background:
            "radial-gradient(ellipse 65% 55% at 50% 45%, rgba(12,192,253,0.10) 0%, rgba(59,10,107,0.05) 50%, transparent 80%)",
        }}
        aria-hidden="true"
      />

      <div className="container-fluid relative z-10 max-w-5xl">
        {/* Navigation Bar: Back Link & Breadcrumb */}
        <ScrollReveal direction="down" duration={500} distance={12}>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 font-mono text-xs text-cyan hover:underline transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to all articles</span>
            </Link>

            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-2 font-mono text-xs text-secondary-text">
                <li>
                  <Link href="/" className="hover:text-cyan transition-colors">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="w-3.5 h-3.5 text-tertiary-text" />
                </li>
                <li>
                  <Link href="/blog" className="hover:text-cyan transition-colors">
                    Blog
                  </Link>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="w-3.5 h-3.5 text-tertiary-text" />
                </li>
                <li className="text-cyan font-medium truncate max-w-[200px]" aria-current="page">
                  {article.category}
                </li>
              </ol>
            </nav>
          </div>
        </ScrollReveal>

        {/* Article Headline & Metadata */}
        <ScrollReveal direction="up" duration={700} delay={100} className="space-y-6">
          {/* Metadata Badges */}
          <div className="flex flex-wrap items-center gap-3">
            <LiquidGlassBadge variant="cyan" size="sm">
              {article.category}
            </LiquidGlassBadge>

            {article.isDraft && (
              <span className="font-mono text-[10px] text-amber-300/90 bg-amber-400/10 border border-amber-400/20 px-2.5 py-0.5 rounded-full">
                [EDITORIAL DRAFT]
              </span>
            )}

            <div className="flex items-center gap-1.5 text-xs font-mono text-secondary-text">
              <Clock className="w-3.5 h-3.5 text-tertiary-text" />
              <span>{article.readingTime}</span>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-mono text-secondary-text">
              <Calendar className="w-3.5 h-3.5 text-tertiary-text" />
              <span>{article.publishedAtFormatted}</span>
            </div>

            {article.updatedAtFormatted && (
              <div className="flex items-center gap-1.5 text-xs font-mono text-tertiary-text">
                <RefreshCw className="w-3 h-3" />
                <span>Updated: {article.updatedAtFormatted}</span>
              </div>
            )}
          </div>

          {/* Monumental Headline */}
          <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-primary-text leading-[1.08]">
            {article.title}
          </h1>

          {/* Excerpt Lead */}
          <p className="font-body text-secondary-text text-base sm:text-xl leading-relaxed max-w-3xl">
            {article.excerpt}
          </p>

          {/* Author Byline & Social Sharing Row */}
          <div className="pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3 max-w-2xl">
              {article.author.image ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={article.author.image}
                  alt={article.author.imageAlt ?? article.author.name}
                  className="w-10 h-10 rounded-full object-cover border border-cyan/30 shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-cyan/15 border border-cyan/30 flex items-center justify-center font-display font-bold text-cyan text-sm shrink-0">
                  {article.author.name.charAt(0)}
                </div>
              )}
              <div className="text-xs font-mono space-y-0.5">
                {safeAuthorProfileUrl ? (
                  <Link
                    href={safeAuthorProfileUrl}
                    className="text-primary-text hover:text-cyan transition-colors font-medium block"
                  >
                    {article.author.name}
                  </Link>
                ) : (
                  <span className="text-primary-text font-medium block">
                    {article.author.name}
                  </span>
                )}
                {article.author.role && (
                  <span className="text-secondary-text block">
                    {article.author.role}
                  </span>
                )}
                {article.author.bio && (
                  <p className="font-body text-xs text-tertiary-text leading-relaxed pt-1">
                    {article.author.bio}
                  </p>
                )}
              </div>
            </div>

            <ArticleShare title={article.title} slug={article.slug} />
          </div>
        </ScrollReveal>
      </div>
    </header>
  );
};
