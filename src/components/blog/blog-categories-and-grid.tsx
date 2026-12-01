"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock, Calendar, SearchX, Layers } from "lucide-react";
import { BlogArticle, BLOG_CATEGORIES, BlogCategory } from "@/data/blog";
import { LiquidGlassBadge } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { cn } from "@/lib/utils";

interface BlogCategoriesAndGridProps {
  articles: BlogArticle[];
  categories?: BlogCategory[];
}

export const BlogCategoriesAndGrid: React.FC<BlogCategoriesAndGridProps> = ({
  articles,
  categories = [...BLOG_CATEGORIES],
}) => {
  const [selectedCategory, setSelectedCategory] =
    React.useState<BlogCategory>("All Articles");

  // Filter articles based on active category
  const filteredArticles = React.useMemo(() => {
    if (selectedCategory === "All Articles") {
      return articles;
    }
    return articles.filter((article) => article.category === selectedCategory);
  }, [articles, selectedCategory]);

  // Calculate count per category
  const getCategoryCount = (category: BlogCategory) => {
    if (category === "All Articles") return articles.length;
    return articles.filter((a) => a.category === category).length;
  };

  return (
    <section aria-labelledby="all-articles-heading" className="w-full py-10 sm:py-16">
      <div className="container-fluid">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan" />
              <span className="font-mono text-xs text-cyan uppercase tracking-wider font-semibold">
                CURATED INDEX
              </span>
            </div>
            <h2
              id="all-articles-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-primary-text"
            >
              Explore All Perspectives
            </h2>
          </div>

          <div className="text-xs font-mono text-secondary-text">
            <span>Showing </span>
            <span className="text-cyan font-bold">{filteredArticles.length}</span>
            <span> of </span>
            <span className="text-primary-text font-bold">{articles.length}</span>
            <span> articles</span>
          </div>
        </div>

        {/* Category Filter Pills (Horizontal Scroll on Mobile) */}
        <div className="mb-10 sm:mb-12 overflow-x-auto pb-2 scrollbar-none">
          <div className="flex items-center gap-2 min-w-max" role="tablist" aria-label="Article categories">
            {categories.map((category) => {
              const isSelected = selectedCategory === category;
              const count = getCategoryCount(category);

              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    "px-4 py-2 rounded-full font-mono text-xs transition-all duration-200 cursor-pointer flex items-center gap-2 border select-none",
                    isSelected
                      ? "bg-cyan/15 border-cyan text-cyan shadow-[0_0_14px_rgba(12,192,253,0.22)] font-semibold"
                      : "bg-surface/50 border-white/[0.08] text-secondary-text hover:text-primary-text hover:border-white/[0.18]"
                  )}
                >
                  <span>{category}</span>
                  <span
                    className={cn(
                      "text-[10px] px-1.5 py-0.2 rounded-full",
                      isSelected
                        ? "bg-cyan/25 text-cyan font-bold"
                        : "bg-white/[0.06] text-tertiary-text"
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Empty State */}
        {filteredArticles.length === 0 ? (
          <div className="p-12 sm:p-16 rounded-2xl bg-surface/30 border border-white/[0.06] text-center max-w-xl mx-auto space-y-4">
            <div className="w-12 h-12 rounded-full bg-cyan/10 border border-cyan/20 mx-auto flex items-center justify-center text-cyan">
              <SearchX className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-primary-text">
              No Published Articles in {selectedCategory}
            </h3>
            <p className="font-body text-xs sm:text-sm text-secondary-text leading-relaxed">
              We have not yet published an article under this category. Check back soon for upcoming dispatches, or browse our other active topics.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("All Articles")}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface border border-cyan/30 text-cyan text-xs font-mono font-medium hover:bg-cyan/10 transition-colors cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>View All Articles</span>
              </button>
            </div>
          </div>
        ) : (
          /* Editorial Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredArticles.map((article, idx) => (
              <ScrollReveal
                key={article.slug}
                direction="up"
                duration={500}
                delay={idx * 80}
              >
                <article className="group h-full flex flex-col justify-between rounded-2xl bg-surface/40 border border-white/[0.06] hover:border-cyan/35 hover:bg-surface/70 transition-all duration-300 overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.35)] hover:shadow-[0_12px_32px_rgba(12,192,253,0.12)]">
                  <div>
                    {/* Cover Image Container */}
                    <Link
                      href={`/blog/${article.slug}`}
                      className="block relative aspect-16/10 w-full overflow-hidden border-b border-white/[0.06]"
                    >
                      <Image
                        src={article.coverImage}
                        alt={article.coverImageAlt}
                        fill
                        unoptimized={
                          article.coverImage.startsWith("http://") ||
                          article.coverImage.startsWith("https://")
                        }
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div
                        className="absolute inset-0 bg-gradient-to-t from-[#08090B]/60 via-transparent to-transparent pointer-events-none"
                        aria-hidden="true"
                      />

                      {/* Category Floating Badge */}
                      <div className="absolute top-3 left-3">
                        <LiquidGlassBadge variant="cyan" size="sm">
                          {article.category}
                        </LiquidGlassBadge>
                      </div>

                      {article.isDraft && (
                        <div className="absolute top-3 right-3">
                          <span className="font-mono text-[9px] text-amber-300/90 bg-amber-400/20 backdrop-blur-md border border-amber-400/30 px-2 py-0.5 rounded-full">
                            [DRAFT]
                          </span>
                        </div>
                      )}
                    </Link>

                    {/* Card Content */}
                    <div className="p-5 sm:p-6 space-y-3">
                      {/* Meta Information */}
                      <div className="flex items-center gap-3 text-xs font-mono text-secondary-text">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-tertiary-text" />
                          <span>{article.readingTime}</span>
                        </div>
                        <span aria-hidden="true">·</span>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-tertiary-text" />
                          <span>{article.publishedAtFormatted}</span>
                        </div>
                      </div>

                      {/* Title */}
                      <h3 className="font-display text-lg sm:text-xl font-bold tracking-tight text-primary-text leading-snug">
                        <Link
                          href={`/blog/${article.slug}`}
                          className="hover:text-cyan transition-colors"
                        >
                          {article.title}
                        </Link>
                      </h3>

                      {/* Excerpt */}
                      <p className="font-body text-xs sm:text-sm text-secondary-text leading-relaxed line-clamp-3">
                        {article.excerpt}
                      </p>
                    </div>
                  </div>

                  {/* Card Footer Link */}
                  <div className="p-5 sm:p-6 pt-0 border-t border-white/[0.04] mt-4 flex items-center justify-between">
                    <span className="font-mono text-xs text-tertiary-text truncate max-w-[150px]">
                      {article.author.name}
                    </span>

                    <Link
                      href={`/blog/${article.slug}`}
                      className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-cyan hover:text-cyan-hover transition-colors group/link"
                    >
                      <span>Read Article</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

