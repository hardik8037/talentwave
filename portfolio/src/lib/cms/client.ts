import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { FALLBACK_PORTFOLIO_PROJECTS } from "@/data/portfolio-meta";
import { sanitizePublicUrl } from "@/lib/utils";
import { getPortfolioCmsConfig, type PortfolioCmsConfig } from "./config";
import type { MirroredPortfolioMediaManifest } from "./media-mirror";
import {
  cmsPortfolioProjectSchema,
  GROWTH_TRACK_LABELS,
  type CmsMediaDoc,
  type CmsPortfolioProjectDoc,
  type PortfolioCatalogResult,
  type PortfolioGrowthTrack,
  type PortfolioImageAsset,
  type PortfolioProjectItem,
} from "./types";

export type FetchLike = (
  input: string | URL | Request,
  init?: RequestInit
) => Promise<Response>;

const paginatedProjectsSchema = z.object({
  docs: z.array(cmsPortfolioProjectSchema),
});

function loadMediaManifestSync(
  manifestPath = path.resolve(process.cwd(), "src/lib/cms/media-manifest.json")
): MirroredPortfolioMediaManifest | null {
  try {
    const raw = fs.readFileSync(manifestPath, "utf8");
    const parsed = JSON.parse(raw) as MirroredPortfolioMediaManifest;
    return parsed && typeof parsed === "object" && parsed.entries
      ? parsed
      : null;
  } catch {
    return null;
  }
}

/**
 * Safely extracts plain text paragraphs from a Payload Lexical RichText document object.
 */
export function extractLexicalParagraphs(richText: unknown): string[] {
  if (!richText || typeof richText !== "object") {
    return [];
  }
  const root = (richText as { root?: { children?: unknown[] } }).root;
  if (!root || !Array.isArray(root.children)) {
    return [];
  }

  const collectText = (node: unknown): string => {
    if (!node || typeof node !== "object") return "";
    const rec = node as { text?: unknown; children?: unknown[] };
    const ownText = typeof rec.text === "string" ? rec.text : "";
    const childText = Array.isArray(rec.children)
      ? rec.children.map(collectText).join("")
      : "";
    return `${ownText}${childText}`;
  };

  return root.children
    .map((block) => collectText(block).trim())
    .filter((text) => text.length > 0);
}

function resolveMediaAsset(
  relation: unknown,
  config: PortfolioCmsConfig,
  manifest: MirroredPortfolioMediaManifest | null,
  fallbackAlt: string
): PortfolioImageAsset | null {
  if (!relation || typeof relation !== "object" || !("id" in relation)) {
    return null;
  }
  const media = relation as CmsMediaDoc;
  const mirrored = manifest?.entries?.[media.id];
  if (mirrored?.localPath) {
    return {
      url: mirrored.localPath,
      alt: mirrored.isDecorative ? "" : mirrored.altText || fallbackAlt,
      width: mirrored.width,
      height: mirrored.height,
    };
  }

  const rawUrl = typeof media.url === "string" ? media.url.trim() : "";
  if (!rawUrl) {
    return null;
  }
  const resolved = rawUrl.startsWith("/")
    ? `${config.cmsOrigin}${rawUrl}`
    : sanitizePublicUrl(rawUrl);
  if (!resolved) {
    return null;
  }

  return {
    url: resolved,
    alt: media.isDecorative ? "" : media.altText || fallbackAlt,
    width: media.width ?? null,
    height: media.height ?? null,
  };
}

export function mapCmsDocToPortfolioProject(
  doc: CmsPortfolioProjectDoc,
  config: PortfolioCmsConfig,
  manifest: MirroredPortfolioMediaManifest | null
): PortfolioProjectItem {
  const clientWebsiteUrl = sanitizePublicUrl(doc.clientWebsiteUrl);
  const clientDomain = doc.clientDomain?.trim() || null;
  const detailedParagraphs = extractLexicalParagraphs(doc.detailedDescription);

  const rawServices = Array.isArray(doc.servicesDelivered)
    ? doc.servicesDelivered
    : [];
  const normalizedServices = Array.from(
    new Set(
      rawServices
        .filter((service): service is string => typeof service === "string")
        .map((service) => service.trim())
        .filter((service) => service.length > 0)
    )
  );

  return {
    id: doc.id,
    slug: doc.slug,
    title: doc.title,
    clientName: doc.clientName,
    clientDomain,
    clientWebsiteUrl,
    growthTrack: doc.growthTrack,
    trackLabel:
      doc.trackLabel?.trim() || GROWTH_TRACK_LABELS[doc.growthTrack],
    countryMarket: doc.countryMarket,
    category: doc.category?.trim() || null,
    servicesDelivered: normalizedServices,
    shortDescription: doc.shortDescription,
    detailedParagraphs:
      detailedParagraphs.length > 0 ? detailedParagraphs : [doc.shortDescription],
    ctaLabel: doc.ctaLabel?.trim() || null,
    ctaUrl: sanitizePublicUrl(doc.ctaUrl),
    projectLogo: resolveMediaAsset(
      doc.projectLogo,
      config,
      manifest,
      `${doc.clientName} logo`
    ),
    featuredImage: resolveMediaAsset(
      doc.featuredImage,
      config,
      manifest,
      `${doc.clientName} visual showcase`
    ),
    galleryImages: (doc.galleryImages ?? [])
      .map((entry) => {
        const asset = resolveMediaAsset(
          entry.image,
          config,
          manifest,
          entry.caption || `${doc.clientName} gallery frame`
        );
        return asset
          ? { ...asset, caption: entry.caption?.trim() || null }
          : null;
      })
      .filter(
        (item): item is PortfolioImageAsset & { caption: string | null } =>
          item !== null
      ),
    featured: doc.featured !== false,
    displayOrder: typeof doc.displayOrder === "number" ? doc.displayOrder : 0,
    publishedAt: doc.publishedAt ?? null,
    updatedAt: doc.updatedAt ?? null,
  };
}

export function buildPortfolioCatalogSummary(
  projects: PortfolioProjectItem[],
  source: "cms" | "fallback",
  manifest: MirroredPortfolioMediaManifest | null = null
): PortfolioCatalogResult {
  const sorted = [...projects].sort((a, b) => {
    if (a.displayOrder !== b.displayOrder) {
      return a.displayOrder - b.displayOrder;
    }
    return a.clientName.localeCompare(b.clientName);
  });

  const trackCounts: Record<PortfolioGrowthTrack, number> = {
    india: 0,
    australia: 0,
    jewellery: 0,
  };
  const serviceCounts: Record<string, number> = {};
  const countrySet = new Set<string>();

  for (const project of sorted) {
    trackCounts[project.growthTrack] =
      (trackCounts[project.growthTrack] ?? 0) + 1;
    if (project.growthTrack === "india" || project.countryMarket.includes("India")) {
      countrySet.add("India");
    } else if (
      project.growthTrack === "australia" ||
      project.countryMarket.includes("Australia")
    ) {
      countrySet.add("Australia");
    }
    for (const service of project.servicesDelivered) {
      serviceCounts[service] = (serviceCounts[service] ?? 0) + 1;
    }
  }

  const totalEngagements = Object.values(serviceCounts).reduce(
    (sum, val) => sum + val,
    0
  );

  let agencyLogoUrl = "/assets/main-logo.png";
  let heroArtworkUrl = "/assets/portfolio-hero-artwork.jpg";

  if (manifest?.entries) {
    for (const entry of Object.values(manifest.entries)) {
      if (entry.sourcePath === "/portfolio-media/talentwave-logo.png") {
        agencyLogoUrl = entry.localPath;
      } else if (
        entry.sourcePath === "/portfolio-media/portfolio-hero-artwork.jpg"
      ) {
        heroArtworkUrl = entry.localPath;
      }
    }
  }

  return {
    source,
    projects: sorted,
    agencyLogoUrl,
    heroArtworkUrl,
    trackCounts,
    serviceCounts,
    totalEngagements,
    distinctCountriesCount: countrySet.size || 2,
  };
}

/**
 * Fetches published portfolio projects from Payload CMS with strict published-only filtering.
 * Falls back to the offline catalog ONLY when CMS integration is disabled or static fallback is explicitly allowed.
 */
export async function getPortfolioCatalogFromSource(
  options: {
    config?: PortfolioCmsConfig;
    fetchFn?: FetchLike;
    manifestPath?: string;
  } = {}
): Promise<PortfolioCatalogResult> {
  const config = options.config ?? getPortfolioCmsConfig();
  const manifest = loadMediaManifestSync(options.manifestPath);

  if (!config.enabled) {
    return buildPortfolioCatalogSummary(
      FALLBACK_PORTFOLIO_PROJECTS,
      "fallback",
      manifest
    );
  }

  const fetchFn = options.fetchFn ?? fetch;
  const endpoint = new URL(`${config.cmsOrigin}/api/portfolio-projects`);
  endpoint.searchParams.set("limit", "100");
  endpoint.searchParams.set("depth", "2");
  endpoint.searchParams.set("sort", "displayOrder");
  endpoint.searchParams.set("where[editorialStatus][equals]", "published");
  endpoint.searchParams.set("where[_status][equals]", "published");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeoutMs);

  try {
    const response = await fetchFn(endpoint.toString(), {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "force-cache",
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`CMS portfolio fetch failed with HTTP ${response.status}`);
    }

    const raw = await response.json();
    const parsed = paginatedProjectsSchema.parse(raw);

    const publishedOnly = parsed.docs
      .filter(
        (doc) =>
          (doc.editorialStatus === undefined ||
            doc.editorialStatus === "published") &&
          (doc._status === undefined || doc._status === "published")
      )
      .map((doc) => mapCmsDocToPortfolioProject(doc, config, manifest));

    if (publishedOnly.length === 0) {
      throw new Error("CMS returned zero published portfolio projects.");
    }

    return buildPortfolioCatalogSummary(publishedOnly, "cms", manifest);
  } catch (err) {
    if (config.allowStaticFallback) {
      return buildPortfolioCatalogSummary(
        FALLBACK_PORTFOLIO_PROJECTS,
        "fallback",
        manifest
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
