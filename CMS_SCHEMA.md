# Talentwave Digital — Custom CMS Schema Specification

## 1. Document Overview
This document specifies the database models for the Talentwave Digital Custom CMS (`cms.talentwavedigital.com`) and public website (`talentwavedigital.com`), powered by **Supabase PostgreSQL** and **Prisma ORM**.

> [!IMPORTANT]
> **Design Specification Only**: This document serves as the architectural reference for Phase 1. It is not an active database migration file. No database tables or schema migrations will be executed until Phase 2 is approved.

---

## 2. Publishing Workflow & Lifecycle

To eliminate conflicting states, content items use a single unified `PublishStatus` enum:

```mermaid
stateDiagram-v2
    [*] --> DRAFT : Creator drafts content
    DRAFT --> IN_REVIEW : Submitted for review
    IN_REVIEW --> PUBLISHED : Approved by Owner / Authorized Client
    IN_REVIEW --> DRAFT : Changes requested
    PUBLISHED --> DRAFT : Unpublished for major edits
    PUBLISHED --> ARCHIVED : Retired from public view
    ARCHIVED --> DRAFT : Restored as draft
```

- **`DRAFT`**: Work in progress. Never exposed to the public. Visible only in CMS and via signed Draft Preview.
- **`IN_REVIEW`**: Editorial draft ready for final review.
- **`PUBLISHED`**: Active and live. Returned by public website queries.
- **`ARCHIVED`**: Preserved for historical/audit purposes. Hidden from public website.

---

## 3. Prisma Schema Design Specification (`cms/prisma/schema.prisma`)

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum Role {
  OWNER
  CLIENT
}

enum PublishStatus {
  DRAFT
  IN_REVIEW
  PUBLISHED
  ARCHIVED
}

enum InquiryStatus {
  NEW
  CONTACTED
  QUALIFIED
  ARCHIVED
}

enum AuditAction {
  CREATE
  UPDATE
  DELETE
  STATUS_CHANGE
  LOGIN
  MEDIA_UPLOAD
}

// ==========================================
// USER & RBAC AUTHENTICATION
// ==========================================
model User {
  id           String     @id @default(cuid())
  email        String     @unique
  name         String
  passwordHash String     // Argon2id hash
  role         Role       @default(CLIENT)
  isActive     Boolean    @default(true)
  createdAt    DateTime   @default(now())
  updatedAt    DateTime   @updatedAt
  auditLogs    AuditLog[]

  @@map("users")
}

// ==========================================
// 11 SERVICES DATA MODEL
// ==========================================
model Service {
  id                   String               @id @default(cuid())
  slug                 String               @unique
  category             String
  categoryNumber       String
  serviceNumber        String
  title                String
  shortTitle           String
  positioningStatement String
  heroSupportingCopy   String
  heroCapabilities     String[]
  accentColor          String               @default("#0CC0FD")
  ambientGlow          String               @default("rgba(12, 192, 253, 0.15)")
  iconType             String               @default("BarChart3")
  diagramType          String               @default("funnel")
  challengesEyebrow    String               @default("THE BUSINESS CHALLENGE")
  challengesHeading    String
  challengesDesc       String
  challenges           ServiceChallenge[]
  capabilities         ServiceCapability[]
  deliverables         ServiceDeliverable[]
  approachEyebrow      String               @default("OUR METHODOLOGY")
  approachHeading      String
  approachDesc         String
  processSteps         ServiceProcessStep[]
  whyEyebrow           String               @default("WHY TALENTWAVE")
  whyHeading           String
  whyDesc              String
  whyReasons           ServiceReason[]
  faqsEyebrow          String               @default("FREQUENTLY ASKED QUESTIONS")
  faqsHeading          String
  faqs                 ServiceFaq[]
  relatedSlugs         String[]
  seoTitle             String
  seoDescription       String
  seoKeywords          String[]
  status               PublishStatus        @default(DRAFT)
  publishedAt          DateTime?
  orderIndex           Int                  @default(0)
  createdAt            DateTime             @default(now())
  updatedAt            DateTime             @updatedAt

  @@index([status])
  @@map("services")
}

model ServiceChallenge {
  id          String   @id @default(cuid())
  serviceId   String
  service     Service  @relation(fields: [serviceId], references: [id], onDelete: Cascade)
  title       String
  description String
  symptom     String
  orderIndex  Int      @default(0)

  @@index([serviceId])
  @@map("service_challenges")
}

model ServiceCapability {
  id          String   @id @default(cuid())
  serviceId   String
  service     Service  @relation(fields: [serviceId], references: [id], onDelete: Cascade)
  title       String
  description String
  tags        String[]
  orderIndex  Int      @default(0)

  @@index([serviceId])
  @@map("service_capabilities")
}

model ServiceDeliverable {
  id          String   @id @default(cuid())
  serviceId   String
  service     Service  @relation(fields: [serviceId], references: [id], onDelete: Cascade)
  title       String
  category    String
  description String
  format      String
  items       String[]
  orderIndex  Int      @default(0)

  @@index([serviceId])
  @@map("service_deliverables")
}

model ServiceProcessStep {
  id          String   @id @default(cuid())
  serviceId   String
  service     Service  @relation(fields: [serviceId], references: [id], onDelete: Cascade)
  step        String
  title       String
  tagline     String
  description String
  outcome     String
  orderIndex  Int      @default(0)

  @@index([serviceId])
  @@map("service_process_steps")
}

model ServiceReason {
  id             String   @id @default(cuid())
  serviceId      String
  service        Service  @relation(fields: [serviceId], references: [id], onDelete: Cascade)
  title          String
  description    String
  practicalValue String
  orderIndex     Int      @default(0)

  @@index([serviceId])
  @@map("service_reasons")
}

model ServiceFaq {
  id         String   @id @default(cuid())
  serviceId  String
  service    Service  @relation(fields: [serviceId], references: [id], onDelete: Cascade)
  question   String
  answer     String
  orderIndex Int      @default(0)

  @@index([serviceId])
  @@map("service_faqs")
}

// ==========================================
// BLOG & EDITORIAL DATA MODEL
// ==========================================
model BlogPost {
  id                   String        @id @default(cuid())
  slug                 String        @unique
  title                String
  excerpt              String
  category             String
  authorName           String
  authorRole           String?
  authorAvatar         String?
  publishedAt          DateTime?
  publishedAtFormatted String?
  readingTime          String        @default("5 min read")
  coverImage           String
  coverImageAlt        String
  featured             Boolean       @default(false)
  status               PublishStatus @default(DRAFT)
  introduction         String
  tableOfContents      Json
  sections             BlogSection[]
  relatedSlugs         String[]
  seoTitle             String
  seoDescription       String
  createdAt            DateTime      @default(now())
  updatedAt            DateTime      @updatedAt

  @@index([status])
  @@map("blog_posts")
}

model BlogSection {
  id           String   @id @default(cuid())
  postId       String
  post         BlogPost @relation(fields: [postId], references: [id], onDelete: Cascade)
  sectionId    String
  heading      String
  paragraphs   String[]
  keyTakeaway  String?
  quote        String?
  bulletPoints String[]
  orderIndex   Int      @default(0)

  @@index([postId])
  @@map("blog_sections")
}

model BlogCategory {
  id          String   @id @default(cuid())
  name        String   @unique
  slug        String   @unique
  description String?
  orderIndex  Int      @default(0)

  @@map("blog_categories")
}

// ==========================================
// SITE SETTINGS (KEY-VALUE CONFIGURATION)
// ==========================================
model SiteSetting {
  id          String   @id @default(cuid())
  key         String   @unique
  value       Json
  description String?
  updatedAt   DateTime @updatedAt

  @@map("site_settings")
}

// ==========================================
// INQUIRY LEADS & PIPELINE
// ==========================================
model InquiryLead {
  id        String        @id @default(cuid())
  name      String
  phone     String
  email     String?
  company   String?
  service   String
  budget    String?
  message   String
  status    InquiryStatus @default(NEW)
  notes     String?
  createdAt DateTime      @default(now())
  updatedAt DateTime      @updatedAt

  @@index([status])
  @@map("inquiry_leads")
}

// ==========================================
// MEDIA ASSET REGISTRY
// ==========================================
model MediaAsset {
  id         String   @id @default(cuid())
  filename   String
  publicUrl  String
  storagePath String
  mimeType   String
  sizeBytes  Int
  altText    String
  width      Int?
  height     Int?
  createdAt  DateTime @default(now())

  @@map("media_assets")
}

// ==========================================
// AUDIT LOGGING
// ==========================================
model AuditLog {
  id         String      @id @default(cuid())
  userId     String?
  user       User?       @relation(fields: [userId], references: [id], onDelete: SetNull)
  action     AuditAction
  entityType String
  entityId   String?
  details    Json?
  ipAddress  String?
  createdAt  DateTime    @default(now())

  @@index([userId])
  @@index([entityType, entityId])
  @@map("audit_logs")
}
```

---

## 4. Query Protection Rule
Public queries on `talentwavedigital.com` must **always** enforce:
```typescript
where: {
  status: "PUBLISHED"
}
```
Draft, in-review, or archived content is strictly excluded from public consumption.
