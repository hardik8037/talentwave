import type { MetadataRoute } from "next";

/**
 * Verified search, discovery, and citation crawlers permitted to index public pages.
 * Reference policies: OpenAI (OAI-SearchBot, ChatGPT-User), Anthropic (Claude-SearchBot, Claude-User),
 * Perplexity (PerplexityBot), Google (Googlebot), Microsoft (Bingbot), Apple (Applebot).
 */
export const SEARCH_AND_CITATION_CRAWLERS = [
  "Googlebot",
  "Bingbot",
  "Applebot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
] as const;

/**
 * Model-training crawlers and AI training tokens kept strictly disallowed by default,
 * separate from search and citation discovery.
 */
export const MODEL_TRAINING_CRAWLERS = [
  "GPTBot",
  "ClaudeBot",
  "CCBot",
  "Google-Extended",
  "Bytespider",
] as const;

export function buildAiCrawlerRobotsRules(
  disallowForSearch: string[]
): MetadataRoute.Robots["rules"] {
  const searchRules = SEARCH_AND_CITATION_CRAWLERS.map((agent) => ({
    userAgent: agent,
    allow: "/",
    ...(disallowForSearch.length > 0 ? { disallow: disallowForSearch } : {}),
  }));

  const trainingRules = MODEL_TRAINING_CRAWLERS.map((agent) => ({
    userAgent: agent,
    disallow: "/",
  }));

  const defaultRule = {
    userAgent: "*",
    allow: "/",
    ...(disallowForSearch.length > 0 ? { disallow: disallowForSearch } : {}),
  };

  return [...searchRules, ...trainingRules, defaultRule];
}
