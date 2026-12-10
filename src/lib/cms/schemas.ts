import { z } from "zod";

export const EDITORIAL_STATUS_VALUES = [
  "draft",
  "in_review",
  "published",
  "archived",
] as const;

export const cmsMediaSizeSchema = z
  .object({
    url: z.string().nullable().optional(),
    width: z.number().nullable().optional(),
    height: z.number().nullable().optional(),
    mimeType: z.string().nullable().optional(),
    filesize: z.number().nullable().optional(),
    filename: z.string().nullable().optional(),
  })
  .passthrough();

export const cmsMediaSchema = z
  .object({
    id: z.union([z.string(), z.number()]),
    isDecorative: z.boolean().nullable().optional(),
    altText: z.string().nullable().optional(),
    caption: z.string().nullable().optional(),
    sourcePath: z.string().nullable().optional(),
    sha256: z.string().nullable().optional(),
    url: z.string().nullable().optional(),
    thumbnailURL: z.string().nullable().optional(),
    filename: z.string().nullable().optional(),
    mimeType: z.string().nullable().optional(),
    filesize: z.number().nullable().optional(),
    width: z.number().nullable().optional(),
    height: z.number().nullable().optional(),
    sizes: z
      .object({
        thumbnail: cmsMediaSizeSchema.optional(),
        card: cmsMediaSizeSchema.optional(),
        hero: cmsMediaSizeSchema.optional(),
      })
      .partial()
      .nullable()
      .optional(),
  })
  .passthrough();

export type CmsMedia = z.infer<typeof cmsMediaSchema>;

export const cmsSeoSchema = z
  .object({
    seoTitle: z.string().nullable().optional(),
    metaDescription: z.string().nullable().optional(),
    canonicalUrl: z.string().nullable().optional(),
    seoKeywords: z
      .array(
        z.object({
          keyword: z.string(),
        })
      )
      .nullable()
      .optional(),
    ogTitle: z.string().nullable().optional(),
    ogDescription: z.string().nullable().optional(),
    twitterTitle: z.string().nullable().optional(),
    twitterDescription: z.string().nullable().optional(),
    ogImage: z.union([z.string(), cmsMediaSchema]).nullable().optional(),
    robots: z
      .object({
        noIndex: z.boolean().nullable().optional(),
        noFollow: z.boolean().nullable().optional(),
      })
      .nullable()
      .optional(),
  })
  .passthrough();

export type CmsSeo = z.infer<typeof cmsSeoSchema>;

export const cmsAeoSchema = z
  .object({
    contentType: z.string().nullable().optional(),
    directAnswer: z.string().nullable().optional(),
    keyTakeaways: z
      .array(
        z.object({
          id: z.string().nullable().optional(),
          text: z.string(),
        })
      )
      .nullable()
      .optional(),
    reviewedBy: z.string().nullable().optional(),
    lastVerifiedAt: z.string().nullable().optional(),
    references: z
      .array(
        z.object({
          id: z.string().nullable().optional(),
          label: z.string(),
          url: z.string(),
        })
      )
      .nullable()
      .optional(),
  })
  .passthrough();

export type CmsAeo = z.infer<typeof cmsAeoSchema>;

export const cmsLexicalTextNodeSchema = z
  .object({
    type: z.literal("text"),
    text: z.string().default(""),
    format: z.union([z.number(), z.string()]).optional(),
    mode: z.string().optional(),
    style: z.string().optional(),
    detail: z.number().optional(),
    version: z.number().optional(),
  })
  .passthrough();

export type CmsLexicalTextNode = z.infer<typeof cmsLexicalTextNodeSchema>;

export const cmsSectionAnchorFieldsSchema = z
  .object({
    blockType: z.literal("sectionAnchor"),
    anchorId: z.string(),
    label: z.string().nullable().optional(),
    blockName: z.string().nullable().optional(),
  })
  .passthrough();

export const cmsCalloutFieldsSchema = z
  .object({
    blockType: z.literal("callout"),
    tone: z.enum(["info", "highlight", "warning"]).default("info"),
    heading: z.string().nullable().optional(),
    body: z.string(),
    blockName: z.string().nullable().optional(),
  })
  .passthrough();

export const cmsKeyTakeawaysFieldsSchema = z
  .object({
    blockType: z.literal("keyTakeaways"),
    heading: z.string().nullable().optional(),
    items: z
      .array(
        z.object({
          point: z.string(),
        })
      )
      .default([]),
    blockName: z.string().nullable().optional(),
  })
  .passthrough();

export const cmsSafeEmbedFieldsSchema = z
  .object({
    blockType: z.literal("safeEmbed"),
    embedUrl: z.string(),
    title: z.string(),
    caption: z.string().nullable().optional(),
    blockName: z.string().nullable().optional(),
  })
  .passthrough();

export const cmsLexicalBlockFieldsSchema = z.discriminatedUnion("blockType", [
  cmsSectionAnchorFieldsSchema,
  cmsCalloutFieldsSchema,
  cmsKeyTakeawaysFieldsSchema,
  cmsSafeEmbedFieldsSchema,
]);

export type CmsLexicalBlockFields = z.infer<typeof cmsLexicalBlockFieldsSchema>;

export interface CmsLexicalNode {
  type: string;
  tag?: string;
  listType?: string;
  start?: number;
  value?: number | CmsMedia | string;
  checked?: boolean;
  text?: string;
  format?: number | string;
  indent?: number;
  direction?: string | null;
  style?: string;
  detail?: number;
  mode?: string;
  version?: number;
  fields?: Record<string, unknown>;
  relationTo?: string;
  url?: string;
  newTab?: boolean;
  children?: CmsLexicalNode[];
}

export const cmsLexicalNodeSchema: z.ZodType<CmsLexicalNode> = z.lazy(() =>
  z
    .object({
      type: z.string(),
      tag: z.string().optional(),
      listType: z.string().optional(),
      start: z.number().optional(),
      value: z.union([z.number(), z.string(), cmsMediaSchema]).optional(),
      checked: z.boolean().optional(),
      text: z.string().optional(),
      format: z.union([z.number(), z.string()]).optional(),
      indent: z.number().optional(),
      direction: z.string().nullable().optional(),
      style: z.string().optional(),
      detail: z.number().optional(),
      mode: z.string().optional(),
      version: z.number().optional(),
      fields: z.record(z.string(), z.unknown()).optional(),
      relationTo: z.string().optional(),
      url: z.string().optional(),
      newTab: z.boolean().optional(),
      children: z.array(cmsLexicalNodeSchema).optional(),
    })
    .passthrough()
);

export const cmsLexicalStateSchema = z
  .object({
    root: z
      .object({
        type: z.literal("root").optional().default("root"),
        children: z.array(cmsLexicalNodeSchema).default([]),
        direction: z.string().nullable().optional(),
        format: z.union([z.string(), z.number()]).optional(),
        indent: z.number().optional(),
        version: z.number().optional(),
      })
      .passthrough(),
  })
  .passthrough();

export type CmsLexicalState = z.infer<typeof cmsLexicalStateSchema>;

const cmsSectionIntroSchema = z
  .object({
    eyebrow: z.string().nullable().optional(),
    heading: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
  })
  .nullable()
  .optional();

export const cmsRelatedServiceSummarySchema = z
  .object({
    id: z.union([z.string(), z.number()]),
    slug: z.string(),
    title: z.string(),
    category: z.string().nullable().optional(),
    shortDescription: z.string().nullable().optional(),
  })
  .passthrough();

export const cmsServiceSchema = z
  .object({
    id: z.union([z.string(), z.number()]),
    title: z.string(),
    shortTitle: z.string().nullable().optional(),
    slug: z.string(),
    legacyId: z.string().nullable().optional(),
    category: z.string().nullable().optional(),
    categoryNumber: z.string().nullable().optional(),
    serviceNumber: z.string().nullable().optional(),
    shortDescription: z.string(),
    heroSupportingCopy: z.string().nullable().optional(),
    heroCapabilities: z
      .array(
        z.object({
          capability: z.string(),
        })
      )
      .nullable()
      .optional(),
    fullDescription: cmsLexicalStateSchema.nullable().optional(),
    featuredImage: z.union([z.string(), cmsMediaSchema]).nullable().optional(),
    icon: z.string().nullable().optional(),
    visualIdentity: z
      .object({
        accentColor: z.string().nullable().optional(),
        ambientGlow: z.string().nullable().optional(),
        diagramType: z
          .enum(["funnel", "matrix", "system", "architecture", "workflow", "timeline"])
          .nullable()
          .optional(),
      })
      .nullable()
      .optional(),
    challengesSection: cmsSectionIntroSchema,
    challenges: z
      .array(
        z.object({
          title: z.string(),
          symptom: z.string(),
          description: z.string(),
        })
      )
      .nullable()
      .optional(),
    capabilitiesSection: cmsSectionIntroSchema,
    features: z
      .array(
        z.object({
          title: z.string(),
          description: z.string(),
          tags: z
            .array(z.object({ tag: z.string() }))
            .nullable()
            .optional(),
        })
      )
      .nullable()
      .optional(),
    deliverablesSection: cmsSectionIntroSchema,
    deliverables: z
      .array(
        z.object({
          title: z.string(),
          category: z.string().nullable().optional(),
          format: z.string().nullable().optional(),
          description: z.string(),
          items: z
            .array(z.object({ item: z.string() }))
            .nullable()
            .optional(),
        })
      )
      .nullable()
      .optional(),
    approachSection: cmsSectionIntroSchema,
    processSteps: z
      .array(
        z.object({
          stepNumber: z.string(),
          title: z.string(),
          tagline: z.string().nullable().optional(),
          description: z.string(),
          outcome: z.string().nullable().optional(),
        })
      )
      .nullable()
      .optional(),
    whySection: cmsSectionIntroSchema,
    benefits: z
      .array(
        z.object({
          title: z.string(),
          description: z.string(),
          practicalValue: z.string().nullable().optional(),
        })
      )
      .nullable()
      .optional(),
    faqsSection: cmsSectionIntroSchema,
    faqs: z
      .array(
        z.object({
          question: z.string(),
          answer: z.string(),
        })
      )
      .nullable()
      .optional(),
    relatedServices: z
      .array(z.union([z.string(), cmsRelatedServiceSummarySchema]))
      .nullable()
      .optional(),
    sortOrder: z.number().nullable().optional(),
    editorialStatus: z.enum(EDITORIAL_STATUS_VALUES).optional(),
    _status: z.enum(["draft", "published"]).optional(),
    publishedAt: z.string().nullable().optional(),
    updatedAt: z.string().nullable().optional(),
    aeo: cmsAeoSchema.nullable().optional(),
    seo: cmsSeoSchema.nullable().optional(),
  })
  .passthrough();

export type CmsService = z.infer<typeof cmsServiceSchema>;

export const cmsBlogCategorySchema = z
  .object({
    id: z.union([z.string(), z.number()]),
    name: z.string(),
    slug: z.string(),
    legacyId: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    sortOrder: z.number().nullable().optional(),
    seo: cmsSeoSchema.nullable().optional(),
  })
  .passthrough();

export type CmsBlogCategory = z.infer<typeof cmsBlogCategorySchema>;

export const cmsFaqItemSchema = z.object({
  question: z.string(),
  answer: z.string(),
});

export type CmsFaqItem = z.infer<typeof cmsFaqItemSchema>;

export const cmsRelatedPostSummarySchema = z
  .object({
    id: z.union([z.string(), z.number()]),
    title: z.string(),
    slug: z.string(),
    excerpt: z.string(),
    featuredImage: z.union([z.string(), cmsMediaSchema]).nullable().optional(),
    category: z.union([z.string(), cmsBlogCategorySchema]).nullable().optional(),
    authorDisplayName: z.string().nullable().optional(),
    authorRole: z.string().nullable().optional(),
    authorBio: z.string().nullable().optional(),
    authorImage: z.union([z.string(), cmsMediaSchema]).nullable().optional(),
    authorProfileUrl: z.string().nullable().optional(),
    readingTime: z.number().nullable().optional(),
    editorialStatus: z.enum(EDITORIAL_STATUS_VALUES).optional(),
    _status: z.enum(["draft", "published"]).optional(),
    publishedAt: z.string().nullable().optional(),
    updatedAt: z.string().nullable().optional(),
  })
  .passthrough();

export const cmsBlogPostSchema = z
  .object({
    id: z.union([z.string(), z.number()]),
    title: z.string(),
    slug: z.string(),
    legacyId: z.string().nullable().optional(),
    excerpt: z.string(),
    featuredImage: z.union([z.string(), cmsMediaSchema]).nullable().optional(),
    content: cmsLexicalStateSchema.nullable().optional(),
    tableOfContents: z
      .array(
        z.object({
          anchorId: z.string(),
          label: z.string(),
        })
      )
      .nullable()
      .optional(),
    tags: z
      .array(z.object({ tag: z.string() }))
      .nullable()
      .optional(),
    relatedPosts: z
      .array(z.union([z.string(), cmsRelatedPostSummarySchema]))
      .nullable()
      .optional(),
    category: z.union([z.string(), cmsBlogCategorySchema]),
    authorDisplayName: z.string().nullable().optional(),
    authorRole: z.string().nullable().optional(),
    authorBio: z.string().nullable().optional(),
    authorImage: z.union([z.string(), cmsMediaSchema]).nullable().optional(),
    authorProfileUrl: z.string().nullable().optional(),
    faqs: z.array(cmsFaqItemSchema).nullable().optional(),
    readingTime: z.number().nullable().optional(),
    featured: z.boolean().nullable().optional(),
    editorialStatus: z.enum(EDITORIAL_STATUS_VALUES).optional(),
    _status: z.enum(["draft", "published"]).optional(),
    publishedAt: z.string().nullable().optional(),
    updatedAt: z.string().nullable().optional(),
    createdAt: z.string().nullable().optional(),
    aeo: cmsAeoSchema.nullable().optional(),
    seo: cmsSeoSchema.nullable().optional(),
  })
  .passthrough();

export type CmsBlogPost = z.infer<typeof cmsBlogPostSchema>;

export const cmsPageHeroConfigSchema = z
  .object({
    topTag: z.string().nullable().optional(),
    leftWord: z.string().nullable().optional(),
    rightWord: z.string().nullable().optional(),
    manifestoBadge: z.string().nullable().optional(),
    manifestoHeading: z.string().nullable().optional(),
    manifestoBody: z.string().nullable().optional(),
    cornerPillars: z.string().nullable().optional(),
    ctaLabel: z.string().nullable().optional(),
    ctaHref: z.string().nullable().optional(),
  })
  .passthrough();

export type CmsPageHeroConfig = z.infer<typeof cmsPageHeroConfigSchema>;

export const cmsPageLegalMetaSchema = z
  .object({
    badgeLabel: z.string().nullable().optional(),
    lastUpdatedLabel: z.string().nullable().optional(),
    effectiveDateLabel: z.string().nullable().optional(),
    showContactCard: z.boolean().nullable().optional(),
  })
  .passthrough();

export type CmsPageLegalMeta = z.infer<typeof cmsPageLegalMetaSchema>;

export const cmsPageHeroSectionBlockSchema = z
  .object({
    id: z.string().nullable().optional(),
    blockName: z.string().nullable().optional(),
    blockType: z.literal("heroSection"),
    eyebrow: z.string().nullable().optional(),
    heading: z.string(),
    highlightedWord: z.string().nullable().optional(),
    subheading: z.string().nullable().optional(),
    primaryCtaLabel: z.string().nullable().optional(),
    primaryCtaHref: z.string().nullable().optional(),
    secondaryCtaLabel: z.string().nullable().optional(),
    secondaryCtaHref: z.string().nullable().optional(),
    highlights: z
      .array(
        z.object({
          id: z.string().nullable().optional(),
          text: z.string(),
        })
      )
      .nullable()
      .optional(),
    sidePanel: z
      .object({
        eyebrow: z.string().nullable().optional(),
        title: z.string().nullable().optional(),
        items: z
          .array(
            z.object({
              id: z.string().nullable().optional(),
              title: z.string(),
              tagline: z.string().nullable().optional(),
              bullets: z
                .array(
                  z.object({
                    id: z.string().nullable().optional(),
                    label: z.string(),
                  })
                )
                .nullable()
                .optional(),
            })
          )
          .nullable()
          .optional(),
      })
      .nullable()
      .optional(),
    media: z.union([z.string(), cmsMediaSchema]).nullable().optional(),
    mobileMedia: z.union([z.string(), cmsMediaSchema]).nullable().optional(),
    directAnswer: z.string().nullable().optional(),
  })
  .passthrough();

export const cmsPageRichContentBlockSchema = z
  .object({
    id: z.string().nullable().optional(),
    blockName: z.string().nullable().optional(),
    blockType: z.literal("richContent"),
    eyebrow: z.string().nullable().optional(),
    sectionTag: z.string().nullable().optional(),
    sectionTitle: z.string().nullable().optional(),
    maxWidth: z.enum(["narrow", "wide"]).nullable().optional(),
    directAnswer: z.string().nullable().optional(),
    body: cmsLexicalStateSchema,
  })
  .passthrough();

export const cmsPageFeatureGridBlockSchema = z
  .object({
    id: z.string().nullable().optional(),
    blockName: z.string().nullable().optional(),
    blockType: z.literal("featureGrid"),
    eyebrow: z.string().nullable().optional(),
    sectionTag: z.string().nullable().optional(),
    layoutVariant: z
      .enum(["pillars-3", "disciplines-interactive", "services-pillars"])
      .nullable()
      .optional(),
    sectionTitle: z.string(),
    sectionDescription: z.string().nullable().optional(),
    primaryLinkLabel: z.string().nullable().optional(),
    primaryLinkHref: z.string().nullable().optional(),
    items: z
      .array(
        z.object({
          id: z.string().nullable().optional(),
          stepLabel: z.string().nullable().optional(),
          title: z.string(),
          tag: z.string().nullable().optional(),
          role: z.string().nullable().optional(),
          iconKey: z.string().nullable().optional(),
          description: z.string(),
          inputsFrom: z.string().nullable().optional(),
          compoundsWith: z.string().nullable().optional(),
          businessImpact: z.string().nullable().optional(),
          href: z.string().nullable().optional(),
          highlights: z
            .array(
              z.object({
                id: z.string().nullable().optional(),
                label: z.string(),
              })
            )
            .nullable()
            .optional(),
        })
      )
      .nullable()
      .optional(),
  })
  .passthrough();

export const cmsPageProcessStepsBlockSchema = z
  .object({
    id: z.string().nullable().optional(),
    blockName: z.string().nullable().optional(),
    blockType: z.literal("processSteps"),
    eyebrow: z.string().nullable().optional(),
    sectionTag: z.string().nullable().optional(),
    layoutVariant: z
      .enum(["timeline", "interactive-tabs", "cards-3"])
      .nullable()
      .optional(),
    sectionTitle: z.string(),
    sectionDescription: z.string().nullable().optional(),
    steps: z
      .array(
        z.object({
          id: z.string().nullable().optional(),
          stepLabel: z.string().nullable().optional(),
          title: z.string(),
          tagline: z.string().nullable().optional(),
          description: z.string(),
          deliverable: z.string().nullable().optional(),
          iconKey: z.string().nullable().optional(),
          focusItems: z
            .array(
              z.object({
                id: z.string().nullable().optional(),
                item: z.string(),
              })
            )
            .nullable()
            .optional(),
        })
      )
      .nullable()
      .optional(),
  })
  .passthrough();

export const cmsPageComparisonTableBlockSchema = z
  .object({
    id: z.string().nullable().optional(),
    blockName: z.string().nullable().optional(),
    blockType: z.literal("comparisonTable"),
    eyebrow: z.string().nullable().optional(),
    sectionTag: z.string().nullable().optional(),
    heading: z.string(),
    highlightedPhrase: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    leftColumnLabel: z.string().nullable().optional(),
    rightColumnLabel: z.string().nullable().optional(),
    rows: z
      .array(
        z.object({
          id: z.string().nullable().optional(),
          title: z.string(),
          connectedApproach: z.string(),
          traditionalAgency: z.string(),
        })
      )
      .nullable()
      .optional(),
  })
  .passthrough();

export const cmsPagePrincipleRowsBlockSchema = z
  .object({
    id: z.string().nullable().optional(),
    blockName: z.string().nullable().optional(),
    blockType: z.literal("principleRows"),
    eyebrow: z.string().nullable().optional(),
    sectionTag: z.string().nullable().optional(),
    heading: z.string(),
    highlightedPhrase: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    items: z
      .array(
        z.object({
          id: z.string().nullable().optional(),
          stepLabel: z.string().nullable().optional(),
          title: z.string(),
          tag: z.string().nullable().optional(),
          statement: z.string().nullable().optional(),
          description: z.string(),
        })
      )
      .nullable()
      .optional(),
  })
  .passthrough();

export const cmsPageCaseShowcaseBlockSchema = z
  .object({
    id: z.string().nullable().optional(),
    blockName: z.string().nullable().optional(),
    blockType: z.literal("caseShowcase"),
    eyebrow: z.string().nullable().optional(),
    sectionTag: z.string().nullable().optional(),
    heading: z.string(),
    description: z.string().nullable().optional(),
    ctaLabel: z.string().nullable().optional(),
    ctaHref: z.string().nullable().optional(),
    cases: z
      .array(
        z.object({
          id: z.string().nullable().optional(),
          number: z.string().nullable().optional(),
          categoryKey: z.enum(["web", "ads", "brand", "ai"]).nullable().optional(),
          categoryLabel: z.string().nullable().optional(),
          title: z.string(),
          clientArchetype: z.string().nullable().optional(),
          tagline: z.string().nullable().optional(),
          description: z.string(),
          primaryMetric: z.string().nullable().optional(),
          secondaryMetric: z.string().nullable().optional(),
          badgeText: z.string().nullable().optional(),
          deliverables: z
            .array(
              z.object({
                id: z.string().nullable().optional(),
                label: z.string(),
              })
            )
            .nullable()
            .optional(),
          href: z.string().nullable().optional(),
          previewMedia: z.union([z.string(), cmsMediaSchema]).nullable().optional(),
        })
      )
      .nullable()
      .optional(),
  })
  .passthrough();

export const cmsPageFaqSectionBlockSchema = z
  .object({
    id: z.string().nullable().optional(),
    blockName: z.string().nullable().optional(),
    blockType: z.literal("faqSection"),
    eyebrow: z.string().nullable().optional(),
    sectionTitle: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    emitFaqSchema: z.boolean().nullable().optional(),
    faqs: z.array(cmsFaqItemSchema).nullable().optional(),
  })
  .passthrough();

export const cmsPageMediaShowcaseBlockSchema = z
  .object({
    id: z.string().nullable().optional(),
    blockName: z.string().nullable().optional(),
    blockType: z.literal("mediaShowcase"),
    title: z.string().nullable().optional(),
    caption: z.string().nullable().optional(),
    media: z.union([z.string(), cmsMediaSchema]),
  })
  .passthrough();

export const cmsPageCallToActionBlockSchema = z
  .object({
    id: z.string().nullable().optional(),
    blockName: z.string().nullable().optional(),
    blockType: z.literal("callToAction"),
    badgeText: z.string().nullable().optional(),
    heading: z.string(),
    highlightedPhrase: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    buttonLabel: z.string(),
    buttonHref: z.string(),
    secondaryButtonLabel: z.string().nullable().optional(),
    secondaryButtonHref: z.string().nullable().optional(),
    showContactMeta: z.boolean().nullable().optional(),
  })
  .passthrough();

export const cmsPageNewsletterSectionBlockSchema = z
  .object({
    id: z.string().nullable().optional(),
    blockName: z.string().nullable().optional(),
    blockType: z.literal("newsletterSection"),
    badgeText: z.string().nullable().optional(),
    heading: z.string(),
    highlightedPhrase: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    emailPlaceholder: z.string().nullable().optional(),
    submitLabel: z.string().nullable().optional(),
    privacyNote: z.string().nullable().optional(),
    isSubscriptionEnabled: z.boolean().nullable().optional(),
  })
  .passthrough();

export const cmsPageContactFormSectionBlockSchema = z
  .object({
    id: z.string().nullable().optional(),
    blockName: z.string().nullable().optional(),
    blockType: z.literal("contactFormSection"),
    eyebrow: z.string().nullable().optional(),
    sectionTag: z.string().nullable().optional(),
    heading: z.string(),
    description: z.string().nullable().optional(),
    formTitle: z.string().nullable().optional(),
    submitButtonLabel: z.string().nullable().optional(),
    formSubtitle: z.string().nullable().optional(),
    successHeading: z.string().nullable().optional(),
    successMessage: z.string().nullable().optional(),
    serviceOptions: z
      .array(
        z.object({
          id: z.string().nullable().optional(),
          label: z.string(),
        })
      )
      .nullable()
      .optional(),
    budgetOptions: z
      .array(
        z.object({
          id: z.string().nullable().optional(),
          label: z.string(),
        })
      )
      .nullable()
      .optional(),
    showStudioDetails: z.boolean().nullable().optional(),
  })
  .passthrough();

export const cmsPageImageTextSectionBlockSchema = z
  .object({
    id: z.string().nullable().optional(),
    blockName: z.string().nullable().optional(),
    blockType: z.literal("imageTextSection"),
    eyebrow: z.string().nullable().optional(),
    sectionTag: z.string().nullable().optional(),
    alignment: z.enum(["image-right", "image-left"]).nullable().optional(),
    heading: z.string(),
    highlightedPhrase: z.string().nullable().optional(),
    copy: cmsLexicalStateSchema,
    desktopMedia: z.union([z.string(), cmsMediaSchema]).nullable().optional(),
    mobileMedia: z.union([z.string(), cmsMediaSchema]).nullable().optional(),
    ctaLabel: z.string().nullable().optional(),
    ctaHref: z.string().nullable().optional(),
  })
  .passthrough();

export const cmsPageImageGalleryBlockSchema = z
  .object({
    id: z.string().nullable().optional(),
    blockName: z.string().nullable().optional(),
    blockType: z.literal("imageGallery"),
    eyebrow: z.string().nullable().optional(),
    sectionTag: z.string().nullable().optional(),
    columns: z.enum(["2", "3", "4"]).nullable().optional(),
    heading: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    items: z
      .array(
        z.object({
          id: z.string().nullable().optional(),
          title: z.string().nullable().optional(),
          caption: z.string().nullable().optional(),
          desktopMedia: z.union([z.string(), cmsMediaSchema]).nullable().optional(),
          mobileMedia: z.union([z.string(), cmsMediaSchema]).nullable().optional(),
          href: z.string().nullable().optional(),
        })
      )
      .nullable()
      .optional(),
  })
  .passthrough();

export const cmsPageServicesShowcaseBlockSchema = z
  .object({
    id: z.string().nullable().optional(),
    blockName: z.string().nullable().optional(),
    blockType: z.literal("servicesShowcase"),
    eyebrow: z.string().nullable().optional(),
    sectionTag: z.string().nullable().optional(),
    layoutVariant: z.enum(["cards-grid", "editorial-list"]).nullable().optional(),
    heading: z.string(),
    highlightedPhrase: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    useAllPublishedServices: z.boolean().nullable().optional(),
    selectedServices: z
      .array(z.union([z.string(), cmsRelatedServiceSummarySchema]))
      .nullable()
      .optional(),
    ctaLabel: z.string().nullable().optional(),
    ctaHref: z.string().nullable().optional(),
  })
  .passthrough();

export const cmsPageStatisticsSectionBlockSchema = z
  .object({
    id: z.string().nullable().optional(),
    blockName: z.string().nullable().optional(),
    blockType: z.literal("statisticsSection"),
    eyebrow: z.string().nullable().optional(),
    sectionTag: z.string().nullable().optional(),
    heading: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    metrics: z
      .array(
        z.object({
          id: z.string().nullable().optional(),
          value: z.string(),
          label: z.string(),
          context: z.string().nullable().optional(),
          sourceNote: z.string().nullable().optional(),
        })
      )
      .nullable()
      .optional(),
  })
  .passthrough();

export const cmsPageTestimonialsSectionBlockSchema = z
  .object({
    id: z.string().nullable().optional(),
    blockName: z.string().nullable().optional(),
    blockType: z.literal("testimonialsSection"),
    eyebrow: z.string().nullable().optional(),
    sectionTag: z.string().nullable().optional(),
    heading: z.string(),
    description: z.string().nullable().optional(),
    items: z
      .array(
        z.object({
          id: z.string().nullable().optional(),
          quote: z.string(),
          authorName: z.string(),
          authorRole: z.string().nullable().optional(),
          company: z.string().nullable().optional(),
          verifiedPermission: z.boolean().nullable().optional(),
        })
      )
      .nullable()
      .optional(),
  })
  .passthrough();

export const cmsPagePricingSectionBlockSchema = z
  .object({
    id: z.string().nullable().optional(),
    blockName: z.string().nullable().optional(),
    blockType: z.literal("pricingSection"),
    eyebrow: z.string().nullable().optional(),
    sectionTag: z.string().nullable().optional(),
    heading: z.string(),
    highlightedPhrase: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    tiers: z
      .array(
        z.object({
          id: z.string().nullable().optional(),
          name: z.string(),
          badge: z.string().nullable().optional(),
          highlighted: z.boolean().nullable().optional(),
          priceLabel: z.string(),
          billingPeriod: z.string().nullable().optional(),
          description: z.string().nullable().optional(),
          features: z
            .array(
              z.object({
                id: z.string().nullable().optional(),
                label: z.string(),
              })
            )
            .nullable()
            .optional(),
          ctaLabel: z.string().nullable().optional(),
          ctaHref: z.string().nullable().optional(),
        })
      )
      .nullable()
      .optional(),
  })
  .passthrough();

export const cmsPageLogoShowcaseBlockSchema = z
  .object({
    id: z.string().nullable().optional(),
    blockName: z.string().nullable().optional(),
    blockType: z.literal("logoShowcase"),
    eyebrow: z.string().nullable().optional(),
    sectionTag: z.string().nullable().optional(),
    heading: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    logos: z
      .array(
        z.object({
          id: z.string().nullable().optional(),
          name: z.string(),
          categoryTag: z.string().nullable().optional(),
          href: z.string().nullable().optional(),
          logo: z.union([z.string(), cmsMediaSchema]),
        })
      )
      .nullable()
      .optional(),
  })
  .passthrough();

export const cmsPageVideoSectionBlockSchema = z
  .object({
    id: z.string().nullable().optional(),
    blockName: z.string().nullable().optional(),
    blockType: z.literal("videoSection"),
    eyebrow: z.string().nullable().optional(),
    sectionTag: z.string().nullable().optional(),
    heading: z.string(),
    description: z.string().nullable().optional(),
    sourceType: z.enum(["external", "media"]).nullable().optional(),
    durationLabel: z.string().nullable().optional(),
    externalVideoUrl: z.string().nullable().optional(),
    videoMedia: z.union([z.string(), cmsMediaSchema]).nullable().optional(),
    posterDesktop: z.union([z.string(), cmsMediaSchema]).nullable().optional(),
    posterMobile: z.union([z.string(), cmsMediaSchema]).nullable().optional(),
    transcriptSummary: z.string().nullable().optional(),
  })
  .passthrough();

export const cmsPageSectionBlockSchema = z.discriminatedUnion("blockType", [
  cmsPageHeroSectionBlockSchema,
  cmsPageRichContentBlockSchema,
  cmsPageImageTextSectionBlockSchema,
  cmsPageImageGalleryBlockSchema,
  cmsPageServicesShowcaseBlockSchema,
  cmsPageFeatureGridBlockSchema,
  cmsPageProcessStepsBlockSchema,
  cmsPageComparisonTableBlockSchema,
  cmsPagePrincipleRowsBlockSchema,
  cmsPageStatisticsSectionBlockSchema,
  cmsPageTestimonialsSectionBlockSchema,
  cmsPageCaseShowcaseBlockSchema,
  cmsPagePricingSectionBlockSchema,
  cmsPageFaqSectionBlockSchema,
  cmsPageLogoShowcaseBlockSchema,
  cmsPageVideoSectionBlockSchema,
  cmsPageMediaShowcaseBlockSchema,
  cmsPageCallToActionBlockSchema,
  cmsPageNewsletterSectionBlockSchema,
  cmsPageContactFormSectionBlockSchema,
]);

export type CmsPageSectionBlock = z.infer<typeof cmsPageSectionBlockSchema>;

export const PAGE_TEMPLATE_VALUES = [
  "standard",
  "home",
  "about",
  "services-overview",
  "blog-overview",
  "contact",
  "legal",
] as const;

export const cmsPageSchema = z
  .object({
    id: z.union([z.string(), z.number()]),
    title: z.string(),
    slug: z.string(),
    pageTemplate: z.enum(PAGE_TEMPLATE_VALUES).default("standard"),
    summary: z.string().nullable().optional(),
    heroConfig: cmsPageHeroConfigSchema.nullable().optional(),
    legalMeta: cmsPageLegalMetaSchema.nullable().optional(),
    content: cmsLexicalStateSchema.nullable().optional(),
    sections: z.array(cmsPageSectionBlockSchema).nullable().optional(),
    editorialStatus: z.enum(EDITORIAL_STATUS_VALUES).optional(),
    _status: z.enum(["draft", "published"]).optional(),
    publishedAt: z.string().nullable().optional(),
    updatedAt: z.string().nullable().optional(),
    createdAt: z.string().nullable().optional(),
    aeo: cmsAeoSchema.nullable().optional(),
    seo: cmsSeoSchema.nullable().optional(),
  })
  .passthrough();

export type CmsPage = z.infer<typeof cmsPageSchema>;

export const cmsWebsiteSettingsSchema = z
  .object({
    id: z.union([z.string(), z.number()]).optional(),
    websiteName: z.string(),
    shortName: z.string().nullable().optional(),
    tagline: z.string().nullable().optional(),
    siteUrl: z.string().nullable().optional(),
    siteDescription: z.string().nullable().optional(),
    logo: z.union([z.string(), cmsMediaSchema]).nullable().optional(),
    favicon: z.union([z.string(), cmsMediaSchema]).nullable().optional(),
    contactEmail: z.string().nullable().optional(),
    phoneNumber: z.string().nullable().optional(),
    rawPhoneNumber: z.string().nullable().optional(),
    address: z.string().nullable().optional(),
    mapsUrl: z.string().nullable().optional(),
    consultationUrl: z.string().nullable().optional(),
    availabilityBadge: z.string().nullable().optional(),
    availability: z
      .object({
        isAcceptingClients: z.boolean().nullable().optional(),
        intakeNotice: z.string().nullable().optional(),
        statusText: z.string().nullable().optional(),
      })
      .nullable()
      .optional(),
    studio: z
      .object({
        city: z.string().nullable().optional(),
        timezone: z.string().nullable().optional(),
        timezoneLabel: z.string().nullable().optional(),
        location: z.string().nullable().optional(),
      })
      .nullable()
      .optional(),
    socialLinks: z
      .array(
        z.object({
          platform: z.enum([
            "linkedin",
            "x",
            "github",
            "instagram",
            "youtube",
            "facebook",
          ]),
          url: z.string(),
          isVerified: z.boolean().nullable().optional(),
        })
      )
      .nullable()
      .optional(),
    defaultSeoTitle: z.string().nullable().optional(),
    defaultSeoDescription: z.string().nullable().optional(),
    defaultOgImage: z.union([z.string(), cmsMediaSchema]).nullable().optional(),
    defaultTwitterHandle: z.string().nullable().optional(),
    llmsSummary: z.string().nullable().optional(),
    headerNavItems: z
      .array(
        z.object({
          id: z.string().nullable().optional(),
          label: z.string(),
          href: z.string(),
          navType: z
            .enum(["link", "services-megamenu", "dropdown"])
            .nullable()
            .optional(),
          external: z.boolean().nullable().optional(),
          dropdownItems: z
            .array(
              z.object({
                id: z.string().nullable().optional(),
                label: z.string(),
                href: z.string(),
                badge: z.string().nullable().optional(),
                description: z.string().nullable().optional(),
              })
            )
            .nullable()
            .optional(),
        })
      )
      .nullable()
      .optional(),
    headerCta: z
      .object({
        label: z.string().nullable().optional(),
        href: z.string().nullable().optional(),
      })
      .nullable()
      .optional(),
    footerColumns: z
      .array(
        z.object({
          id: z.string().nullable().optional(),
          heading: z.string(),
          links: z
            .array(
              z.object({
                id: z.string().nullable().optional(),
                label: z.string(),
                href: z.string(),
                external: z.boolean().nullable().optional(),
              })
            )
            .nullable()
            .optional(),
        })
      )
      .nullable()
      .optional(),
    footerText: z.string().nullable().optional(),
    legalLinks: z
      .array(
        z.object({
          label: z.string(),
          href: z.string(),
        })
      )
      .nullable()
      .optional(),
  })
  .passthrough();

export type CmsWebsiteSettings = z.infer<typeof cmsWebsiteSettingsSchema>;

export function createCmsPaginatedResponseSchema<T extends z.ZodTypeAny>(
  docSchema: T
) {
  return z
    .object({
      docs: z.array(docSchema),
      totalDocs: z.number(),
      limit: z.number(),
      totalPages: z.number(),
      page: z.number().optional(),
      hasNextPage: z.boolean().optional(),
      hasPrevPage: z.boolean().optional(),
    })
    .passthrough();
}

export type CmsPaginatedResponse<T> = {
  docs: T[];
  totalDocs: number;
  limit: number;
  totalPages: number;
  page?: number;
  hasNextPage?: boolean;
  hasPrevPage?: boolean;
};
