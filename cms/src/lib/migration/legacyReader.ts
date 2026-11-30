import { PrismaClient, type PublishStatus } from "@prisma/client";
import type { Payload } from "payload";

export interface LegacyServiceSnapshot {
  id: string;
  slug: string;
  category: string;
  categoryNumber: string;
  serviceNumber: string;
  title: string;
  shortTitle: string;
  positioningStatement: string;
  heroSupportingCopy: string;
  heroCapabilities: string[];
  accentColor: string;
  ambientGlow: string;
  iconType: string;
  diagramType: string;
  challengesEyebrow: string;
  challengesHeading: string;
  challengesDesc: string;
  approachEyebrow: string;
  approachHeading: string;
  approachDesc: string;
  whyEyebrow: string;
  whyHeading: string;
  whyDesc: string;
  faqsEyebrow: string;
  faqsHeading: string;
  relatedSlugs: string[];
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  status: PublishStatus;
  publishedAt: Date | null;
  orderIndex: number;
  createdAt: Date;
  updatedAt: Date;
  challenges: Array<{
    id: string;
    title: string;
    description: string;
    symptom: string;
    orderIndex: number;
  }>;
  capabilities: Array<{
    id: string;
    title: string;
    description: string;
    tags: string[];
    orderIndex: number;
  }>;
  deliverables: Array<{
    id: string;
    title: string;
    category: string;
    description: string;
    format: string;
    items: string[];
    orderIndex: number;
  }>;
  processSteps: Array<{
    id: string;
    step: string;
    title: string;
    tagline: string;
    description: string;
    outcome: string;
    orderIndex: number;
  }>;
  whyReasons: Array<{
    id: string;
    title: string;
    description: string;
    practicalValue: string;
    orderIndex: number;
  }>;
  faqs: Array<{
    id: string;
    question: string;
    answer: string;
    orderIndex: number;
  }>;
}

export interface LegacyBlogPostSnapshot {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  authorName: string;
  authorRole: string | null;
  authorAvatar: string | null;
  publishedAt: Date | null;
  publishedAtFormatted: string | null;
  readingTime: string;
  coverImage: string;
  coverImageAlt: string;
  featured: boolean;
  status: PublishStatus;
  introduction: string;
  tableOfContents: unknown;
  relatedSlugs: string[];
  seoTitle: string;
  seoDescription: string;
  createdAt: Date;
  updatedAt: Date;
  sections: Array<{
    id: string;
    sectionId: string;
    heading: string;
    paragraphs: string[];
    keyTakeaway: string | null;
    quote: string | null;
    bulletPoints: string[];
    orderIndex: number;
  }>;
}

export interface LegacyBlogCategorySnapshot {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  orderIndex: number;
}

export interface LegacySiteSettingSnapshot {
  id: string;
  key: string;
  value: Record<string, unknown>;
  description: string | null;
  updatedAt: Date;
}

export interface LegacyUserSummary {
  id: string;
  email: string;
  name: string;
  role: string;
  isActive: boolean;
  hasPasswordHash: boolean;
  createdAt: Date;
}

export interface LegacyCmsSnapshot {
  sourceDatabaseName: string;
  destinationDatabaseName: string;
  users: LegacyUserSummary[];
  blogCategories: LegacyBlogCategorySnapshot[];
  services: LegacyServiceSnapshot[];
  blogPosts: LegacyBlogPostSnapshot[];
  siteSetting: LegacySiteSettingSnapshot | null;
  emptyTableCounts: {
    inquiryLeads: number;
    mediaAssets: number;
    auditLogs: number;
  };
}

/**
 * Verifies at the PostgreSQL layer that source and destination are distinct expected databases
 * before executing any migration inspection or operation.
 */
export async function verifyDatabaseIsolation(
  prisma: PrismaClient,
  payload: Payload
): Promise<{ sourceDatabaseName: string; destinationDatabaseName: string }> {
  const [srcRows, destRes] = await Promise.all([
    prisma.$queryRaw<Array<{ current_database: string }>>`
      SELECT current_database() AS current_database
    `,
    payload.db.pool.query<{ current_database: string }>(
      "SELECT current_database() AS current_database"
    ),
  ]);

  const sourceDatabaseName = srcRows[0]?.current_database ?? "unknown";
  const destinationDatabaseName = destRes.rows[0]?.current_database ?? "unknown";

  if (sourceDatabaseName !== "talentwave_cms") {
    throw new Error(
      `Expected legacy Prisma source DB 'talentwave_cms', found '${sourceDatabaseName}'.`
    );
  }
  if (destinationDatabaseName !== "talentwave_payload") {
    throw new Error(
      `Expected destination Payload DB 'talentwave_payload', found '${destinationDatabaseName}'.`
    );
  }

  return { sourceDatabaseName, destinationDatabaseName };
}

/**
 * Reads the complete legacy dataset inside a PostgreSQL READ ONLY transaction (`SET TRANSACTION READ ONLY`).
 */
export async function readLegacyCmsSnapshot(
  prisma: PrismaClient,
  payload: Payload
): Promise<LegacyCmsSnapshot> {
  const { sourceDatabaseName, destinationDatabaseName } =
    await verifyDatabaseIsolation(prisma, payload);

  return prisma.$transaction(
    async (tx) => {
      await tx.$executeRawUnsafe("SET TRANSACTION READ ONLY");

      const [
        rawUsers,
        blogCategories,
        services,
        blogPosts,
        rawSetting,
        inquiryLeads,
        mediaAssets,
        auditLogs,
      ] = await Promise.all([
        tx.user.findMany({
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            isActive: true,
            passwordHash: true,
            createdAt: true,
          },
        }),
        tx.blogCategory.findMany({
          orderBy: { orderIndex: "asc" },
        }),
        tx.service.findMany({
          orderBy: { orderIndex: "asc" },
          include: {
            challenges: { orderBy: { orderIndex: "asc" } },
            capabilities: { orderBy: { orderIndex: "asc" } },
            deliverables: { orderBy: { orderIndex: "asc" } },
            processSteps: { orderBy: { orderIndex: "asc" } },
            whyReasons: { orderBy: { orderIndex: "asc" } },
            faqs: { orderBy: { orderIndex: "asc" } },
          },
        }),
        tx.blogPost.findMany({
          orderBy: { createdAt: "asc" },
          include: {
            sections: { orderBy: { orderIndex: "asc" } },
          },
        }),
        tx.siteSetting.findUnique({
          where: { key: "general" },
        }),
        tx.inquiryLead.count(),
        tx.mediaAsset.count(),
        tx.auditLog.count(),
      ]);

      return {
        sourceDatabaseName,
        destinationDatabaseName,
        users: rawUsers.map((u) => ({
          id: u.id,
          email: u.email,
          name: u.name,
          role: String(u.role),
          isActive: u.isActive,
          hasPasswordHash: Boolean(u.passwordHash && u.passwordHash.length > 0),
          createdAt: u.createdAt,
        })),
        blogCategories,
        services,
        blogPosts,
        siteSetting: rawSetting
          ? {
              id: rawSetting.id,
              key: rawSetting.key,
              value:
                rawSetting.value && typeof rawSetting.value === "object"
                  ? (rawSetting.value as Record<string, unknown>)
                  : {},
              description: rawSetting.description,
              updatedAt: rawSetting.updatedAt,
            }
          : null,
        emptyTableCounts: {
          inquiryLeads,
          mediaAssets,
          auditLogs,
        },
      };
    },
    { timeout: 20000 }
  );
}
