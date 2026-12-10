export type PreviewEditorialStatus =
  | "draft"
  | "in_review"
  | "published"
  | "archived";

export type PreviewPageTemplate =
  | "standard"
  | "home"
  | "about"
  | "services-overview"
  | "blog-overview"
  | "contact"
  | "legal";

export interface PreviewMedia {
  id: string | number;
  isDecorative?: boolean | null;
  altText?: string | null;
  caption?: string | null;
  sourcePath?: string | null;
  url?: string | null;
  width?: number | null;
  height?: number | null;
}

export interface PreviewLexicalNode {
  type: string;
  version?: number;
  children?: PreviewLexicalNode[];
  text?: string;
  format?: number | string;
  mode?: string;
  style?: string;
  detail?: number;
  tag?: string;
  listType?: string;
  start?: number;
  checked?: boolean;
  url?: string;
  newTab?: boolean;
  value?: PreviewMedia | Record<string, unknown> | string | null;
  fields?: Record<string, unknown>;
}

export interface PreviewLexicalState {
  root: {
    type: string;
    children: PreviewLexicalNode[];
    direction?: string | null;
    format?: string;
    indent?: number;
    version?: number;
  };
}

export interface PreviewPageHeroConfig {
  topTag?: string | null;
  leftWord?: string | null;
  rightWord?: string | null;
  manifestoBadge?: string | null;
  manifestoHeading?: string | null;
  manifestoBody?: string | null;
  cornerPillars?: string | null;
  ctaLabel?: string | null;
  ctaHref?: string | null;
}

export interface PreviewPageLegalMeta {
  badgeLabel?: string | null;
  lastUpdatedLabel?: string | null;
  effectiveDateLabel?: string | null;
  showContactCard?: boolean | null;
}

export interface PreviewAeoReference {
  label: string;
  url: string;
}

export interface PreviewAeoData {
  contentType?: string | null;
  directAnswer?: string | null;
  keyTakeaways: string[];
  reviewedBy?: string | null;
  lastVerifiedAt?: string | null;
  references: PreviewAeoReference[];
}

export interface PreviewNavDropdownItem {
  label: string;
  href: string;
  description?: string | null;
  badge?: string | null;
}

export interface PreviewHeaderNavItem {
  label: string;
  href: string;
  navType: "link" | "services-megamenu" | "dropdown";
  external: boolean;
  dropdownItems: PreviewNavDropdownItem[];
}

export interface PreviewFooterColumn {
  heading: string;
  links: Array<{
    label: string;
    href: string;
    external: boolean;
  }>;
}

export type PreviewPageSectionBlock =
  | {
      blockType: "heroSection";
      id?: string | null;
      eyebrow?: string | null;
      heading: string;
      highlightedWord?: string | null;
      subheading?: string | null;
      directAnswer?: string | null;
      primaryCtaLabel?: string | null;
      primaryCtaHref?: string | null;
      secondaryCtaLabel?: string | null;
      secondaryCtaHref?: string | null;
      highlights?: Array<{ id?: string | null; text: string }> | null;
      sidePanel?: {
        eyebrow?: string | null;
        title?: string | null;
        items?: Array<{
          id?: string | null;
          title: string;
          tagline?: string | null;
          bullets?: Array<{ id?: string | null; label: string }> | null;
        }> | null;
      } | null;
      media?: string | PreviewMedia | null;
      mobileMedia?: string | PreviewMedia | null;
    }
  | {
      blockType: "richContent";
      id?: string | null;
      eyebrow?: string | null;
      sectionTag?: string | null;
      maxWidth?: "narrow" | "wide" | null;
      sectionTitle?: string | null;
      directAnswer?: string | null;
      body: PreviewLexicalState;
    }
  | {
      blockType: "imageTextSection";
      id?: string | null;
      eyebrow?: string | null;
      sectionTag?: string | null;
      alignment?: "image-right" | "image-left" | null;
      heading: string;
      highlightedPhrase?: string | null;
      copy: PreviewLexicalState;
      desktopMedia?: string | PreviewMedia | null;
      mobileMedia?: string | PreviewMedia | null;
      ctaLabel?: string | null;
      ctaHref?: string | null;
    }
  | {
      blockType: "imageGallery";
      id?: string | null;
      eyebrow?: string | null;
      sectionTag?: string | null;
      columns?: "2" | "3" | "4" | null;
      heading?: string | null;
      description?: string | null;
      items?: Array<{
        id?: string | null;
        title?: string | null;
        caption?: string | null;
        desktopMedia?: string | PreviewMedia | null;
        mobileMedia?: string | PreviewMedia | null;
        href?: string | null;
      }> | null;
    }
  | {
      blockType: "servicesShowcase";
      id?: string | null;
      eyebrow?: string | null;
      sectionTag?: string | null;
      layoutVariant?: "cards-grid" | "pillars-directory" | null;
      heading: string;
      highlightedPhrase?: string | null;
      description?: string | null;
      useAllPublishedServices?: boolean | null;
      selectedServices?: Array<string | Record<string, unknown>> | null;
      ctaLabel?: string | null;
      ctaHref?: string | null;
    }
  | {
      blockType: "statisticsSection";
      id?: string | null;
      eyebrow?: string | null;
      sectionTag?: string | null;
      heading?: string | null;
      description?: string | null;
      metrics?: Array<{
        id?: string | null;
        value: string;
        label: string;
        context?: string | null;
        sourceNote?: string | null;
      }> | null;
    }
  | {
      blockType: "testimonialsSection";
      id?: string | null;
      eyebrow?: string | null;
      sectionTag?: string | null;
      heading?: string | null;
      description?: string | null;
      items?: Array<{
        id?: string | null;
        quote: string;
        authorName: string;
        authorRole?: string | null;
        company?: string | null;
        verifiedPermission?: boolean | null;
      }> | null;
    }
  | {
      blockType: "pricingSection";
      id?: string | null;
      eyebrow?: string | null;
      sectionTag?: string | null;
      heading: string;
      highlightedPhrase?: string | null;
      description?: string | null;
      tiers?: Array<{
        id?: string | null;
        name: string;
        badge?: string | null;
        highlighted?: boolean | null;
        priceLabel: string;
        billingPeriod?: string | null;
        description?: string | null;
        features?: Array<{ id?: string | null; label: string }> | null;
        ctaLabel?: string | null;
        ctaHref?: string | null;
      }> | null;
    }
  | {
      blockType: "logoShowcase";
      id?: string | null;
      eyebrow?: string | null;
      sectionTag?: string | null;
      heading?: string | null;
      description?: string | null;
      logos?: Array<{
        id?: string | null;
        name: string;
        categoryTag?: string | null;
        href?: string | null;
        logo?: string | PreviewMedia | null;
      }> | null;
    }
  | {
      blockType: "videoSection";
      id?: string | null;
      eyebrow?: string | null;
      sectionTag?: string | null;
      heading: string;
      description?: string | null;
      sourceType?: "external" | "poster-link" | null;
      durationLabel?: string | null;
      externalVideoUrl?: string | null;
      posterDesktop?: string | PreviewMedia | null;
      posterMobile?: string | PreviewMedia | null;
      transcriptSummary?: string | null;
    }
  | {
      blockType: "featureGrid";
      id?: string | null;
      eyebrow?: string | null;
      sectionTag?: string | null;
      layoutVariant?:
        | "pillars-3"
        | "disciplines-interactive"
        | "services-pillars"
        | null;
      sectionTitle: string;
      sectionDescription?: string | null;
      primaryLinkLabel?: string | null;
      primaryLinkHref?: string | null;
      items?: Array<{
        id?: string | null;
        stepLabel?: string | null;
        title: string;
        tag?: string | null;
        role?: string | null;
        iconKey?: string | null;
        description: string;
        inputsFrom?: string | null;
        compoundsWith?: string | null;
        businessImpact?: string | null;
        href?: string | null;
        highlights?: Array<{ id?: string | null; label: string }> | null;
      }> | null;
    }
  | {
      blockType: "processSteps";
      id?: string | null;
      eyebrow?: string | null;
      sectionTag?: string | null;
      layoutVariant?: "timeline" | "interactive-tabs" | "cards-3" | null;
      sectionTitle: string;
      sectionDescription?: string | null;
      steps?: Array<{
        id?: string | null;
        stepLabel?: string | null;
        title: string;
        tagline?: string | null;
        description: string;
        deliverable?: string | null;
        iconKey?: string | null;
        focusItems?: Array<{ id?: string | null; item: string }> | null;
      }> | null;
    }
  | {
      blockType: "comparisonTable";
      id?: string | null;
      eyebrow?: string | null;
      sectionTag?: string | null;
      heading: string;
      highlightedPhrase?: string | null;
      description?: string | null;
      leftColumnLabel?: string | null;
      rightColumnLabel?: string | null;
      rows?: Array<{
        id?: string | null;
        title: string;
        connectedApproach: string;
        traditionalAgency: string;
      }> | null;
    }
  | {
      blockType: "principleRows";
      id?: string | null;
      eyebrow?: string | null;
      sectionTag?: string | null;
      heading: string;
      highlightedPhrase?: string | null;
      description?: string | null;
      items?: Array<{
        id?: string | null;
        stepLabel?: string | null;
        title: string;
        tag?: string | null;
        statement?: string | null;
        description: string;
      }> | null;
    }
  | {
      blockType: "caseShowcase";
      id?: string | null;
      eyebrow?: string | null;
      sectionTag?: string | null;
      heading: string;
      description?: string | null;
      ctaLabel?: string | null;
      ctaHref?: string | null;
      cases?: Array<{
        id?: string | null;
        number?: string | null;
        categoryKey?: "web" | "ads" | "brand" | "ai" | null;
        categoryLabel?: string | null;
        title: string;
        clientArchetype?: string | null;
        tagline?: string | null;
        description: string;
        primaryMetric?: string | null;
        secondaryMetric?: string | null;
        badgeText?: string | null;
        deliverables?: Array<{ id?: string | null; label: string }> | null;
        href?: string | null;
        previewMedia?: string | PreviewMedia | null;
      }> | null;
    }
  | {
      blockType: "faqSection";
      id?: string | null;
      eyebrow?: string | null;
      sectionTitle?: string | null;
      description?: string | null;
      emitFaqSchema?: boolean | null;
      faqs?: Array<{
        id?: string | null;
        question: string;
        answer: string;
      }> | null;
    }
  | {
      blockType: "mediaShowcase";
      id?: string | null;
      title?: string | null;
      caption?: string | null;
      media?: string | PreviewMedia | null;
    }
  | {
      blockType: "callToAction";
      id?: string | null;
      badgeText?: string | null;
      heading: string;
      highlightedPhrase?: string | null;
      description?: string | null;
      buttonLabel: string;
      buttonHref: string;
      secondaryButtonLabel?: string | null;
      secondaryButtonHref?: string | null;
      showContactMeta?: boolean | null;
    }
  | {
      blockType: "newsletterSection";
      id?: string | null;
      badgeText?: string | null;
      heading: string;
      highlightedPhrase?: string | null;
      description?: string | null;
      emailPlaceholder?: string | null;
      submitLabel?: string | null;
      privacyNote?: string | null;
      isSubscriptionEnabled?: boolean | null;
    }
  | {
      blockType: "contactFormSection";
      id?: string | null;
      eyebrow?: string | null;
      sectionTag?: string | null;
      heading: string;
      description?: string | null;
      formTitle?: string | null;
      formSubtitle?: string | null;
      submitButtonLabel?: string | null;
      successHeading?: string | null;
      successMessage?: string | null;
      serviceOptions?: Array<{ id?: string | null; label: string }> | null;
      budgetOptions?: Array<{ id?: string | null; label: string }> | null;
      showStudioDetails?: boolean | null;
    };

export type PreviewPageBlockByType<T extends PreviewPageSectionBlock["blockType"]> =
  Extract<PreviewPageSectionBlock, { blockType: T }>;

export interface PreviewServiceCategoryItem {
  title: string;
  href: string;
  description: string;
  badge?: string;
}

export interface PreviewServiceCategory {
  category: string;
  items: PreviewServiceCategoryItem[];
}

export interface PreviewSiteConfig {
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  url: string;
  availability: {
    badgeText: string;
    intakeNotice: string;
    statusText: string;
    isAcceptingClients: boolean;
  };
  studio: {
    timezone: string;
    timezoneLabel: string;
    address: string;
    location: string;
    city: string;
    mapsUrl: string;
  };
  contact: {
    email: string;
    emailLink: string;
    phone: string;
    phoneDisplay: string;
    phoneLink: string;
    address: string;
    mapsUrl: string;
    consultationUrl: string;
  };
  social: Array<{
    label: string;
    href: string;
    isVerified: boolean;
  }>;
  legal: Array<{
    label: string;
    href: string;
  }>;
  logoUrl: string;
  logoAlt: string;
  faviconUrl: string;
  footerText: string | null;
  navigation: {
    headerNavItems: PreviewHeaderNavItem[];
    headerCta: {
      label: string;
      href: string;
    };
    footerColumns: PreviewFooterColumn[];
  };
}

export interface PreviewPageData {
  id: string;
  title: string;
  slug: string;
  pageTemplate: PreviewPageTemplate;
  editorialStatus: PreviewEditorialStatus;
  summary: string | null;
  updatedAt: string | null;
  heroConfig: PreviewPageHeroConfig | null;
  legalMeta: PreviewPageLegalMeta | null;
  contentLexical: PreviewLexicalState | null;
  sections: PreviewPageSectionBlock[];
  aeo: PreviewAeoData;
}

export interface PreviewServiceData {
  id: string;
  slug: string;
  editorialStatus: PreviewEditorialStatus;
  category: string;
  categoryNumber: string;
  serviceNumber: string;
  title: string;
  shortTitle: string;
  positioningStatement: string;
  heroSupportingCopy: string;
  heroCapabilities: string[];
  visualIdentity: {
    accentColor: string;
    ambientGlow: string;
    iconType: string;
    diagramType: string;
  };
  businessChallenges: {
    eyebrow: string;
    heading: string;
    description: string;
    challenges: Array<{
      title: string;
      description: string;
      symptom: string;
    }>;
  };
  solution: {
    eyebrow: string;
    heading: string;
    description: string;
    capabilities: Array<{
      title: string;
      description: string;
      tags: string[];
    }>;
  };
  deliverables: {
    eyebrow: string;
    heading: string;
    description: string;
    items: Array<{
      title: string;
      category: string;
      description: string;
      format: string;
      items: string[];
    }>;
  };
  approach: {
    eyebrow: string;
    heading: string;
    description: string;
    steps: Array<{
      step: string;
      title: string;
      tagline: string;
      description: string;
      outcome: string;
    }>;
  };
  whyTalentwave: {
    eyebrow: string;
    heading: string;
    description: string;
    reasons: Array<{
      title: string;
      description: string;
      practicalValue: string;
    }>;
  };
  faqs: {
    eyebrow: string;
    heading: string;
    items: Array<{
      question: string;
      answer: string;
    }>;
  };
  relatedServices: Array<{
    slug: string;
    title: string;
    category: string;
    description: string;
  }>;
  fullDescriptionLexical: PreviewLexicalState | null;
  aeo: PreviewAeoData;
}

export interface PreviewBlogArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  editorialStatus: PreviewEditorialStatus;
  category: string;
  author: {
    name: string;
    role?: string;
    bio?: string;
    image?: string;
    imageAlt?: string;
    profileUrl?: string;
  };
  publishedAt: string;
  publishedAtFormatted: string;
  updatedAt?: string;
  updatedAtFormatted?: string;
  readingTime: string;
  coverImage: string;
  coverImageAlt: string;
  isCoverDecorative: boolean;
  featured: boolean;
  isDraft: boolean;
  introduction: string;
  tableOfContents: Array<{ id: string; label: string }>;
  faqs: Array<{ question: string; answer: string }>;
  relatedSlugs: string[];
  lexicalContent: PreviewLexicalState | null;
  tags: string[];
  aeo: PreviewAeoData;
}

export const DEFAULT_SITE_CONFIG: PreviewSiteConfig = {
  name: "Talentwave Digital",
  shortName: "Talentwave",
  tagline: "Different Thinking. Extraordinary Growth.",
  description:
    "Talentwave Digital combines strategy, marketing, creativity and technology to build stronger brands and engineer scalable growth.",
  url: "https://talentwavedigital.com",
  availability: {
    badgeText: "Available",
    intakeNotice: "Available for New Projects",
    statusText: "Agency Status: Available for New Projects",
    isAcceptingClients: true,
  },
  studio: {
    timezone: "Asia/Kolkata",
    timezoneLabel: "IST",
    address: "112 - Bhagwatinagar Society, Nr. Terapanth Bhavan, Udhna, Surat",
    location: "112 - Bhagwatinagar Society, Nr. Terapanth Bhavan, Udhna, Surat",
    city: "Surat, Gujarat, India",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=112%20Bhagwatinagar%20Society%2C%20Nr.%20Terapanth%20Bhavan%2C%20Udhna%2C%20Surat",
  },
  contact: {
    email: "talentwaveagencyltd@gmail.com",
    emailLink: "mailto:talentwaveagencyltd@gmail.com",
    phone: "9099720922",
    phoneDisplay: "+91 90997 20922",
    phoneLink: "tel:+919099720922",
    address: "112 - Bhagwatinagar Society, Nr. Terapanth Bhavan, Udhna, Surat",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=112%20Bhagwatinagar%20Society%2C%20Nr.%20Terapanth%20Bhavan%2C%20Udhna%2C%20Surat",
    consultationUrl: "/contact#inquiry-form",
  },
  social: [
    {
      label: "Instagram",
      href: "https://www.instagram.com/talentwave_digital?gwpx=bXQyODZkZHE4NG0x",
      isVerified: true,
    },
    {
      label: "Facebook",
      href: "https://www.facebook.com/share/1GAtoUV5bS/?mibextid=wwXIfr",
      isVerified: true,
    },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/company/talentwave-digital/",
      isVerified: true,
    },
  ],
  legal: [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms of Service", href: "/terms" },
  ],
  logoUrl: "/images/logo.png",
  logoAlt: "Talentwave Digital Logo",
  faviconUrl: "/icon.png",
  footerText: null,
  navigation: {
    headerNavItems: [],
    headerCta: {
      label: "Start a Project",
      href: "/contact",
    },
    footerColumns: [],
  },
};

const SOCIAL_LABEL_MAP: Record<string, string> = {
  linkedin: "LinkedIn",
  x: "X",
  github: "GitHub",
  instagram: "Instagram",
  youtube: "YouTube",
  facebook: "Facebook",
};

function nonEmpty(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function asArray<T = Record<string, unknown>>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

function normalizePhoneLink(rawPhone: string | undefined): string {
  const digits = (rawPhone || "").replace(/[^\d+]/g, "");
  if (!digits) {
    return DEFAULT_SITE_CONFIG.contact.phoneLink;
  }
  if (digits.startsWith("+")) {
    return `tel:${digits}`;
  }
  if (digits.length === 10) {
    return `tel:+91${digits}`;
  }
  return `tel:+${digits}`;
}

export function formatPreviewDateUtc(isoDate: string | null | undefined): string {
  if (!isoDate) {
    return "";
  }
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

export function sanitizePreviewHref(rawHref: unknown): string | null {
  if (typeof rawHref !== "string") {
    return null;
  }
  const trimmed = rawHref.trim();
  if (!trimmed || trimmed.startsWith("//")) {
    return null;
  }
  if (trimmed.startsWith("/") || trimmed.startsWith("#")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === "https:" ||
      parsed.protocol === "http:" ||
      parsed.protocol === "mailto:" ||
      parsed.protocol === "tel:"
    ) {
      return trimmed;
    }
    return null;
  } catch {
    return null;
  }
}

export function resolvePreviewSiteHref(
  rawHref: string | null | undefined,
  siteOrigin: string,
): string {
  const safe = sanitizePreviewHref(rawHref);
  if (!safe) {
    return siteOrigin;
  }
  if (safe.startsWith("#")) {
    return safe;
  }
  if (safe.startsWith("/")) {
    return `${siteOrigin.replace(/\/+$/, "")}${safe}`;
  }
  return safe;
}

export function resolvePreviewMediaUrl(
  media: unknown,
  cmsOrigin: string,
  fallbackPath = "",
): string {
  if (!media || typeof media === "string") {
    return fallbackPath;
  }

  const record = asRecord(media);
  const candidate = nonEmpty(record.url) ?? nonEmpty(record.sourcePath);
  if (!candidate) {
    return fallbackPath;
  }

  if (candidate.startsWith("http://") || candidate.startsWith("https://")) {
    return candidate;
  }

  if (candidate.startsWith("/api/media/")) {
    const base = cmsOrigin.trim().replace(/\/+$/, "");
    return base ? `${base}${candidate}` : candidate;
  }

  if (candidate.startsWith("/images/")) {
    return candidate;
  }

  if (candidate.startsWith("/")) {
    return candidate;
  }

  return fallbackPath;
}

export function mapPreviewWebsiteSettings(
  doc: Record<string, unknown> | null | undefined,
  cmsOrigin: string,
): PreviewSiteConfig {
  if (!doc) {
    return DEFAULT_SITE_CONFIG;
  }

  const name = nonEmpty(doc.websiteName) ?? DEFAULT_SITE_CONFIG.name;
  const email = nonEmpty(doc.contactEmail) ?? DEFAULT_SITE_CONFIG.contact.email;
  const phoneDisplay =
    nonEmpty(doc.phoneNumber) ?? DEFAULT_SITE_CONFIG.contact.phoneDisplay;
  const rawPhone =
    nonEmpty(doc.rawPhoneNumber) ?? DEFAULT_SITE_CONFIG.contact.phone;
  const address = nonEmpty(doc.address) ?? DEFAULT_SITE_CONFIG.contact.address;
  const mapsUrl = nonEmpty(doc.mapsUrl) ?? DEFAULT_SITE_CONFIG.contact.mapsUrl;

  const availability = asRecord(doc.availability);
  const studio = asRecord(doc.studio);

  const mappedSocial = asArray(doc.socialLinks)
    .map((item) => {
      const entry = asRecord(item);
      const platform = nonEmpty(entry.platform) ?? "";
      const url = sanitizePreviewHref(entry.url);
      if (!url) {
        return null;
      }
      return {
        label: SOCIAL_LABEL_MAP[platform] ?? (platform || "Social"),
        href: url,
        isVerified: entry.isVerified !== false,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const mappedLegal = asArray(doc.legalLinks)
    .map((item) => {
      const entry = asRecord(item);
      const label = nonEmpty(entry.label);
      const href = sanitizePreviewHref(entry.href);
      if (!label || !href) {
        return null;
      }
      return { label, href };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const logoRecord = asRecord(doc.logo);
  const logoUrl = resolvePreviewMediaUrl(
    doc.logo,
    cmsOrigin,
    DEFAULT_SITE_CONFIG.logoUrl,
  );
  const logoAlt = nonEmpty(logoRecord.altText) ?? `${name} Logo`;
  const faviconUrl = resolvePreviewMediaUrl(
    doc.favicon,
    cmsOrigin,
    DEFAULT_SITE_CONFIG.faviconUrl,
  );

  return {
    name,
    shortName: nonEmpty(doc.shortName) ?? DEFAULT_SITE_CONFIG.shortName,
    tagline: nonEmpty(doc.tagline) ?? DEFAULT_SITE_CONFIG.tagline,
    description:
      nonEmpty(doc.siteDescription) ?? DEFAULT_SITE_CONFIG.description,
    url: nonEmpty(doc.siteUrl) ?? DEFAULT_SITE_CONFIG.url,
    availability: {
      badgeText:
        nonEmpty(doc.availabilityBadge) ??
        DEFAULT_SITE_CONFIG.availability.badgeText,
      intakeNotice:
        nonEmpty(availability.intakeNotice) ??
        DEFAULT_SITE_CONFIG.availability.intakeNotice,
      statusText:
        nonEmpty(availability.statusText) ??
        DEFAULT_SITE_CONFIG.availability.statusText,
      isAcceptingClients:
        typeof availability.isAcceptingClients === "boolean"
          ? availability.isAcceptingClients
          : DEFAULT_SITE_CONFIG.availability.isAcceptingClients,
    },
    studio: {
      timezone:
        nonEmpty(studio.timezone) ?? DEFAULT_SITE_CONFIG.studio.timezone,
      timezoneLabel:
        nonEmpty(studio.timezoneLabel) ??
        DEFAULT_SITE_CONFIG.studio.timezoneLabel,
      address,
      location: nonEmpty(studio.location) ?? address,
      city: nonEmpty(studio.city) ?? DEFAULT_SITE_CONFIG.studio.city,
      mapsUrl,
    },
    contact: {
      email,
      emailLink: `mailto:${email}`,
      phone: rawPhone,
      phoneDisplay,
      phoneLink: normalizePhoneLink(rawPhone),
      address,
      mapsUrl,
      consultationUrl:
        nonEmpty(doc.consultationUrl) ??
        DEFAULT_SITE_CONFIG.contact.consultationUrl,
    },
    social: mappedSocial.length > 0 ? mappedSocial : DEFAULT_SITE_CONFIG.social,
    legal: mappedLegal.length > 0 ? mappedLegal : DEFAULT_SITE_CONFIG.legal,
    logoUrl,
    logoAlt,
    faviconUrl,
    footerText: nonEmpty(doc.footerText) ?? null,
    navigation: {
      headerNavItems: asArray(doc.headerNavItems)
        .map((item): PreviewHeaderNavItem | null => {
          const entry = asRecord(item);
          const label = nonEmpty(entry.label);
          const href = sanitizePreviewHref(entry.href);
          if (!label || !href) {
            return null;
          }
          const rawType = nonEmpty(entry.navType);
          const navType: "link" | "services-megamenu" | "dropdown" =
            rawType === "services-megamenu" || rawType === "dropdown"
              ? rawType
              : "link";
          return {
            label,
            href,
            navType,
            external: entry.external === true,
            dropdownItems: asArray(entry.dropdownItems)
              .map((sub): PreviewNavDropdownItem | null => {
                const subEntry = asRecord(sub);
                const subLabel = nonEmpty(subEntry.label);
                const subHref = sanitizePreviewHref(subEntry.href);
                if (!subLabel || !subHref) {
                  return null;
                }
                return {
                  label: subLabel,
                  href: subHref,
                  description: nonEmpty(subEntry.description) ?? null,
                  badge: nonEmpty(subEntry.badge) ?? null,
                };
              })
              .filter((x): x is PreviewNavDropdownItem => x !== null),
          };
        })
        .filter((x): x is PreviewHeaderNavItem => x !== null),
      headerCta: {
        label: nonEmpty(asRecord(doc.headerCta).label) ?? "Start a Project",
        href: sanitizePreviewHref(asRecord(doc.headerCta).href) ?? "/contact",
      },
      footerColumns: asArray(doc.footerColumns)
        .map((col) => {
          const colEntry = asRecord(col);
          const heading = nonEmpty(colEntry.heading);
          if (!heading) {
            return null;
          }
          const links = asArray(colEntry.links)
            .map((lnk) => {
              const linkEntry = asRecord(lnk);
              const label = nonEmpty(linkEntry.label);
              const href = sanitizePreviewHref(linkEntry.href);
              if (!label || !href) {
                return null;
              }
              return {
                label,
                href,
                external: linkEntry.external === true,
              };
            })
            .filter(
              (x): x is { label: string; href: string; external: boolean } =>
                x !== null,
            );
          return { heading, links };
        })
        .filter((x): x is PreviewFooterColumn => x !== null),
    },
  };
}

function mapPreviewAeo(rawAeo: unknown): PreviewAeoData {
  const aeo = asRecord(rawAeo);
  return {
    contentType: nonEmpty(aeo.contentType) ?? null,
    directAnswer: nonEmpty(aeo.directAnswer) ?? null,
    keyTakeaways: asArray(aeo.keyTakeaways)
      .map((item) => nonEmpty(asRecord(item).text))
      .filter((t): t is string => Boolean(t)),
    reviewedBy: nonEmpty(aeo.reviewedBy) ?? null,
    lastVerifiedAt: nonEmpty(aeo.lastVerifiedAt) ?? null,
    references: asArray(aeo.references)
      .map((ref) => {
        const entry = asRecord(ref);
        const label = nonEmpty(entry.label);
        const url = sanitizePreviewHref(entry.url);
        if (!label || !url) {
          return null;
        }
        return { label, url };
      })
      .filter((r): r is PreviewAeoReference => r !== null),
  };
}

export function mapPreviewPage(doc: Record<string, unknown>): PreviewPageData {
  const heroRaw = asRecord(doc.heroConfig);
  const legalRaw = asRecord(doc.legalMeta);
  const rawTemplate = nonEmpty(doc.pageTemplate);
  const pageTemplate: PreviewPageTemplate =
    rawTemplate === "home" ||
    rawTemplate === "about" ||
    rawTemplate === "services-overview" ||
    rawTemplate === "blog-overview" ||
    rawTemplate === "contact" ||
    rawTemplate === "legal"
      ? rawTemplate
      : "standard";

  const rawStatus = nonEmpty(doc.editorialStatus);
  const editorialStatus: PreviewEditorialStatus =
    rawStatus === "in_review" ||
    rawStatus === "published" ||
    rawStatus === "archived"
      ? rawStatus
      : "draft";

  return {
    id: String(doc.id ?? ""),
    title: nonEmpty(doc.title) ?? "Untitled Page",
    slug: nonEmpty(doc.slug) ?? "",
    pageTemplate,
    editorialStatus,
    summary: nonEmpty(doc.summary) ?? null,
    updatedAt: nonEmpty(doc.updatedAt) ?? null,
    heroConfig:
      Object.keys(heroRaw).length > 0
        ? (heroRaw as PreviewPageHeroConfig)
        : null,
    legalMeta:
      Object.keys(legalRaw).length > 0
        ? (legalRaw as PreviewPageLegalMeta)
        : null,
    contentLexical:
      doc.content && typeof doc.content === "object"
        ? (doc.content as PreviewLexicalState)
        : null,
    sections: asArray<PreviewPageSectionBlock>(doc.sections),
    aeo: mapPreviewAeo(doc.aeo),
  };
}

export function findPreviewPageBlocksByType<
  T extends PreviewPageSectionBlock["blockType"],
>(
  page: PreviewPageData | null | undefined,
  blockType: T,
): Array<PreviewPageBlockByType<T>> {
  if (!page) {
    return [];
  }
  return page.sections.filter(
    (block): block is PreviewPageBlockByType<T> =>
      block.blockType === blockType,
  );
}

export function findPreviewPageBlock<
  T extends PreviewPageSectionBlock["blockType"],
>(
  page: PreviewPageData | null | undefined,
  blockType: T,
  predicate?: (block: PreviewPageBlockByType<T>) => boolean,
): PreviewPageBlockByType<T> | undefined {
  const matches = findPreviewPageBlocksByType(page, blockType);
  if (!predicate) {
    return matches[0];
  }
  return matches.find(predicate);
}

export type PreviewRecordLookup =
  | Map<string, Record<string, unknown>>
  | Record<string, Record<string, unknown>>;

function lookupRecord(
  lookup: PreviewRecordLookup | undefined,
  key: string,
): Record<string, unknown> | undefined {
  if (!lookup) {
    return undefined;
  }
  if (lookup instanceof Map) {
    return lookup.get(key);
  }
  return Object.prototype.hasOwnProperty.call(lookup, key)
    ? lookup[key]
    : undefined;
}

export function mapPreviewService(
  doc: Record<string, unknown>,
  allPublishedLookup?: PreviewRecordLookup,
): PreviewServiceData {
  const title = nonEmpty(doc.title) ?? "Untitled Service";
  const shortDescription = nonEmpty(doc.shortDescription) ?? "";
  const visualIdentity = asRecord(doc.visualIdentity);
  const challengesSection = asRecord(doc.challengesSection);
  const capabilitiesSection = asRecord(doc.capabilitiesSection);
  const deliverablesSection = asRecord(doc.deliverablesSection);
  const approachSection = asRecord(doc.approachSection);
  const whySection = asRecord(doc.whySection);
  const faqsSection = asRecord(doc.faqsSection);

  const rawStatus = nonEmpty(doc.editorialStatus);
  const editorialStatus: PreviewEditorialStatus =
    rawStatus === "in_review" ||
    rawStatus === "published" ||
    rawStatus === "archived"
      ? rawStatus
      : "draft";

  const relatedServices = asArray(doc.relatedServices)
    .map((rel) => {
      if (typeof rel === "string") {
        const matched = lookupRecord(allPublishedLookup, rel);
        if (!matched) {
          return null;
        }
        return {
          slug: nonEmpty(matched.slug) ?? "",
          title: nonEmpty(matched.title) ?? "",
          category: nonEmpty(matched.category) ?? "Growth & Performance",
          description: nonEmpty(matched.shortDescription) ?? "",
        };
      }
      const relObj = asRecord(rel);
      const slug = nonEmpty(relObj.slug);
      const relTitle = nonEmpty(relObj.title);
      if (!slug || !relTitle) {
        return null;
      }
      if (
        (relObj.editorialStatus !== undefined &&
          relObj.editorialStatus !== "published") ||
        relObj._status === "draft"
      ) {
        return null;
      }
      return {
        slug,
        title: relTitle,
        category: nonEmpty(relObj.category) ?? "Growth & Performance",
        description: nonEmpty(relObj.shortDescription) ?? "",
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return {
    id: String(doc.id ?? ""),
    slug: nonEmpty(doc.slug) ?? "",
    editorialStatus,
    category: nonEmpty(doc.category) ?? "Growth & Performance",
    categoryNumber: nonEmpty(doc.categoryNumber) ?? "01",
    serviceNumber: nonEmpty(doc.serviceNumber) ?? "01",
    title,
    shortTitle: nonEmpty(doc.shortTitle) ?? title,
    positioningStatement: shortDescription,
    heroSupportingCopy: nonEmpty(doc.heroSupportingCopy) ?? shortDescription,
    heroCapabilities: asArray(doc.heroCapabilities)
      .map((item) => nonEmpty(asRecord(item).capability))
      .filter((item): item is string => Boolean(item)),
    visualIdentity: {
      accentColor: nonEmpty(visualIdentity.accentColor) ?? "#0CC0FD",
      ambientGlow:
        nonEmpty(visualIdentity.ambientGlow) ?? "rgba(12, 192, 253, 0.15)",
      iconType: nonEmpty(doc.icon) ?? "Layers",
      diagramType: nonEmpty(visualIdentity.diagramType) ?? "funnel",
    },
    businessChallenges: {
      eyebrow:
        nonEmpty(challengesSection.eyebrow) ?? "THE BUSINESS CHALLENGE",
      heading:
        nonEmpty(challengesSection.heading) ??
        `Key operational challenges solved by ${title}`,
      description:
        nonEmpty(challengesSection.description) ?? shortDescription,
      challenges: asArray(doc.challenges).map((item) => {
        const entry = asRecord(item);
        return {
          title: nonEmpty(entry.title) ?? "",
          description: nonEmpty(entry.description) ?? "",
          symptom: nonEmpty(entry.symptom) ?? "",
        };
      }),
    },
    solution: {
      eyebrow: nonEmpty(capabilitiesSection.eyebrow) ?? "OUR SOLUTION",
      heading:
        nonEmpty(capabilitiesSection.heading) ?? `${title}: Core Capabilities`,
      description:
        nonEmpty(capabilitiesSection.description) ??
        "Structured systems combining strategy, creative craft, and accountable execution.",
      capabilities: asArray(doc.features).map((item) => {
        const entry = asRecord(item);
        return {
          title: nonEmpty(entry.title) ?? "",
          description: nonEmpty(entry.description) ?? "",
          tags: asArray(entry.tags)
            .map((t) => nonEmpty(asRecord(t).tag))
            .filter((t): t is string => Boolean(t)),
        };
      }),
    },
    deliverables: {
      eyebrow: nonEmpty(deliverablesSection.eyebrow) ?? "WHAT WE DELIVER",
      heading:
        nonEmpty(deliverablesSection.heading) ??
        "Concrete, verifiable assets delivered across your engagement.",
      description:
        nonEmpty(deliverablesSection.description) ??
        "Every engagement produces durable documentation, tracking clarity, and assets owned by your team.",
      items: asArray(doc.deliverables).map((item) => {
        const entry = asRecord(item);
        return {
          title: nonEmpty(entry.title) ?? "",
          category: nonEmpty(entry.category) ?? "Core Deliverable",
          description: nonEmpty(entry.description) ?? "",
          format: nonEmpty(entry.format) ?? "Production Asset",
          items: asArray(entry.items)
            .map((sub) => nonEmpty(asRecord(sub).item))
            .filter((sub): sub is string => Boolean(sub)),
        };
      }),
    },
    approach: {
      eyebrow: nonEmpty(approachSection.eyebrow) ?? "OUR APPROACH",
      heading:
        nonEmpty(approachSection.heading) ?? "How we execute with precision.",
      description: nonEmpty(approachSection.description) ?? "",
      steps: asArray(doc.processSteps).map((step, idx) => {
        const entry = asRecord(step);
        return {
          step:
            nonEmpty(entry.stepNumber) ?? String(idx + 1).padStart(2, "0"),
          title: nonEmpty(entry.title) ?? "",
          tagline: nonEmpty(entry.tagline) ?? "",
          description: nonEmpty(entry.description) ?? "",
          outcome: nonEmpty(entry.outcome) ?? "",
        };
      }),
    },
    whyTalentwave: {
      eyebrow: nonEmpty(whySection.eyebrow) ?? "WHY TALENTWAVE",
      heading:
        nonEmpty(whySection.heading) ?? `Built for ${title} advantage.`,
      description: nonEmpty(whySection.description) ?? "",
      reasons: asArray(doc.benefits).map((benefit) => {
        const entry = asRecord(benefit);
        return {
          title: nonEmpty(entry.title) ?? "",
          description: nonEmpty(entry.description) ?? "",
          practicalValue: nonEmpty(entry.practicalValue) ?? "",
        };
      }),
    },
    faqs: {
      eyebrow: nonEmpty(faqsSection.eyebrow) ?? "FREQUENT QUESTIONS",
      heading: nonEmpty(faqsSection.heading) ?? `${title} FAQs`,
      items: asArray(doc.faqs)
        .map((faq) => {
          const entry = asRecord(faq);
          return {
            question: nonEmpty(entry.question) ?? "",
            answer: nonEmpty(entry.answer) ?? "",
          };
        })
        .filter((faq) => faq.question.length > 0 && faq.answer.length > 0),
    },
    relatedServices,
    fullDescriptionLexical:
      doc.fullDescription && typeof doc.fullDescription === "object"
        ? (doc.fullDescription as PreviewLexicalState)
        : null,
    aeo: mapPreviewAeo(doc.aeo),
  };
}

export function buildPreviewServiceCategories(
  services: PreviewServiceData[],
): PreviewServiceCategory[] {
  const orderedCategories = [
    "Growth & Performance",
    "Creative & Engineering",
    "Automation & Lifecycle",
  ];

  const grouped = new Map<string, PreviewServiceData[]>();
  for (const cat of orderedCategories) {
    grouped.set(cat, []);
  }
  for (const svc of services) {
    const list = grouped.get(svc.category) ?? [];
    list.push(svc);
    grouped.set(svc.category, list);
  }

  return Array.from(grouped.entries())
    .map(([category, list]) => ({
      category,
      items: list.map((svc) => ({
        title: svc.title,
        href: `/services/${svc.slug}`,
        description: svc.positioningStatement,
        ...(svc.slug === "web-development" ? { badge: "Core" } : {}),
        ...(svc.slug === "ai-workflow-automation" ? { badge: "New" } : {}),
      })),
    }))
    .filter((group) => group.items.length > 0);
}

function extractPlainTextFromLexicalNode(node: PreviewLexicalNode): string {
  if (node.type === "text" && typeof node.text === "string") {
    return node.text;
  }
  if (!Array.isArray(node.children)) {
    return "";
  }
  return node.children.map(extractPlainTextFromLexicalNode).join("");
}

export function mapPreviewBlogPost(
  doc: Record<string, unknown>,
  cmsOrigin: string,
  allPostsLookup?: PreviewRecordLookup,
  allCategoriesLookup?: PreviewRecordLookup,
): PreviewBlogArticle {
  const categoryValue = doc.category;
  const categoryName =
    typeof categoryValue === "string"
      ? nonEmpty(lookupRecord(allCategoriesLookup, categoryValue)?.name)
      : nonEmpty(asRecord(categoryValue).name);

  const readingMinutes =
    typeof doc.readingTime === "number" && doc.readingTime > 0
      ? Math.round(doc.readingTime)
      : 5;

  const rawStatus = nonEmpty(doc.editorialStatus);
  const editorialStatus: PreviewEditorialStatus =
    rawStatus === "in_review" ||
    rawStatus === "published" ||
    rawStatus === "archived"
      ? rawStatus
      : "draft";

  const publishedAtIso =
    nonEmpty(doc.publishedAt) ?? nonEmpty(doc.createdAt) ?? "";
  const updatedAtIso = nonEmpty(doc.updatedAt);

  const featuredImageObj =
    doc.featuredImage && typeof doc.featuredImage === "object"
      ? asRecord(doc.featuredImage)
      : null;
  const isCoverDecorative = featuredImageObj?.isDecorative === true;
  const title = nonEmpty(doc.title) ?? "Untitled Article";
  const coverImageAlt = isCoverDecorative
    ? ""
    : nonEmpty(featuredImageObj?.altText) ?? title;

  const authorImageObj =
    doc.authorImage && typeof doc.authorImage === "object"
      ? asRecord(doc.authorImage)
      : null;
  const authorImage = resolvePreviewMediaUrl(doc.authorImage, cmsOrigin, "");
  const authorName =
    nonEmpty(doc.authorDisplayName) ?? "Talentwave Editorial Team";
  const authorImageAlt = authorImage
    ? authorImageObj?.isDecorative === true
      ? ""
      : nonEmpty(authorImageObj?.altText) ?? authorName
    : undefined;

  const tableOfContents = asArray(doc.tableOfContents)
    .map((item) => {
      const entry = asRecord(item);
      const id = nonEmpty(entry.anchorId);
      const label = nonEmpty(entry.label);
      if (!id || !label) {
        return null;
      }
      return { id, label };
    })
    .filter((item): item is { id: string; label: string } => item !== null);

  const relatedSlugs = asArray(doc.relatedPosts)
    .map((rel) => {
      if (typeof rel === "string") {
        const matched = lookupRecord(allPostsLookup, rel);
        if (
          !matched ||
          matched.editorialStatus !== "published" ||
          matched._status === "draft"
        ) {
          return null;
        }
        return nonEmpty(matched.slug) ?? null;
      }
      const relObj = asRecord(rel);
      if (
        (relObj.editorialStatus !== undefined &&
          relObj.editorialStatus !== "published") ||
        relObj._status === "draft"
      ) {
        return null;
      }
      return nonEmpty(relObj.slug) ?? null;
    })
    .filter((slug): slug is string => Boolean(slug));

  const lexicalContent =
    doc.content && typeof doc.content === "object"
      ? (doc.content as PreviewLexicalState)
      : null;
  const firstParagraph = lexicalContent?.root?.children?.find(
    (n) => n.type === "paragraph",
  );
  const introduction =
    (firstParagraph ? extractPlainTextFromLexicalNode(firstParagraph).trim() : "") ||
    nonEmpty(doc.excerpt) ||
    "";

  const faqs = asArray(doc.faqs)
    .map((faq) => {
      const entry = asRecord(faq);
      return {
        question: nonEmpty(entry.question) ?? "",
        answer: nonEmpty(entry.answer) ?? "",
      };
    })
    .filter((faq) => faq.question.length > 0 && faq.answer.length > 0);

  return {
    id: String(doc.id ?? ""),
    slug: nonEmpty(doc.slug) ?? "",
    title,
    excerpt: nonEmpty(doc.excerpt) ?? "",
    editorialStatus,
    category: categoryName ?? "Digital Marketing",
    author: {
      name: authorName,
      role: nonEmpty(doc.authorRole),
      bio: nonEmpty(doc.authorBio),
      image: authorImage || undefined,
      imageAlt: authorImageAlt,
      profileUrl: nonEmpty(doc.authorProfileUrl),
    },
    publishedAt: publishedAtIso,
    publishedAtFormatted: formatPreviewDateUtc(publishedAtIso) || "Draft",
    updatedAt: updatedAtIso,
    updatedAtFormatted: updatedAtIso
      ? formatPreviewDateUtc(updatedAtIso)
      : undefined,
    readingTime: `${readingMinutes} min read`,
    coverImage: resolvePreviewMediaUrl(
      doc.featuredImage,
      cmsOrigin,
      "/images/hero-fallback/stage-0-sculpture.webp",
    ),
    coverImageAlt,
    isCoverDecorative,
    featured: doc.featured === true,
    isDraft: true,
    introduction,
    tableOfContents,
    faqs,
    relatedSlugs,
    lexicalContent,
    tags: asArray(doc.tags)
      .map((t) => nonEmpty(asRecord(t).tag))
      .filter((t): t is string => Boolean(t)),
    aeo: mapPreviewAeo(doc.aeo),
  };
}
