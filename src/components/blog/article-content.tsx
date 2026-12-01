"use client";

import * as React from "react";
import Image from "next/image";
import {
  Check,
  Quote,
  Sparkles,
  BookOpen,
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import type { BlogArticle } from "@/data/blog";
import type { CmsMappedBlogArticle } from "@/lib/cms";
import { LexicalRenderer } from "@/components/blog/lexical-renderer";
import { LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

interface ArticleContentProps {
  article: BlogArticle | CmsMappedBlogArticle;
  cmsOrigin?: string;
}

export const ArticleContent: React.FC<ArticleContentProps> = ({
  article,
  cmsOrigin,
}) => {
  const [activeSectionId, setActiveSectionId] = React.useState<string>(
    article.tableOfContents[0]?.id || ""
  );

  // Track active section on scroll across both TOC anchors and legacy sections
  React.useEffect(() => {
    const anchorIds =
      article.tableOfContents.length > 0
        ? article.tableOfContents.map((item) => item.id)
        : article.sections.map((section) => section.id);

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200;

      for (let i = anchorIds.length - 1; i >= 0; i--) {
        const id = anchorIds[i];
        const element = document.getElementById(id);
        if (element && element.offsetTop <= scrollPosition) {
          setActiveSectionId(id);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [article.tableOfContents, article.sections]);

  const hasLexicalContent =
    "lexicalContent" in article &&
    Boolean(article.lexicalContent?.root?.children?.length);
  const articleFaqs = (article.faqs ?? []).filter(
    (faq) => faq.question.trim().length > 0 && faq.answer.trim().length > 0
  );

  return (
    <article className="w-full py-10 sm:py-16">
      <div className="container-fluid max-w-5xl">
        {/* Cover Image */}
        <ScrollReveal direction="up" duration={700}>
          <div className="relative aspect-16/9 w-full rounded-2xl overflow-hidden border border-white/[0.08] mb-12 sm:mb-16">
            <Image
              src={article.coverImage}
              alt={article.coverImageAlt}
              fill
              unoptimized={
                article.coverImage.startsWith("http://") ||
                article.coverImage.startsWith("https://")
              }
              sizes="(max-width: 1024px) 100vw, 1000px"
              className="object-cover"
              priority
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#08090B]/60 via-transparent to-transparent pointer-events-none"
              aria-hidden="true"
            />
          </div>
        </ScrollReveal>

        {/* 12-Column Editorial Grid: 4 Cols Table of Contents + 8 Cols Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Sticky Sidebar: Table of Contents (4 Cols) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-6 order-2 lg:order-1">
            {article.tableOfContents.length > 0 && (
              <LiquidGlassPanel
                variant="default"
                intensity="low"
                className="p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-center gap-2 pb-2.5 border-b border-white/[0.08]">
                  <BookOpen className="w-3.5 h-3.5 text-cyan" />
                  <span className="font-mono text-xs text-primary-text font-bold uppercase tracking-wider">
                    Table of Contents
                  </span>
                </div>

                <nav aria-label="Table of contents">
                  <ul className="space-y-1.5 font-mono text-xs">
                    {article.tableOfContents.map((item, idx) => {
                      const isActive = activeSectionId === item.id;
                      return (
                        <li key={item.id}>
                          <a
                            href={`#${item.id}`}
                            className={`group flex items-start gap-2.5 p-2 rounded-lg transition-all ${
                              isActive
                                ? "text-cyan bg-cyan/10 font-medium"
                                : "text-secondary-text hover:text-primary-text hover:bg-white/[0.04]"
                            }`}
                          >
                            <span className="text-[10px] text-tertiary-text shrink-0 mt-0.5 group-hover:text-cyan">
                              0{idx + 1}
                            </span>
                            <span className="leading-snug">{item.label}</span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </LiquidGlassPanel>
            )}

            {/* Quick Context / Perspective Card */}
            <div className="p-5 rounded-xl bg-surface/30 border border-white/[0.06] text-xs font-mono text-secondary-text space-y-2.5">
              <span className="text-cyan font-bold tracking-wider uppercase block">
                Editorial Note
              </span>
              <p className="leading-relaxed">
                This analysis reflects Talentwave Digital&apos;s architectural frameworks for scalable brand and acquisition growth.
              </p>
            </div>
          </aside>

          {/* Main Article Content (8 Cols) */}
          <div className="lg:col-span-8 space-y-10 order-1 lg:order-2">
            {hasLexicalContent ? (
              <LexicalRenderer
                content={
                  (article as CmsMappedBlogArticle).lexicalContent ?? null
                }
                cmsOrigin={cmsOrigin}
                showExecutiveSummaryCard={true}
              />
            ) : (
              <>
                {/* Introduction Editorial Lead */}
                <div className="p-6 sm:p-8 rounded-2xl bg-surface/30 border border-cyan/20 relative overflow-hidden">
                  <div
                    className="absolute top-0 right-0 w-32 h-32 bg-cyan/5 rounded-full blur-2xl pointer-events-none"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs text-cyan uppercase tracking-wider block mb-2 font-semibold">
                    EXECUTIVE SUMMARY
                  </span>
                  <p className="font-body text-base sm:text-lg text-primary-text leading-relaxed">
                    {article.introduction}
                  </p>
                </div>

                {/* Structured Sections */}
                {article.sections.map((section, idx) => (
                  <section
                    key={section.id}
                    id={section.id}
                    className="space-y-6 pt-4 scroll-mt-28"
                  >
                    {/* Heading Hierarchy */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 font-mono text-xs text-cyan">
                        <span>SECTION 0{idx + 1}</span>
                        <ChevronRight className="w-3 h-3 text-tertiary-text" />
                      </div>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-primary-text tracking-tight">
                        {section.heading}
                      </h2>
                    </div>

                    {/* Paragraphs */}
                    <div className="space-y-4">
                      {section.paragraphs.map((para, pIdx) => (
                        <p
                          key={pIdx}
                          className="font-body text-secondary-text text-base sm:text-lg leading-relaxed"
                        >
                          {para}
                        </p>
                      ))}
                    </div>

                    {/* Key Takeaway Callout */}
                    {section.keyTakeaway && (
                      <LiquidGlassPanel
                        variant="cyan"
                        glow={true}
                        intensity="low"
                        className="p-5 sm:p-6 my-6 border-l-2 border-l-cyan"
                      >
                        <div className="flex items-start gap-3">
                          <Sparkles className="w-4 h-4 text-cyan shrink-0 mt-0.5" />
                          <div>
                            <span className="font-mono text-[11px] text-cyan font-bold tracking-wider uppercase block mb-1">
                              Strategic Takeaway
                            </span>
                            <p className="font-body text-sm sm:text-base text-primary-text leading-relaxed">
                              {section.keyTakeaway}
                            </p>
                          </div>
                        </div>
                      </LiquidGlassPanel>
                    )}

                    {/* Editorial Quote */}
                    {section.quote && (
                      <blockquote className="my-8 pl-6 border-l-2 border-cyan/40 italic font-editorial text-xl sm:text-2xl text-cyan/90 leading-snug">
                        <div className="flex items-start gap-3">
                          <Quote className="w-5 h-5 text-cyan shrink-0 not-italic opacity-60" />
                          <p>&ldquo;{section.quote}&rdquo;</p>
                        </div>
                      </blockquote>
                    )}

                    {/* Bullet Points */}
                    {section.bulletPoints && section.bulletPoints.length > 0 && (
                      <div className="p-5 rounded-xl bg-surface/40 border border-white/[0.06] my-6 space-y-3">
                        <span className="font-mono text-xs text-secondary-text uppercase tracking-wider block font-semibold">
                          Actionable Framework Focus
                        </span>
                        <ul className="space-y-2.5">
                          {section.bulletPoints.map((point, ptIdx) => (
                            <li
                              key={ptIdx}
                              className="flex items-start gap-3 text-xs sm:text-sm font-mono text-primary-text"
                            >
                              <span className="w-4 h-4 rounded-full bg-cyan/15 border border-cyan/30 flex items-center justify-center text-cyan shrink-0 mt-0.5">
                                <Check className="w-2.5 h-2.5" />
                              </span>
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </section>
                ))}
              </>
            )}

            {/* Article FAQs (rendered visibly only when entries exist, paired with FAQPage JSON-LD) */}
            {articleFaqs.length > 0 && (
              <section
                id="article-faqs"
                aria-labelledby="article-faqs-heading"
                className="space-y-5 pt-6 border-t border-white/[0.08] scroll-mt-28"
              >
                <div className="space-y-2">
                  <span className="font-mono text-xs text-cyan uppercase tracking-wider block font-semibold">
                    FREQUENT QUESTIONS
                  </span>
                  <h2
                    id="article-faqs-heading"
                    className="font-display text-2xl sm:text-3xl font-bold text-primary-text tracking-tight"
                  >
                    Frequently Asked Questions
                  </h2>
                </div>

                <div className="space-y-3">
                  {articleFaqs.map((faq) => (
                    <LiquidGlassPanel
                      key={faq.question}
                      variant="default"
                      className="p-0 overflow-hidden"
                    >
                      <details
                        className="liquid-accordion group w-full"
                        name={`blog-faq-${article.slug}`}
                      >
                        <summary className="flex items-center justify-between gap-4 p-5 sm:p-6 cursor-pointer list-none select-none hover:bg-surface/40 transition-colors">
                          <span className="font-display text-base sm:text-lg font-bold text-primary-text group-hover:text-cyan transition-colors text-left leading-snug">
                            {faq.question}
                          </span>
                          <div className="w-7 h-7 rounded-full border border-white/10 bg-[#08090B]/60 flex items-center justify-center shrink-0 text-secondary-text group-hover:text-cyan group-hover:border-cyan/30 transition-all">
                            <ChevronDown className="w-4 h-4 transition-transform duration-200 group-open:rotate-180 group-open:text-cyan" />
                          </div>
                        </summary>
                        <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-1">
                          <p className="font-body text-secondary-text text-sm sm:text-[15px] leading-relaxed border-t border-white/[0.06] pt-3">
                            {faq.answer}
                          </p>
                        </div>
                      </details>
                    </LiquidGlassPanel>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
