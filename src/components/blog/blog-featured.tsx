"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock, Calendar } from "lucide-react";
import { BlogArticle } from "@/data/blog";
import { LiquidGlassPanel, LiquidGlassBadge } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

interface BlogFeaturedProps {
  article: BlogArticle;
}

export const BlogFeatured: React.FC<BlogFeaturedProps> = ({ article }) => {
  return (
    <section aria-labelledby="featured-article-heading" className="w-full py-12 sm:py-16">
      <div className="container-fluid">
        <ScrollReveal direction="up" duration={700}>
          <div className="flex items-center gap-2 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan" />
            <span className="font-mono text-xs text-cyan uppercase tracking-wider font-semibold">
              FEATURED PERSPECTIVE
            </span>
          </div>

          {/* Featured Article Card */}
          <LiquidGlassPanel
            variant="default"
            glow={true}
            intensity="medium"
            className="p-6 sm:p-8 lg:p-10 overflow-hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Cover Image (6 Cols) */}
              <div className="lg:col-span-6 overflow-hidden rounded-xl border border-white/[0.08] relative group">
                <Link href={`/blog/${article.slug}`} className="block relative aspect-16/10 sm:aspect-16/9 w-full overflow-hidden">
                  <Image
                    src={article.coverImage}
                    alt={article.coverImageAlt}
                    fill
                    unoptimized={
                      article.coverImage.startsWith("http://") ||
                      article.coverImage.startsWith("https://")
                    }
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    priority
                  />
                  {/* Subtle inner dark gradient for depth */}
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#08090B]/60 via-transparent to-transparent pointer-events-none"
                    aria-hidden="true"
                  />
                </Link>
              </div>

              {/* Content Narrative (6 Cols) */}
              <div className="lg:col-span-6 space-y-5">
                {/* Meta Badges */}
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

                  <div className="hidden sm:flex items-center gap-1.5 text-xs font-mono text-secondary-text">
                    <Calendar className="w-3.5 h-3.5 text-tertiary-text" />
                    <span>{article.publishedAtFormatted}</span>
                  </div>
                </div>

                {/* Article Title */}
                <h2
                  id="featured-article-heading"
                  className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-primary-text leading-snug"
                >
                  <Link
                    href={`/blog/${article.slug}`}
                    className="hover:text-cyan transition-colors"
                  >
                    {article.title}
                  </Link>
                </h2>

                {/* Short Excerpt */}
                <p className="font-body text-secondary-text text-sm sm:text-base leading-relaxed line-clamp-3">
                  {article.excerpt}
                </p>

                {/* Author & CTA */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08]">
                  <div className="text-xs font-mono">
                    <span className="text-secondary-text block">Authored by</span>
                    <span className="text-primary-text font-medium">{article.author.name}</span>
                  </div>

                  <Link
                    href={`/blog/${article.slug}`}
                    className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan text-[#08090B] font-display text-xs font-bold hover:bg-cyan-hover transition-colors shadow-[0_0_18px_rgba(12,192,253,0.25)]"
                  >
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </div>
          </LiquidGlassPanel>
        </ScrollReveal>
      </div>
    </section>
  );
};
