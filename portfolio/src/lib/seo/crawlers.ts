import type { MetadataRoute } from "next";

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

export const MODEL_TRAINING_CRAWLERS = [
  "GPTBot",
  "ClaudeBot",
  "CCBot",
  "Google-Extended",
  "Bytespider",
] as const;

export function buildPortfolioRobotsRules(): MetadataRoute.Robots["rules"] {
  const searchRules = SEARCH_AND_CITATION_CRAWLERS.map((agent) => ({
    userAgent: agent,
    allow: "/",
    disallow: ["/api/"],
  }));

  const trainingRules = MODEL_TRAINING_CRAWLERS.map((agent) => ({
    userAgent: agent,
    disallow: "/",
  }));

  return [
    ...searchRules,
    ...trainingRules,
    {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/"],
    },
  ];
}
