"use client";

import * as React from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronRight,
  Clock,
  RefreshCw,
} from "lucide-react";

import {
  sanitizePreviewHref,
  type PreviewBlogArticle,
} from "@/lib/preview/mappers";
import { PreviewLexicalRenderer } from "./PreviewLexicalRenderer";
import { PreviewAeoSummary } from "./PreviewPageBlocks";
import {
  LiquidGlassBadge,
  LiquidGlassPanel,
  PreviewSiteLink,
  cn,
} from "./PreviewPrimitives";

export function PreviewBlogRenderer({
  article,
  relatedArticles,
  siteOrigin,
  cmsOrigin,
}: {
  article: PreviewBlogArticle;
  relatedArticles: PreviewBlogArticle[];
  siteOrigin: string;
  cmsOrigin: string;
}) {
  const [activeSectionId, setActiveSectionId] = React.useState<string>(
    article.tableOfContents[0]?.id || "",
  );
  const safeAuthorProfileUrl = sanitizePreviewHref(article.author.profileUrl);
  const articleFaqs = article.faqs.filter(
    (faq) => faq.question.trim().length > 0 && faq.answer.trim().length > 0,
  );

  React.useEffect(() => {
    const anchorIds = article.tableOfContents.map((item) => item.id);
    if (anchorIds.length === 0) {
      return;
    }

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 220;
      for (let i = anchorIds.length - 1; i >= 0; i--) {
        const id = anchorIds[i];
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSectionId(id);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [article.tableOfContents]);

  return (
    <main
      id="main-content"
      className="relative min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white overflow-x-hidden"
    >
      {/* 01. ARTICLE EDITORIAL HEADER */}
      <header className="relative w-full pt-16 sm:pt-24 pb-10 sm:pb-14 border-b border-border-subtle/40 bg-[#08090B] overflow-hidden">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[500px] pointer-events-none -z-10 opacity-50"
          style={{
            background:
              "radial-gradient(ellipse 65% 55% at 50% 45%, rgba(12,192,253,0.10) 0%, rgba(59,10,107,0.05) 50%, transparent 80%)",
          }}
          aria-hidden="true"
        />

        <div className="container-fluid relative z-10 max-w-5xl">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <PreviewSiteLink
              href="/blog"
              siteOrigin={siteOrigin}
              className="inline-flex items-center gap-2 font-mono text-xs text-cyan hover:underline transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to all articles</span>
            </PreviewSiteLink>

            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-2 font-mono text-xs text-secondary-text">
                <li>
                  <PreviewSiteLink
                    href="/"
                    siteOrigin={siteOrigin}
                    className="hover:text-cyan transition-colors"
                  >
                    Home
                  </PreviewSiteLink>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="w-3.5 h-3.5 text-tertiary-text" />
                </li>
                <li>
                  <PreviewSiteLink
                    href="/blog"
                    siteOrigin={siteOrigin}
                    className="hover:text-cyan transition-colors"
                  >
                    Blog
                  </PreviewSiteLink>
                </li>
                <li aria-hidden="true">
                  <ChevronRight className="w-3.5 h-3.5 text-tertiary-text" />
                </li>
                <li
                  className="text-cyan font-medium truncate max-w-[200px]"
                  aria-current="page"
                >
                  {article.category}
                </li>
              </ol>
            </nav>
          </div>

          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <LiquidGlassBadge variant="cyan" size="sm">
                {article.category}
              </LiquidGlassBadge>

              <span className="font-mono text-[10px] text-amber-300/90 bg-amber-400/10 border border-amber-400/20 px-2.5 py-0.5 rounded-full">
                [{article.editorialStatus === "in_review" ? "IN REVIEW" : "EDITORIAL DRAFT"}]
              </span>

              <div className="flex items-center gap-1.5 text-xs font-mono text-secondary-text">
                <Clock className="w-3.5 h-3.5 text-tertiary-text" />
                <span>{article.readingTime}</span>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-mono text-secondary-text">
                <Calendar className="w-3.5 h-3.5 text-tertiary-text" />
                <span>{article.publishedAtFormatted}</span>
              </div>

              {article.updatedAtFormatted ? (
                <div className="flex items-center gap-1.5 text-xs font-mono text-tertiary-text">
                  <RefreshCw className="w-3 h-3" />
                  <span>Updated: {article.updatedAtFormatted}</span>
                </div>
              ) : null}
            </div>

            <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-primary-text leading-[1.08]">
              {article.title}
            </h1>

            {article.excerpt ? (
              <p className="font-body text-secondary-text text-base sm:text-xl leading-relaxed max-w-3xl">
                {article.excerpt}
              </p>
            ) : null}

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
                  <div className="w-10 h-10 rounded-full bg-cyan/10 border border-cyan/25 flex items-center justify-center font-display text-sm font-bold text-cyan shrink-0">
                    {article.author.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {safeAuthorProfileUrl ? (
                      <PreviewSiteLink
                        href={safeAuthorProfileUrl}
                        siteOrigin={siteOrigin}
                        className="font-display text-sm font-bold text-primary-text hover:text-cyan transition-colors"
                      >
                        {article.author.name}
                      </PreviewSiteLink>
                    ) : (
                      <span className="font-display text-sm font-bold text-primary-text">
                        {article.author.name}
                      </span>
                    )}
                    {article.author.role ? (
                      <span className="font-mono text-[11px] text-cyan/80">
                        · {article.author.role}
                      </span>
                    ) : null}
                  </div>
                  {article.author.bio ? (
                    <p className="font-body text-xs text-secondary-text leading-relaxed">
                      {article.author.bio}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 02. ARTICLE BODY & TABLE OF CONTENTS */}
      <PreviewAeoSummary aeo={article.aeo} siteOrigin={siteOrigin} />
      <article className="w-full py-10 sm:py-16">
        <div className="container-fluid max-w-5xl">
          <div className="relative aspect-16/9 w-full rounded-2xl overflow-hidden border border-white/[0.08] mb-12 sm:mb-16">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.coverImage}
              alt={article.coverImageAlt}
              className="w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#08090B]/60 via-transparent to-transparent pointer-events-none"
              aria-hidden="true"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <aside className="lg:col-span-4 lg:sticky lg:top-32 space-y-6 order-2 lg:order-1">
              {article.tableOfContents.length > 0 ? (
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
                  <ul className="space-y-2.5">
                    {article.tableOfContents.map((item) => {
                      const isActive = activeSectionId === item.id;
                      return (
                        <li key={item.id}>
                          <a
                            href={`#${item.id}`}
                            onClick={() => setActiveSectionId(item.id)}
                            className={cn(
                              "flex items-center gap-2 font-mono text-xs leading-relaxed transition-colors",
                              isActive
                                ? "text-cyan font-semibold"
                                : "text-secondary-text hover:text-primary-text",
                            )}
                          >
                            <ChevronRight
                              className={cn(
                                "w-3 h-3 shrink-0 transition-transform",
                                isActive
                                  ? "text-cyan translate-x-0.5"
                                  : "text-tertiary-text",
                              )}
                            />
                            <span className="line-clamp-2">{item.label}</span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </LiquidGlassPanel>
              ) : null}

              {article.tags.length > 0 ? (
                <div className="p-5 rounded-xl bg-surface/40 border border-white/[0.06] space-y-3">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-tertiary-text block">
                    Article Topics
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {article.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] font-mono text-[11px] text-secondary-text"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}
            </aside>

            <div className="lg:col-span-8 space-y-10 order-1 lg:order-2">
              {article.lexicalContent?.root?.children?.length ? (
                <PreviewLexicalRenderer
                  content={article.lexicalContent}
                  cmsOrigin={cmsOrigin}
                  siteOrigin={siteOrigin}
                  showExecutiveSummaryCard
                />
              ) : (
                <p className="font-body text-secondary-text text-base sm:text-lg leading-relaxed">
                  {article.introduction}
                </p>
              )}

              {articleFaqs.length > 0 ? (
                <section
                  aria-labelledby="article-faqs-heading"
                  className="pt-8 border-t border-white/[0.08] space-y-4"
                >
                  <div className="space-y-1">
                    <span className="font-mono text-xs text-cyan uppercase tracking-wider block font-semibold">
                      FREQUENTLY ASKED QUESTIONS
                    </span>
                    <h2
                      id="article-faqs-heading"
                      className="font-display text-2xl sm:text-3xl font-bold text-primary-text tracking-tight"
                    >
                      Key Questions Answered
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
                          name={`article-faq-${article.slug}`}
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
                            <p className="font-body text-secondary-text text-sm sm:text-[15px] leading-relaxed border-t border-white/[0.06] pt-4">
                              {faq.answer}
                            </p>
                          </div>
                        </details>
                      </LiquidGlassPanel>
                    ))}
                  </div>
                </section>
              ) : null}
            </div>
          </div>
        </div>
      </article>

      {/* 03. RELATED ARTICLES */}
      {relatedArticles.length > 0 ? (
        <section
          aria-labelledby="related-articles-heading"
          className="w-full py-12 sm:py-16 border-t border-border-subtle/40"
        >
          <div className="container-fluid max-w-5xl space-y-8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <span className="font-mono text-xs text-cyan uppercase tracking-wider block font-semibold">
                  CONTINUE READING
                </span>
                <h2
                  id="related-articles-heading"
                  className="font-display text-2xl sm:text-3xl font-bold text-primary-text"
                >
                  Related Perspectives
                </h2>
              </div>
              <PreviewSiteLink
                href="/blog"
                siteOrigin={siteOrigin}
                className="font-mono text-xs text-cyan hover:underline"
              >
                All Articles →
              </PreviewSiteLink>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {relatedArticles.map((rel) => (
                <PreviewSiteLink
                  key={rel.slug}
                  href={`/blog/${rel.slug}`}
                  siteOrigin={siteOrigin}
                  className="block group"
                >
                  <LiquidGlassPanel
                    variant="interactive"
                    className="p-6 space-y-3 h-full flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <span className="font-mono text-[11px] text-cyan uppercase tracking-wider block">
                        {rel.category} · {rel.readingTime}
                      </span>
                      <h3 className="font-display text-xl font-bold text-primary-text group-hover:text-cyan transition-colors">
                        {rel.title}
                      </h3>
                      <p className="font-body text-sm text-secondary-text line-clamp-2">
                        {rel.excerpt}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-white/[0.06] font-mono text-xs text-cyan inline-flex items-center gap-1">
                      <span>Read Perspective</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </LiquidGlassPanel>
                </PreviewSiteLink>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </main>
  );
}
