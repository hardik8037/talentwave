import { PrismaClient, Role, PublishStatus } from "@prisma/client";
import * as argon2 from "@node-rs/argon2";
import { SERVICES_DATA } from "../../src/data/services";
import { BLOG_ARTICLES, BLOG_CATEGORIES } from "../../src/data/blog";
import { siteConfig } from "../../src/config/site";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting idempotent content seeding for Talentwave Digital Custom CMS...");

  // 1. Seed Default Owner Account
  console.log("👤 Seeding default Owner user...");
  const defaultPassword = process.env.INITIAL_OWNER_PASSWORD || "TempOwnerPass2026!";
  const passwordHash = await argon2.hash(defaultPassword, {
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });

  const owner = await prisma.user.upsert({
    where: { email: "owner@talentwavedigital.com" },
    update: {
      name: "Talentwave Administrator",
      role: Role.OWNER,
      isActive: true,
    },
    create: {
      email: "owner@talentwavedigital.com",
      name: "Talentwave Administrator",
      passwordHash,
      role: Role.OWNER,
      isActive: true,
    },
  });
  console.log(`✅ Default Owner verified: ${owner.email} (${owner.id})`);

  // 2. Seed Blog Categories (7 Assignable Categories)
  console.log("🏷️ Seeding blog categories...");
  const assignableCategories = BLOG_CATEGORIES.filter((c) => c !== "All Articles");
  let catIndex = 0;
  for (const catName of assignableCategories) {
    const slug = catName
      .toLowerCase()
      .replace(/ & /g, "-")
      .replace(/\s+/g, "-");

    await prisma.blogCategory.upsert({
      where: { slug },
      update: {
        name: catName,
        orderIndex: catIndex,
      },
      create: {
        name: catName,
        slug,
        description: `Articles and strategic insights in ${catName}`,
        orderIndex: catIndex,
      },
    });
    catIndex++;
  }
  console.log(`✅ Seeded ${assignableCategories.length} blog categories.`);

  // 3. Seed Services (Exactly 11 Approved Services)
  console.log("⚙️ Seeding 11 services with structured child relations...");
  const serviceEntries = Object.values(SERVICES_DATA);
  let sIndex = 0;
  for (const service of serviceEntries) {
    const upsertedService = await prisma.service.upsert({
      where: { slug: service.slug },
      update: {
        category: service.category,
        categoryNumber: service.categoryNumber,
        serviceNumber: service.serviceNumber,
        title: service.title,
        shortTitle: service.shortTitle,
        positioningStatement: service.positioningStatement,
        heroSupportingCopy: service.heroSupportingCopy,
        heroCapabilities: service.heroCapabilities,
        accentColor: service.visualIdentity.accentColor,
        ambientGlow: service.visualIdentity.ambientGlow,
        iconType: service.visualIdentity.iconType,
        diagramType: service.visualIdentity.diagramType,
        challengesEyebrow: service.businessChallenges.eyebrow,
        challengesHeading: service.businessChallenges.heading,
        challengesDesc: service.businessChallenges.description,
        approachEyebrow: service.approach.eyebrow,
        approachHeading: service.approach.heading,
        approachDesc: service.approach.description,
        whyEyebrow: service.whyTalentwave.eyebrow,
        whyHeading: service.whyTalentwave.heading,
        whyDesc: service.whyTalentwave.description,
        faqsEyebrow: service.faqs.eyebrow,
        faqsHeading: service.faqs.heading,
        relatedSlugs: service.relatedServices.map((r) => r.slug),
        seoTitle: service.seo.title,
        seoDescription: service.seo.description,
        seoKeywords: service.seo.keywords,
        status: PublishStatus.PUBLISHED,
        publishedAt: new Date(),
        orderIndex: sIndex,
      },
      create: {
        slug: service.slug,
        category: service.category,
        categoryNumber: service.categoryNumber,
        serviceNumber: service.serviceNumber,
        title: service.title,
        shortTitle: service.shortTitle,
        positioningStatement: service.positioningStatement,
        heroSupportingCopy: service.heroSupportingCopy,
        heroCapabilities: service.heroCapabilities,
        accentColor: service.visualIdentity.accentColor,
        ambientGlow: service.visualIdentity.ambientGlow,
        iconType: service.visualIdentity.iconType,
        diagramType: service.visualIdentity.diagramType,
        challengesEyebrow: service.businessChallenges.eyebrow,
        challengesHeading: service.businessChallenges.heading,
        challengesDesc: service.businessChallenges.description,
        approachEyebrow: service.approach.eyebrow,
        approachHeading: service.approach.heading,
        approachDesc: service.approach.description,
        whyEyebrow: service.whyTalentwave.eyebrow,
        whyHeading: service.whyTalentwave.heading,
        whyDesc: service.whyTalentwave.description,
        faqsEyebrow: service.faqs.eyebrow,
        faqsHeading: service.faqs.heading,
        relatedSlugs: service.relatedServices.map((r) => r.slug),
        seoTitle: service.seo.title,
        seoDescription: service.seo.description,
        seoKeywords: service.seo.keywords,
        status: PublishStatus.PUBLISHED,
        publishedAt: new Date(),
        orderIndex: sIndex,
      },
    });

    const serviceId = upsertedService.id;

    // Reset and seed children idempotently
    await prisma.serviceChallenge.deleteMany({ where: { serviceId } });
    if (service.businessChallenges.challenges.length > 0) {
      await prisma.serviceChallenge.createMany({
        data: service.businessChallenges.challenges.map((c, idx) => ({
          serviceId,
          title: c.title,
          description: c.description,
          symptom: c.symptom,
          orderIndex: idx,
        })),
      });
    }

    await prisma.serviceCapability.deleteMany({ where: { serviceId } });
    if (service.solution.capabilities.length > 0) {
      await prisma.serviceCapability.createMany({
        data: service.solution.capabilities.map((c, idx) => ({
          serviceId,
          title: c.title,
          description: c.description,
          tags: c.tags,
          orderIndex: idx,
        })),
      });
    }

    await prisma.serviceDeliverable.deleteMany({ where: { serviceId } });
    if (service.deliverables.items.length > 0) {
      await prisma.serviceDeliverable.createMany({
        data: service.deliverables.items.map((d, idx) => ({
          serviceId,
          title: d.title,
          category: d.category,
          description: d.description,
          format: d.format,
          items: d.items,
          orderIndex: idx,
        })),
      });
    }

    await prisma.serviceProcessStep.deleteMany({ where: { serviceId } });
    if (service.approach.steps.length > 0) {
      await prisma.serviceProcessStep.createMany({
        data: service.approach.steps.map((st, idx) => ({
          serviceId,
          step: st.step,
          title: st.title,
          tagline: st.tagline,
          description: st.description,
          outcome: st.outcome,
          orderIndex: idx,
        })),
      });
    }

    await prisma.serviceReason.deleteMany({ where: { serviceId } });
    if (service.whyTalentwave.reasons.length > 0) {
      await prisma.serviceReason.createMany({
        data: service.whyTalentwave.reasons.map((r, idx) => ({
          serviceId,
          title: r.title,
          description: r.description,
          practicalValue: r.practicalValue,
          orderIndex: idx,
        })),
      });
    }

    await prisma.serviceFaq.deleteMany({ where: { serviceId } });
    if (service.faqs.items.length > 0) {
      await prisma.serviceFaq.createMany({
        data: service.faqs.items.map((f, idx) => ({
          serviceId,
          question: f.question,
          answer: f.answer,
          orderIndex: idx,
        })),
      });
    }

    sIndex++;
  }
  console.log(`✅ Seeded ${serviceEntries.length} services with all child relations.`);

  // 4. Seed Blog Posts (5 Published, 1 Draft)
  console.log("📰 Seeding blog articles...");
  for (const article of BLOG_ARTICLES) {
    const postStatus = article.isPublished ? PublishStatus.PUBLISHED : PublishStatus.DRAFT;
    const upsertedPost = await prisma.blogPost.upsert({
      where: { slug: article.slug },
      update: {
        title: article.title,
        excerpt: article.excerpt,
        category: article.category,
        authorName: article.author.name,
        authorRole: article.author.role || null,
        authorAvatar: article.author.avatar || null,
        publishedAt: article.isPublished ? new Date(article.publishedAt) : null,
        publishedAtFormatted: article.publishedAtFormatted,
        readingTime: article.readingTime,
        coverImage: article.coverImage,
        coverImageAlt: article.coverImageAlt,
        featured: article.featured || false,
        status: postStatus,
        introduction: article.introduction,
        tableOfContents: article.tableOfContents as unknown as object,
        relatedSlugs: article.relatedSlugs || [],
        seoTitle: article.title,
        seoDescription: article.excerpt,
      },
      create: {
        slug: article.slug,
        title: article.title,
        excerpt: article.excerpt,
        category: article.category,
        authorName: article.author.name,
        authorRole: article.author.role || null,
        authorAvatar: article.author.avatar || null,
        publishedAt: article.isPublished ? new Date(article.publishedAt) : null,
        publishedAtFormatted: article.publishedAtFormatted,
        readingTime: article.readingTime,
        coverImage: article.coverImage,
        coverImageAlt: article.coverImageAlt,
        featured: article.featured || false,
        status: postStatus,
        introduction: article.introduction,
        tableOfContents: article.tableOfContents as unknown as object,
        relatedSlugs: article.relatedSlugs || [],
        seoTitle: article.title,
        seoDescription: article.excerpt,
      },
    });

    const postId = upsertedPost.id;
    await prisma.blogSection.deleteMany({ where: { postId } });
    if (article.sections.length > 0) {
      await prisma.blogSection.createMany({
        data: article.sections.map((sec, idx) => ({
          postId,
          sectionId: sec.id,
          heading: sec.heading,
          paragraphs: sec.paragraphs,
          keyTakeaway: sec.keyTakeaway || null,
          quote: sec.quote || null,
          bulletPoints: sec.bulletPoints || [],
          orderIndex: idx,
        })),
      });
    }
  }
  console.log(`✅ Seeded ${BLOG_ARTICLES.length} blog posts (5 PUBLISHED, 1 DRAFT).`);

  // 5. Seed Site Settings
  console.log("🔧 Seeding site settings...");
  await prisma.siteSetting.upsert({
    where: { key: "general" },
    update: {
      value: siteConfig as unknown as object,
      description: "Primary agency settings, contact details, social links, and studio operations",
    },
    create: {
      key: "general",
      value: siteConfig as unknown as object,
      description: "Primary agency settings, contact details, social links, and studio operations",
    },
  });
  console.log("✅ Seeded general site settings.");

  console.log("🎉 Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

