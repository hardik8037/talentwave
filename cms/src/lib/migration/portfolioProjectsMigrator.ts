import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Payload } from "payload";
import type {
  PortfolioGrowthTrack,
  PortfolioServiceName,
} from "@/collections/PortfolioProjects";
import { findExistingMediaBySourceOrHash } from "./idMapper";

export interface PortfolioSeedProject {
  legacyId: string;
  slug: string;
  title: string;
  clientName: string;
  clientDomain: string | null;
  clientWebsiteUrl: string | null;
  growthTrack: PortfolioGrowthTrack;
  trackLabel: string;
  countryMarket: string;
  category: string;
  servicesDelivered: PortfolioServiceName[];
  shortDescription: string;
  logoFilename: string | null;
  logoSourcePath: string | null;
  logoAltText: string | null;
  displayOrder: number;
  featured: boolean;
}

export interface PortfolioSharedAssetSeed {
  key: "agencyLogo" | "heroArtwork";
  filename: string;
  sourcePath: string;
  altText: string;
  isDecorative: boolean;
  mimeType: "image/png" | "image/jpeg";
}

export const PORTFOLIO_SHARED_ASSET_SEEDS: PortfolioSharedAssetSeed[] = [
  {
    key: "agencyLogo",
    filename: "talentwave-logo.png",
    sourcePath: "/portfolio-media/talentwave-logo.png",
    altText: "TalentWave Digital Logo",
    isDecorative: false,
    mimeType: "image/png",
  },
  {
    key: "heroArtwork",
    filename: "portfolio-hero-artwork.jpg",
    sourcePath: "/portfolio-media/portfolio-hero-artwork.jpg",
    altText: "TalentWave Digital portfolio hero atmospheric background",
    isDecorative: true,
    mimeType: "image/jpeg",
  },
];

export const PORTFOLIO_SEED_PROJECTS: PortfolioSeedProject[] = [
  {
    legacyId: "portfolio-mrp-shop",
    slug: "mrp-shop",
    title: "MRP Shop",
    clientName: "MRP Shop",
    clientDomain: "mrpshop.in",
    clientWebsiteUrl: "https://mrpshop.in/",
    growthTrack: "india",
    trackLabel: "India · Local Growth",
    countryMarket: "India",
    category: "E-Commerce",
    servicesDelivered: [
      "Google Ads",
      "Meta Ads",
      "Social Media Management",
      "Web Development",
    ],
    shortDescription:
      "Digital advertising, social media management and website development.",
    logoFilename: null,
    logoSourcePath: null,
    logoAltText: null,
    displayOrder: -4,
    featured: true,
  },
  {
    legacyId: "portfolio-ganga-fashions",
    slug: "ganga-fashions",
    title: "Ganga Fashions",
    clientName: "Ganga Fashions",
    clientDomain: "gangafashions.com",
    clientWebsiteUrl: "https://gangafashions.com/",
    growthTrack: "india",
    trackLabel: "India · Local Growth",
    countryMarket: "India",
    category: "Fashion & Apparel",
    servicesDelivered: ["SEO"],
    shortDescription: "Search engine optimization.",
    logoFilename: null,
    logoSourcePath: null,
    logoAltText: null,
    displayOrder: -3,
    featured: true,
  },
  {
    legacyId: "portfolio-atv-bike-india",
    slug: "atv-bike-india",
    title: "ATV Bike India",
    clientName: "ATV Bike India",
    clientDomain: "atvbikeindia.com",
    clientWebsiteUrl: "https://atvbikeindia.com/",
    growthTrack: "india",
    trackLabel: "India · Local Growth",
    countryMarket: "India",
    category: "Automotive & Powersports",
    servicesDelivered: ["SEO"],
    shortDescription: "Search engine optimization.",
    logoFilename: null,
    logoSourcePath: null,
    logoAltText: null,
    displayOrder: -2,
    featured: true,
  },
  {
    legacyId: "portfolio-norbu-ai",
    slug: "norbu-ai",
    title: "Norbu.ai",
    clientName: "Norbu.ai",
    clientDomain: "norbu.ai",
    clientWebsiteUrl: "https://norbu.ai/",
    growthTrack: "india",
    trackLabel: "India · Local Growth",
    countryMarket: "India",
    category: "AI & Technology",
    servicesDelivered: ["Google Ads", "Meta Ads", "Social Media Management"],
    shortDescription: "Digital advertising and social media management.",
    logoFilename: null,
    logoSourcePath: null,
    logoAltText: null,
    displayOrder: -1,
    featured: true,
  },
  {
    legacyId: "portfolio-craftkriti",
    slug: "craftkriti",
    title: "Craftkriti",
    clientName: "Craftkriti",
    clientDomain: "craftkriti.com",
    clientWebsiteUrl: "https://craftkriti.com/",
    growthTrack: "india",
    trackLabel: "India · Local Growth",
    countryMarket: "India",
    category: "E-Commerce",
    servicesDelivered: ["Shopify Development"],
    shortDescription: "Shopify store development.",
    logoFilename: null,
    logoSourcePath: null,
    logoAltText: null,
    displayOrder: 0,
    featured: true,
  },
  {
    legacyId: "portfolio-hotel-vd-rooms",
    slug: "hotel-vd-rooms",
    title: "Hotel VD Rooms",
    clientName: "Hotel VD Rooms",
    clientDomain: "hotelvdrooms.com",
    clientWebsiteUrl: "https://hotelvdrooms.com",
    growthTrack: "india",
    trackLabel: "India · Local Growth",
    countryMarket: "Surat, India",
    category: "Hospitality",
    servicesDelivered: ["SEO"],
    shortDescription:
      "Dedicated Search Engine Optimization engagement focused on capturing high-intent local hospitality searches for Hotel VD Rooms.",
    logoFilename: "hotel-vd-rooms.jpg",
    logoSourcePath: "/portfolio-media/hotel-vd-rooms.jpg",
    logoAltText: "Hotel VD Rooms logo",
    displayOrder: 1,
    featured: true,
  },
  {
    legacyId: "portfolio-krishna-taxi-surat",
    slug: "krishna-taxi-surat",
    title: "Krishna Taxi Surat",
    clientName: "Krishna Taxi Surat",
    clientDomain: "krishnataxiservice.org",
    clientWebsiteUrl: "https://krishnataxiservice.org",
    growthTrack: "india",
    trackLabel: "India · Local Growth",
    countryMarket: "Surat, India",
    category: "Mobility & Transport",
    servicesDelivered: ["SEO", "Social Media"],
    shortDescription:
      "Combined local SEO and Social Media management built to strengthen search visibility and regional rider engagement in Surat.",
    logoFilename: "krishna-taxi-surat.jpg",
    logoSourcePath: "/portfolio-media/krishna-taxi-surat.jpg",
    logoAltText: "Krishna Taxi Surat logo",
    displayOrder: 2,
    featured: true,
  },
  {
    legacyId: "portfolio-it-cures",
    slug: "it-cures",
    title: "IT Cures",
    clientName: "IT Cures",
    clientDomain: "itcures.com.au",
    clientWebsiteUrl: "https://itcures.com.au",
    growthTrack: "australia",
    trackLabel: "Australia · Full-Stack",
    countryMarket: "Australia",
    category: "IT & Managed Services",
    servicesDelivered: ["Web Development", "SEO", "Social Media", "Google Ads"],
    shortDescription:
      "Complete full-stack digital partnership spanning Web Development, SEO, Social Media, and Google Ads for IT support and managed tech services.",
    logoFilename: "it-cures.jpg",
    logoSourcePath: "/portfolio-media/it-cures.jpg",
    logoAltText: "IT Cures logo",
    displayOrder: 3,
    featured: true,
  },
  {
    legacyId: "portfolio-ultimate-builds",
    slug: "ultimate-builds",
    title: "Ultimate Builds",
    clientName: "Ultimate Builds",
    clientDomain: "ultimatebuilds.com.au",
    clientWebsiteUrl: "https://ultimatebuilds.com.au",
    growthTrack: "australia",
    trackLabel: "Australia · Full-Stack",
    countryMarket: "Australia",
    category: "Building & Inspection",
    servicesDelivered: ["Web Development", "SEO", "Social Media", "Google Ads"],
    shortDescription:
      "End-to-end Web Development, SEO, Social Media, and Google Ads growth stack tailored for building and pest inspection services.",
    logoFilename: "ultimate-builds.jpg",
    logoSourcePath: "/portfolio-media/ultimate-builds.jpg",
    logoAltText: "Ultimate Builds logo",
    displayOrder: 4,
    featured: true,
  },
  {
    legacyId: "portfolio-allied-collision",
    slug: "allied-collision",
    title: "Allied Collision",
    clientName: "Allied Collision",
    clientDomain: "alliedcollision.com.au",
    clientWebsiteUrl: "https://alliedcollision.com.au",
    growthTrack: "australia",
    trackLabel: "Australia · Full-Stack",
    countryMarket: "Australia",
    category: "Automotive Repair",
    servicesDelivered: ["Web Development", "SEO", "Social Media", "Google Ads"],
    shortDescription:
      "Full-stack digital transformation across Web Development, SEO, Social Media, and Google Ads for automotive collision repair specialists.",
    logoFilename: "allied-collision.jpg",
    logoSourcePath: "/portfolio-media/allied-collision.jpg",
    logoAltText: "Allied Collision logo",
    displayOrder: 5,
    featured: true,
  },
  {
    legacyId: "portfolio-thrive-care",
    slug: "thrive-care",
    title: "Thrive Care",
    clientName: "Thrive Care",
    clientDomain: "thrivecaresupportservices.com.au",
    clientWebsiteUrl: "https://thrivecaresupportservices.com.au",
    growthTrack: "australia",
    trackLabel: "Australia · Full-Stack",
    countryMarket: "Australia",
    category: "Care & Support Services",
    servicesDelivered: ["Web Development", "SEO", "Social Media", "Google Ads"],
    shortDescription:
      "Integrated Web Development, SEO, Social Media, and Google Ads management supporting Thrive Care Support Services across Australia.",
    logoFilename: "thrive-care.jpg",
    logoSourcePath: "/portfolio-media/thrive-care.jpg",
    logoAltText: "Thrive Care logo",
    displayOrder: 6,
    featured: true,
  },
  {
    legacyId: "portfolio-shri-jewels",
    slug: "shri-jewels",
    title: "Shri Jewels",
    clientName: "Shri Jewels",
    clientDomain: null,
    clientWebsiteUrl: null,
    growthTrack: "jewellery",
    trackLabel: "AI Jewellery Creative",
    countryMarket: "Jewellery Brand",
    category: "Jewellery",
    servicesDelivered: ["AI Jewellery Shoot", "AI Reels"],
    shortDescription:
      "Editorial AI Jewellery Shoot photography and short-form AI Reels crafted to elevate gold and diamond collections online.",
    logoFilename: "shri-jewels.jpg",
    logoSourcePath: "/portfolio-media/shri-jewels.jpg",
    logoAltText: "Shri Jewels logo",
    displayOrder: 7,
    featured: true,
  },
  {
    legacyId: "portfolio-irin",
    slug: "irin",
    title: "Irin",
    clientName: "Irin",
    clientDomain: null,
    clientWebsiteUrl: null,
    growthTrack: "jewellery",
    trackLabel: "AI Jewellery Creative",
    countryMarket: "Jewellery Brand",
    category: "Jewellery",
    servicesDelivered: ["AI Jewellery Shoot", "AI Reels"],
    shortDescription:
      "High-aesthetic AI Jewellery Shoot visuals and AI Reels tailored to Irin’s soft-luxury everyday jewellery identity.",
    logoFilename: "irin.jpg",
    logoSourcePath: "/portfolio-media/irin.jpg",
    logoAltText: "Irin logo",
    displayOrder: 8,
    featured: true,
  },
  {
    legacyId: "portfolio-shree-balaji-jewellers",
    slug: "shree-balaji-jewellers",
    title: "Shree Balaji Jewellers",
    clientName: "Shree Balaji Jewellers",
    clientDomain: null,
    clientWebsiteUrl: null,
    growthTrack: "jewellery",
    trackLabel: "AI Jewellery Creative",
    countryMarket: "Jewellery Brand",
    category: "Jewellery",
    servicesDelivered: ["AI Jewellery Shoot", "AI Reels"],
    shortDescription:
      "Custom AI Jewellery Shoot campaigns and promotional AI Reels designed to showcase fine jewellery collections across digital channels.",
    logoFilename: "shree-balaji-jewellers.jpg",
    logoSourcePath: "/portfolio-media/shree-balaji-jewellers.jpg",
    logoAltText: "Shree Balaji Jewellers logo",
    displayOrder: 9,
    featured: true,
  },
  {
    legacyId: "portfolio-nena-jewels",
    slug: "nena-jewels",
    title: "Nena Jewels",
    clientName: "Nena Jewels",
    clientDomain: null,
    clientWebsiteUrl: null,
    growthTrack: "jewellery",
    trackLabel: "AI Jewellery Creative",
    countryMarket: "Jewellery Brand",
    category: "Jewellery",
    servicesDelivered: ["AI Jewellery Shoot", "AI Reels"],
    shortDescription:
      "Modern AI Jewellery Shoot production and short-form AI Reels built for sleek digital catalog presentation and social discovery.",
    logoFilename: "nena-jewels.jpg",
    logoSourcePath: "/portfolio-media/nena-jewels.jpg",
    logoAltText: "Nena Jewels logo",
    displayOrder: 10,
    featured: true,
  },
  {
    legacyId: "portfolio-the-vault-jeweler",
    slug: "the-vault-jeweler",
    title: "The Vault Jeweler",
    clientName: "The Vault Jeweler",
    clientDomain: null,
    clientWebsiteUrl: null,
    growthTrack: "jewellery",
    trackLabel: "AI Jewellery Creative",
    countryMarket: "Jewellery Brand",
    category: "Jewellery",
    servicesDelivered: ["AI Jewellery Shoot", "AI Reels"],
    shortDescription:
      "Studio-quality AI Jewellery Shoot assets and dynamic AI Reels crafted to spotlight signature pieces for The Vault Jeweler.",
    logoFilename: "the-vault-jeweler.jpg",
    logoSourcePath: "/portfolio-media/the-vault-jeweler.jpg",
    logoAltText: "The Vault Jeweler logo",
    displayOrder: 11,
    featured: true,
  },
];

export interface PortfolioMigrationOptions {
  execute?: boolean;
  confirmExecute?: boolean;
  overwriteExisting?: boolean;
  mediaSeedDir?: string;
}

export interface PortfolioMigrationItemAction {
  slug: string;
  action: "would-create" | "created" | "updated" | "skipped-existing";
  mediaAction: "would-upload" | "uploaded" | "reused-media";
  id?: string;
  mediaId?: string;
}

export interface PortfolioMigrationReport {
  mode: "dry-run" | "execute";
  overwriteExisting: boolean;
  seedCount: number;
  mediaDir: string;
  sharedAssets: Array<{
    key: PortfolioSharedAssetSeed["key"];
    sourcePath: string;
    action: "would-upload" | "uploaded" | "reused-media";
    mediaId?: string;
  }>;
  projects: PortfolioMigrationItemAction[];
  summary: {
    created: number;
    updated: number;
    skipped: number;
    mediaUploaded: number;
    mediaReused: number;
  };
}

function getDefaultMediaSeedDir(): string {
  const filename = fileURLToPath(import.meta.url);
  const dirname = path.dirname(filename);
  return path.resolve(dirname, "../../../seeds/portfolio-media");
}

function buildMinimalLexicalSummary(summary: string) {
  return {
    root: {
      type: "root",
      children: [
        {
          type: "paragraph",
          children: [
            {
              type: "text",
              detail: 0,
              format: 0,
              mode: "normal",
              style: "",
              text: summary,
              version: 1,
            },
          ],
          direction: "ltr" as const,
          format: "" as const,
          indent: 0,
          textFormat: 0,
          version: 1,
        },
      ],
      direction: "ltr" as const,
      format: "" as const,
      indent: 0,
      version: 1,
    },
  };
}

async function resolveOrUploadSeedMedia(params: {
  payload: Payload;
  diskPath: string;
  sourcePath: string;
  altText: string;
  mimeType: string;
  isDecorative?: boolean;
  execute: boolean;
}): Promise<{ id?: string; reused: boolean }> {
  const buf = await fs.readFile(params.diskPath);
  const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
  const existingId = await findExistingMediaBySourceOrHash(
    params.payload,
    params.sourcePath,
    sha256
  );
  if (existingId) {
    return { id: existingId, reused: true };
  }
  if (!params.execute) {
    return { reused: false };
  }

  const created = await params.payload.create({
    collection: "media",
    data: {
      altText: params.isDecorative ? "" : params.altText,
      isDecorative: params.isDecorative === true,
      sourcePath: params.sourcePath,
    },
    file: {
      data: buf,
      mimetype: params.mimeType,
      name: path.basename(params.diskPath),
      size: buf.length,
    },
    overrideAccess: true,
    context: { skipAudit: true },
  });
  return { id: String(created.id), reused: false };
}

async function resolveOwnerPublisherId(payload: Payload): Promise<string | undefined> {
  const owners = await payload.find({
    collection: "users",
    where: {
      and: [{ role: { equals: "OWNER" } }, { isActive: { equals: true } }],
    },
    limit: 1,
    overrideAccess: true,
    depth: 0,
  });
  return owners.docs[0]?.id ? String(owners.docs[0].id) : undefined;
}

/**
 * Idempotently seeds all 11 client portfolio brands and shared portfolio visuals into Payload CMS.
 * Defaults to a non-mutating dry-run unless both `execute: true` and `confirmExecute: true` are passed.
 */
export async function runPortfolioProjectsMigration(
  payload: Payload,
  options: PortfolioMigrationOptions = {}
): Promise<PortfolioMigrationReport> {
  const execute = options.execute === true && options.confirmExecute === true;
  if (options.execute === true && options.confirmExecute !== true) {
    throw new Error(
      "Executing portfolio migration requires both execute: true and confirmExecute: true."
    );
  }

  const overwriteExisting = options.overwriteExisting === true;
  const mediaDir = options.mediaSeedDir ?? getDefaultMediaSeedDir();
  const ownerId = execute ? await resolveOwnerPublisherId(payload) : undefined;
  const nowIso = new Date().toISOString();

  const sharedAssets: PortfolioMigrationReport["sharedAssets"] = [];
  let mediaUploaded = 0;
  let mediaReused = 0;

  for (const asset of PORTFOLIO_SHARED_ASSET_SEEDS) {
    const diskPath = path.join(mediaDir, asset.filename);
    const mediaResult = await resolveOrUploadSeedMedia({
      payload,
      diskPath,
      sourcePath: asset.sourcePath,
      altText: asset.altText,
      mimeType: asset.mimeType,
      isDecorative: asset.isDecorative,
      execute,
    });
    if (mediaResult.reused) {
      mediaReused += 1;
    } else if (execute) {
      mediaUploaded += 1;
    }
    sharedAssets.push({
      key: asset.key,
      sourcePath: asset.sourcePath,
      action: mediaResult.reused
        ? "reused-media"
        : execute
          ? "uploaded"
          : "would-upload",
      mediaId: mediaResult.id,
    });
  }

  const projects: PortfolioMigrationItemAction[] = [];
  let created = 0;
  let updated = 0;
  let skipped = 0;

  for (const item of PORTFOLIO_SEED_PROJECTS) {
    let mediaResult: { id?: string; reused: boolean } = {
      reused: false,
    };
    let mediaAction: PortfolioMigrationItemAction["mediaAction"] = "reused-media";

    if (item.logoFilename && item.logoSourcePath && item.logoAltText) {
      const diskPath = path.join(mediaDir, item.logoFilename);
      mediaResult = await resolveOrUploadSeedMedia({
        payload,
        diskPath,
        sourcePath: item.logoSourcePath,
        altText: item.logoAltText,
        mimeType: "image/jpeg",
        execute,
      });
      if (mediaResult.reused) {
        mediaReused += 1;
      } else if (execute) {
        mediaUploaded += 1;
      }
      mediaAction = mediaResult.reused
        ? "reused-media"
        : execute
          ? "uploaded"
          : "would-upload";
    }

    const existing = await payload.find({
      collection: "portfolio-projects",
      where: {
        or: [
          { legacyId: { equals: item.legacyId } },
          { slug: { equals: item.slug } },
        ],
      },
      limit: 1,
      overrideAccess: true,
      depth: 0,
    });

    const existingDoc = existing.docs[0];

    if (existingDoc) {
      if (!overwriteExisting) {
        skipped += 1;
        projects.push({
          slug: item.slug,
          action: "skipped-existing",
          mediaAction,
          id: String(existingDoc.id),
          mediaId: mediaResult.id,
        });
        continue;
      }

      if (execute) {
        const updatedDoc = await payload.update({
          collection: "portfolio-projects",
          id: String(existingDoc.id),
          data: {
            title: item.title,
            slug: item.slug,
            legacyId: item.legacyId,
            clientName: item.clientName,
            clientDomain: item.clientDomain,
            clientWebsiteUrl: item.clientWebsiteUrl,
            growthTrack: item.growthTrack,
            trackLabel: item.trackLabel,
            countryMarket: item.countryMarket,
            category: item.category,
            servicesDelivered: item.servicesDelivered,
            shortDescription: item.shortDescription,
            detailedDescription: buildMinimalLexicalSummary(item.shortDescription),
            projectLogo: mediaResult.id ?? null,
            featured: item.featured,
            displayOrder: item.displayOrder,
            editorialStatus: "published",
            _status: "published",
            publishedAt:
              (existingDoc as { publishedAt?: string | null }).publishedAt ?? nowIso,
            ...(ownerId ? { publishedBy: ownerId } : {}),
            seo: {
              seoTitle: `${item.clientName} — TalentWave Digital Case Showcase`,
              metaDescription: item.shortDescription,
              canonicalUrl: `https://work.talentwavedigital.com/#${item.slug}`,
            },
          },
          overrideAccess: true,
          context: { skipAudit: true, skipPublishDispatch: true },
        });
        updated += 1;
        projects.push({
          slug: item.slug,
          action: "updated",
          mediaAction,
          id: String(updatedDoc.id),
          mediaId: mediaResult.id,
        });
      } else {
        projects.push({
          slug: item.slug,
          action: "skipped-existing",
          mediaAction,
          id: String(existingDoc.id),
          mediaId: mediaResult.id,
        });
      }
      continue;
    }

    if (!execute) {
      projects.push({
        slug: item.slug,
        action: "would-create",
        mediaAction,
        mediaId: mediaResult.id,
      });
      continue;
    }

    const createdDoc = await payload.create({
      collection: "portfolio-projects",
      data: {
        title: item.title,
        slug: item.slug,
        legacyId: item.legacyId,
        clientName: item.clientName,
        clientDomain: item.clientDomain,
        clientWebsiteUrl: item.clientWebsiteUrl,
        growthTrack: item.growthTrack,
        trackLabel: item.trackLabel,
        countryMarket: item.countryMarket,
        category: item.category,
        servicesDelivered: item.servicesDelivered,
        shortDescription: item.shortDescription,
        detailedDescription: buildMinimalLexicalSummary(item.shortDescription),
        projectLogo: mediaResult.id ?? null,
        featured: item.featured,
        displayOrder: item.displayOrder,
        editorialStatus: "published",
        _status: "published",
        publishedAt: nowIso,
        ...(ownerId ? { publishedBy: ownerId } : {}),
        seo: {
          seoTitle: `${item.clientName} — TalentWave Digital Case Showcase`,
          metaDescription: item.shortDescription,
          canonicalUrl: `https://work.talentwavedigital.com/#${item.slug}`,
        },
      },
      overrideAccess: true,
      context: { skipAudit: true, skipPublishDispatch: true },
    });

    created += 1;
    projects.push({
      slug: item.slug,
      action: "created",
      mediaAction,
      id: String(createdDoc.id),
      mediaId: mediaResult.id,
    });
  }

  return {
    mode: execute ? "execute" : "dry-run",
    overwriteExisting,
    seedCount: PORTFOLIO_SEED_PROJECTS.length,
    mediaDir,
    sharedAssets,
    projects,
    summary: {
      created,
      updated,
      skipped,
      mediaUploaded,
      mediaReused,
    },
  };
}
