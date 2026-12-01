import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock } from "lucide-react";
import { BlogArticle } from "@/data/blog";
import { LiquidGlassBadge } from "@/components/ui/liquid-glass";

interface ArticleRelatedProps {
  relatedArticles: BlogArticle[];
}

export const ArticleRelated: React.FC<ArticleRelatedProps> = ({ relatedArticles }) => {
  if (relatedArticles.length === 0) return null;

  return (
    <section aria-labelledby="related-articles-heading" className="w-full py-12 sm:py-16 border-t border-border-subtle/40 bg-[#08090B]">
      <div className="container-fluid max-w-5xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <span className="font-mono text-xs text-cyan uppercase tracking-wider block font-semibold mb-1">
              CONTINUE READING
            </span>
            <h2 id="related-articles-heading" className="font-display text-2xl sm:text-3xl font-bold text-primary-text">
              Related Perspectives
            </h2>
          </div>

          <Link
            href="/blog"
            className="font-mono text-xs text-cyan hover:underline hidden sm:inline-flex items-center gap-1"
          >
            <span>All articles</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {relatedArticles.map((article) => (
            <article
              key={article.slug}
              className="group rounded-2xl bg-surface/40 border border-white/[0.06] hover:border-cyan/35 hover:bg-surface/70 transition-all duration-300 overflow-hidden flex flex-col justify-between"
            >
              <div>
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
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#08090B]/60 via-transparent to-transparent pointer-events-none"
                    aria-hidden="true"
                  />
                  <div className="absolute top-3 left-3">
                    <LiquidGlassBadge variant="cyan" size="sm">
                      {article.category}
                    </LiquidGlassBadge>
                  </div>
                </Link>

                <div className="p-5 sm:p-6 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-mono text-secondary-text">
                    <Clock className="w-3 h-3 text-tertiary-text" />
                    <span>{article.readingTime}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.publishedAtFormatted}</span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-primary-text group-hover:text-cyan transition-colors leading-snug">
                    <Link href={`/blog/${article.slug}`}>
                      {article.title}
                    </Link>
                  </h3>

                  <p className="font-body text-xs text-secondary-text line-clamp-2 leading-relaxed">
                    {article.excerpt}
                  </p>
                </div>
              </div>

              <div className="p-5 sm:p-6 pt-0 border-t border-white/[0.04] mt-2 flex items-center justify-between">
                <span className="font-mono text-xs text-tertiary-text">
                  {article.author.name}
                </span>

                <Link
                  href={`/blog/${article.slug}`}
                  className="inline-flex items-center gap-1 font-mono text-xs font-medium text-cyan hover:text-cyan-hover"
                >
                  <span>Read Article</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

