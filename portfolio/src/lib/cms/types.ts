import { z } from "zod";

export const GROWTH_TRACK_VALUES = ["india", "australia", "jewellery"] as const;
export type PortfolioGrowthTrack = (typeof GROWTH_TRACK_VALUES)[number];

export const PORTFOLIO_SERVICE_VALUES = [
  "SEO",
  "Web Development",
  "Social Media",
  "Social Media Management",
  "Google Ads",
  "Meta Ads",
  "Shopify Development",
  "AI Jewellery Shoot",
  "AI Reels",
  "Pre-Production",
  "Post-Production",
] as const;
export type PortfolioServiceName = (typeof PORTFOLIO_SERVICE_VALUES)[number];

export const GROWTH_TRACK_LABELS: Record<PortfolioGrowthTrack, string> = {
  india: "India · Local Growth",
  australia: "Australia · Full-Stack",
  jewellery: "AI Jewellery Creative",
};

export const cmsMediaObjectSchema = z
  .object({
    id: z.union([z.string(), z.number()]).transform(String),
    url: z.string().nullable().optional(),
    filename: z.string().nullable().optional(),
    mimeType: z.string().nullable().optional(),
    altText: z.string().nullable().optional(),
    isDecorative: z.boolean().nullable().optional(),
    sha256: z.string().nullable().optional(),
    sourcePath: z.string().nullable().optional(),
    width: z.number().nullable().optional(),
    height: z.number().nullable().optional(),
  })
  .passthrough();

export type CmsMediaDoc = z.infer<typeof cmsMediaObjectSchema>;

const cmsRelationFieldSchema = z.union([
  z.string(),
  z.number().transform(String),
  cmsMediaObjectSchema,
  z.null(),
]);

export const cmsPortfolioProjectSchema = z
  .object({
    id: z.union([z.string(), z.number()]).transform(String),
    title: z.string().min(1),
    slug: z.string().min(1),
    clientName: z.string().min(1),
    clientDomain: z.string().nullable().optional(),
    clientWebsiteUrl: z.string().nullable().optional(),
    growthTrack: z.enum(GROWTH_TRACK_VALUES),
    trackLabel: z.string().nullable().optional(),
    countryMarket: z.string().min(1),
    category: z.string().nullable().optional(),
    servicesDelivered: z
      .array(z.string())
      .nullable()
      .optional()
      .transform((value) => (Array.isArray(value) ? value : [])),
    shortDescription: z.string().min(1),
    detailedDescription: z.unknown().nullable().optional(),
    ctaLabel: z.string().nullable().optional(),
    ctaUrl: z.string().nullable().optional(),
    projectLogo: cmsRelationFieldSchema.optional(),
    featuredImage: cmsRelationFieldSchema.optional(),
    galleryImages: z
      .array(
        z.object({
          image: cmsRelationFieldSchema,
          caption: z.string().nullable().optional(),
        })
      )
      .nullable()
      .optional(),
    featured: z.boolean().nullable().optional(),
    displayOrder: z.number().nullable().optional(),
    editorialStatus: z.string().optional(),
    _status: z.string().optional(),
    publishedAt: z.string().nullable().optional(),
    updatedAt: z.string().nullable().optional(),
  })
  .passthrough();

export type CmsPortfolioProjectDoc = z.infer<typeof cmsPortfolioProjectSchema>;

export interface PortfolioImageAsset {
  url: string;
  alt: string;
  width: number | null;
  height: number | null;
}

export interface PortfolioProjectItem {
  id: string;
  slug: string;
  title: string;
  clientName: string;
  clientDomain: string | null;
  clientWebsiteUrl: string | null;
  growthTrack: PortfolioGrowthTrack;
  trackLabel: string;
  countryMarket: string;
  category: string | null;
  servicesDelivered: string[];
  shortDescription: string;
  detailedParagraphs: string[];
  ctaLabel: string | null;
  ctaUrl: string | null;
  projectLogo: PortfolioImageAsset | null;
  featuredImage: PortfolioImageAsset | null;
  galleryImages: Array<PortfolioImageAsset & { caption: string | null }>;
  featured: boolean;
  displayOrder: number;
  publishedAt: string | null;
  updatedAt?: string | null;
}

export interface PortfolioCatalogResult {
  source: "cms" | "fallback";
  projects: PortfolioProjectItem[];
  agencyLogoUrl: string;
  heroArtworkUrl: string;
  trackCounts: Record<PortfolioGrowthTrack, number>;
  serviceCounts: Record<string, number>;
  totalEngagements: number;
  distinctCountriesCount: number;
}
