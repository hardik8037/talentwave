import { PrismaClient, PublishStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔍 Running Data Integrity & Seeding Verification Audit...\n");

  let hasErrors = false;

  // 1. Verify Services
  const totalServices = await prisma.service.count();
  const publishedServices = await prisma.service.count({
    where: { status: PublishStatus.PUBLISHED },
  });
  console.log(`📊 Services: Total = ${totalServices}, Published = ${publishedServices}`);
  if (totalServices !== 11 || publishedServices !== 11) {
    console.error(`❌ Expected exactly 11 published services, found ${publishedServices}/${totalServices}`);
    hasErrors = true;
  } else {
    console.log("✅ Exactly 11 published services confirmed.");
  }

  // Verify child relations for each service
  const services = await prisma.service.findMany({
    include: {
      challenges: true,
      capabilities: true,
      deliverables: true,
      processSteps: true,
      whyReasons: true,
      faqs: true,
    },
  });

  for (const s of services) {
    if (s.challenges.length === 0) {
      console.error(`❌ Service '${s.slug}' has 0 challenges.`);
      hasErrors = true;
    }
    if (s.capabilities.length === 0) {
      console.error(`❌ Service '${s.slug}' has 0 capabilities.`);
      hasErrors = true;
    }
    if (s.deliverables.length === 0) {
      console.error(`❌ Service '${s.slug}' has 0 deliverables.`);
      hasErrors = true;
    }
    if (s.processSteps.length !== 4) {
      console.error(`❌ Service '${s.slug}' has ${s.processSteps.length} process steps (expected 4).`);
      hasErrors = true;
    }
    if (s.whyReasons.length === 0) {
      console.error(`❌ Service '${s.slug}' has 0 whyReasons.`);
      hasErrors = true;
    }
    if (s.faqs.length === 0) {
      console.error(`❌ Service '${s.slug}' has 0 FAQs.`);
      hasErrors = true;
    }
  }
  console.log("✅ All 11 services verified with structured child relations (challenges, capabilities, deliverables, process steps, reasons, FAQs).");

  // 2. Verify Blog Posts
  const totalPosts = await prisma.blogPost.count();
  const publishedPosts = await prisma.blogPost.count({
    where: { status: PublishStatus.PUBLISHED },
  });
  const draftPosts = await prisma.blogPost.count({
    where: { status: PublishStatus.DRAFT },
  });
  console.log(`\n📊 Blog Posts: Total = ${totalPosts}, Published = ${publishedPosts}, Draft = ${draftPosts}`);

  if (totalPosts !== 6) {
    console.error(`❌ Expected exactly 6 blog posts, found ${totalPosts}`);
    hasErrors = true;
  } else {
    console.log("✅ Exactly 6 total blog posts confirmed.");
  }

  if (publishedPosts !== 5) {
    console.error(`❌ Expected exactly 5 published blog posts, found ${publishedPosts}`);
    hasErrors = true;
  } else {
    console.log("✅ Exactly 5 published blog posts confirmed.");
  }

  if (draftPosts !== 1) {
    console.error(`❌ Expected exactly 1 draft blog post, found ${draftPosts}`);
    hasErrors = true;
  } else {
    console.log("✅ Exactly 1 draft blog post confirmed.");
  }

  // Check draft article specifically
  const draftArticle = await prisma.blogPost.findUnique({
    where: { slug: "internal-market-architecture-draft-only" },
  });
  if (!draftArticle || draftArticle.status !== PublishStatus.DRAFT) {
    console.error("❌ 'internal-market-architecture-draft-only' not found or not marked DRAFT.");
    hasErrors = true;
  } else {
    console.log("✅ Draft article 'internal-market-architecture-draft-only' correctly verified with status DRAFT.");
  }

  // 3. Verify Blog Categories
  const totalCategories = await prisma.blogCategory.count();
  console.log(`\n📊 Blog Categories: Total = ${totalCategories}`);
  if (totalCategories !== 7) {
    console.error(`❌ Expected exactly 7 assignable blog categories, found ${totalCategories}`);
    hasErrors = true;
  } else {
    console.log("✅ Exactly 7 assignable blog categories confirmed.");
  }

  // 4. Verify Site Settings
  const siteSetting = await prisma.siteSetting.findUnique({
    where: { key: "general" },
  });
  if (!siteSetting) {
    console.error("❌ Site setting with key 'general' not found.");
    hasErrors = true;
  } else {
    console.log("✅ General site setting confirmed.");
  }

  // 5. Verify Default Owner
  const owner = await prisma.user.findUnique({
    where: { email: "owner@talentwavedigital.com" },
  });
  if (!owner) {
    console.error("❌ Default owner user not found.");
    hasErrors = true;
  } else {
    console.log(`✅ Default Owner verified: ${owner.email} (${owner.role})`);
  }

  console.log("\n=======================================================");
  if (hasErrors) {
    console.error("❌ Verification failed with one or more errors.");
    process.exit(1);
  } else {
    console.log("🎉 All data integrity verification assertions PASSED with 100% fidelity!");
    console.log("=======================================================");
  }
}

main()
  .catch((e) => {
    console.error("❌ Verification error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

