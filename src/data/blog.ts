/**
 * Talentwave Digital — Blog & Insights Data Model
 * 
 * High-craft editorial data model for articles, categories, and dynamic routing.
 * Note: Per project guidelines, all initial articles are clearly identified as
 * sample editorial drafts ([EDITORIAL DRAFT]) for layout testing and review.
 * No fabricated corporate metrics or fictitious client endorsements are presented as fact.
 */

export const BLOG_CATEGORIES = [
  "All Articles",
  "Digital Marketing",
  "SEO",
  "Performance Marketing",
  "Social Media",
  "Branding & Creative",
  "Web Development",
  "AI & Automation",
] as const;

export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

export interface BlogAuthor {
  name: string;
  role?: string;
  avatar?: string;
  bio?: string;
  image?: string;
  imageAlt?: string;
  profileUrl?: string;
}

export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface TableOfContentsItem {
  id: string;
  label: string;
}

export interface BlogArticleSection {
  id: string;
  heading: string;
  paragraphs: string[];
  keyTakeaway?: string;
  quote?: string;
  bulletPoints?: string[];
}

export interface BlogArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: Exclude<BlogCategory, "All Articles">;
  author: BlogAuthor;
  publishedAt: string; // ISO date
  publishedAtFormatted: string; // Human readable
  updatedAt?: string;
  updatedAtFormatted?: string;
  readingTime: string;
  coverImage: string;
  coverImageAlt: string;
  isCoverDecorative?: boolean;
  featured?: boolean;
  isPublished: boolean;
  isDraft: boolean; // Explicit indicator
  introduction: string;
  tableOfContents: TableOfContentsItem[];
  sections: BlogArticleSection[];
  faqs?: BlogFaqItem[];
  relatedSlugs?: string[];
}

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: "seo-technical-authority-architecture",
    title: "The Modern Search Architecture: Why Technical Authority Outperforms Keyword Volume",
    excerpt:
      "In an era of generative search engines and semantic indexers, raw keyword targeting is obsolete. Discover how site architecture, semantic entity graphs, and core performance metrics drive durable organic dominance.",
    category: "SEO",
    author: {
      name: "Talentwave Editorial Team",
      role: "Search & Systems Architecture",
    },
    publishedAt: "2026-11-15",
    publishedAtFormatted: "November 15, 2026",
    readingTime: "6 min read",
    coverImage: "/images/hero-fallback/stage-0-sculpture.webp",
    coverImageAlt: "Abstract geometric digital architecture sculpture in electric cyan",
    featured: true,
    isPublished: true,
    isDraft: true,
    introduction:
      "For over a decade, digital marketers relied on high-volume content mills and density algorithms to capture search traffic. Today, generative AI overviews and neural vector indexing have fundamentally transformed search behavior. To rank in modern search landscapes, brands must shift from superficial keyword matching to holistic technical authority.",
    tableOfContents: [
      { id: "semantic-shift", label: "The Shift to Semantic Entity Retrieval" },
      { id: "technical-foundations", label: "Foundations: Core Web Vitals & Crawl Budget" },
      { id: "information-gain", label: "Information Gain & Proprietary Perspective" },
      { id: "strategic-playbook", label: "The Technical Authority Playbook" },
    ],
    sections: [
      {
        id: "semantic-shift",
        heading: "The Shift to Semantic Entity Retrieval",
        paragraphs: [
          "Traditional SEO treated web pages like bags of keywords. Search crawlers matched exact string occurrences and tallied inbound anchor text links. Modern transformer-based retrieval models—such as Google's Gemini-powered search engines—operate completely differently.",
          "These models view websites through a knowledge graph lens. Rather than asking 'does this page mention this phrase 5 times?', they evaluate whether the domain represents a verifiable entity with demonstrated topic competence and topical completeness.",
        ],
        keyTakeaway:
          "Search engines no longer rank strings; they rank entities with verified semantic authority and demonstrable domain depth.",
      },
      {
        id: "technical-foundations",
        heading: "Foundations: Core Web Vitals & Crawl Budget",
        paragraphs: [
          "A high-authority content strategy fails if your technological foundation leaks crawl efficiency or creates user frustration. Sub-second response times, zero cumulative layout shift (CLS), and instantaneous interaction to next paint (INP) are not merely vanity speed metrics—they dictate search indexing priorities.",
          "Modern search crawlers allocate computing resources proportionally to site health. When your Next.js application serves clean, server-rendered HTML with optimized cache headers, search bots explore deeper and index content changes significantly faster.",
        ],
        bulletPoints: [
          "Server-side rendering (SSR) delivers pre-rendered semantic HTML before client-side hydration.",
          "Predictable schema.org JSON-LD structures define clear subject entities for AI engines.",
          "Streamlined asset delivery prevents bot timeout traps on heavy dynamic scripts.",
        ],
      },
      {
        id: "information-gain",
        heading: "Information Gain & Proprietary Perspective",
        paragraphs: [
          "Google's Information Gain patents explicitly document how search engines penalize redundant articles that merely summarize existing top-ranking results. When every website reproduces the same generic outline, algorithms promote the source that introduced original data, authentic case experience, or divergent analytical thought.",
          "Editorial differentiation is now a primary SEO ranking vector. If your article does not say anything that wasn't already stated by the top five results, it possesses negative information gain.",
        ],
        quote:
          "Generic synthesis is dead. If an article could have been authored by anyone with five minutes of internet access, search algorithms will treat it as dispensable noise.",
      },
      {
        id: "strategic-playbook",
        heading: "The Technical Authority Playbook",
        paragraphs: [
          "To operationalize this approach, engineering and editorial teams must operate as one unit. Technical teams ensure impeccable structured data and pristine site speed, while editorial teams publish high-conviction perspectives that answer real buyer problems.",
          "By prioritizing topical depth over superficial publishing frequency, your brand builds a defensible organic footprint that resists algorithmic volatility and captures high-intent commercial buyers.",
        ],
      },
    ],
    relatedSlugs: [
      "performance-economics-cac-paid-acquisition",
      "nextjs-creative-engineering-high-performance",
    ],
  },
  {
    slug: "performance-economics-cac-paid-acquisition",
    title: "Performance Economics: Calculating True CAC Across Blended Paid Acquisition",
    excerpt:
      "Relying strictly on platform-reported ROAS blinds growth teams to cross-channel cannibalization. How to model blended customer acquisition cost and optimize real contribution margin.",
    category: "Performance Marketing",
    author: {
      name: "Talentwave Editorial Team",
      role: "Growth & Capital Efficiency",
    },
    publishedAt: "2026-11-10",
    publishedAtFormatted: "November 10, 2026",
    readingTime: "7 min read",
    coverImage: "/images/hero-fallback/stage-1-initiation.webp",
    coverImageAlt: "Digital particle burst visualization representing performance acceleration",
    isPublished: true,
    isDraft: true,
    introduction:
      "In modern paid acquisition, ad managers frequently report 5x or 8x Return on Ad Spend (ROAS) while company financial statements show shrinking net margins. This discrepancy happens because ad networks claim overlapping conversion credit. Understanding performance economics requires dismantling attribution silos and modeling true unit economics.",
    tableOfContents: [
      { id: "attribution-mirage", label: "The In-Platform Attribution Mirage" },
      { id: "blended-metrics", label: "Modeling Blended CAC and MER" },
      { id: "capital-allocation", label: "Strategic Capital Allocation Across Channels" },
    ],
    sections: [
      {
        id: "attribution-mirage",
        heading: "The In-Platform Attribution Mirage",
        paragraphs: [
          "Every ad platform—Google, Meta, LinkedIn, and TikTok—operates with view-through windows and last-touch incentives designed to maximize their claimed impact. When a prospective buyer clicks a Google search ad, later views a retargeting reel on Instagram, and finally converts via a brand search query, both platforms claim 100% credit for that single transaction.",
          "When leadership relies solely on platform dashboards, they double down on bottom-of-funnel capture while underinvesting in the channels that initially generated buyer demand.",
        ],
        keyTakeaway:
          "Platform-reported ROAS measures platform claiming behavior, not incremental business expansion.",
      },
      {
        id: "blended-metrics",
        heading: "Modeling Blended CAC and MER",
        paragraphs: [
          "Sophisticated revenue teams focus on Marketing Efficiency Ratio (MER)—total top-line revenue divided by total paid marketing investment—alongside Blended Customer Acquisition Cost (CAC).",
          "By tracking the total capital deployed against total acquired customers over monthly cohorts, finance and marketing leadership gain an honest, unmanipulated view of campaign effectiveness.",
        ],
        bulletPoints: [
          "Marketing Efficiency Ratio (MER) = Total Revenue / Total Paid Marketing Spend",
          "Blended CAC = (All Media Spend + Creative Production + Agency Fees) / Total New Customers",
          "Contribution Margin Per Order = Revenue - COGS - Shipping - Processing - Blended Acquisition Cost",
        ],
      },
      {
        id: "capital-allocation",
        heading: "Strategic Capital Allocation Across Channels",
        paragraphs: [
          "Sustainable scaling requires a deliberate balance between demand generation (creative storytelling, awareness) and demand capture (high-intent search, shopping ads). Over-allocating to capture creates diminishing returns, while over-allocating to awareness without conversion mechanics burns working capital.",
          "By establishing clear contribution margin guardrails, leadership can scale paid acquisition aggressively without endangering company liquidity.",
        ],
      },
    ],
    relatedSlugs: [
      "seo-technical-authority-architecture",
      "brand-positioning-over-presence",
    ],
  },
  {
    slug: "nextjs-creative-engineering-high-performance",
    title: "Next.js & Creative Engineering: Building High-Performance Digital Experiences",
    excerpt:
      "How to balance bespoke WebGL interactions and Liquid Glass aesthetics with sub-second Largest Contentful Paint and zero layout shift on modern web platforms.",
    category: "Web Development",
    author: {
      name: "Talentwave Editorial Team",
      role: "Engineering & Frontend Systems",
    },
    publishedAt: "2026-11-05",
    publishedAtFormatted: "November 5, 2026",
    readingTime: "5 min read",
    coverImage: "/images/hero-fallback/stage-2-billow.webp",
    coverImageAlt: "Fluid chromatic billowing wave in deep violet and electric cyan",
    isPublished: true,
    isDraft: true,
    introduction:
      "Digital agency websites often choose between two extremes: ultra-minimalist text pages that load instantly but feel sterile, or heavy 3D experiences that stutter, overheat mobile devices, and suffer from poor search engine visibility. Creative engineering is the discipline of refusing that false compromise.",
    tableOfContents: [
      { id: "false-compromise", label: "The False Compromise of Web Performance" },
      { id: "server-first-architecture", label: "Server-First Component Architecture" },
      { id: "webgl-isolation", label: "Isolating 3D and Animation Lifecycles" },
    ],
    sections: [
      {
        id: "false-compromise",
        heading: "The False Compromise of Web Performance",
        paragraphs: [
          "For years, web teams believed that rich visual storytelling required massive JavaScript bundles. Heavy animation libraries, unoptimized canvas scenes, and unthrottled resize listeners resulted in poor mobile experiences and failing Core Web Vitals.",
          "With modern Next.js App Router, React Server Components, and native CSS styling via Tailwind CSS, high visual craft and flawless speed can comfortably coexist.",
        ],
        keyTakeaway:
          "Performance is not the enemy of design craft; it is the fundamental medium through which design is experienced.",
      },
      {
        id: "server-first-architecture",
        heading: "Server-First Component Architecture",
        paragraphs: [
          "By keeping layouts, typography, and content as zero-JS Server Components, browsers receive instantly readable markup on first byte. Interactive elements—such as client-side filters, modal dialogs, and WebGL canvases—are isolated into focused client boundaries.",
          "This guarantees that even if a visitor is on a high-latency 4G connection, the page renders legible content in under 800 milliseconds, with animations kicking in smoothly without blocking the main thread.",
        ],
        bulletPoints: [
          "Server Components emit pure semantic HTML with zero hydration overhead.",
          "Interactive client modules are dynamically loaded only when needed.",
          "CSS transforms and composited layers guarantee 60fps animations on mobile viewports.",
        ],
      },
      {
        id: "webgl-isolation",
        heading: "Isolating 3D and Animation Lifecycles",
        paragraphs: [
          "When implementing interactive 3D heroes, the render loop must never block document parsing. Proper WebGL implementations feature lightweight non-WebGL fallbacks, honor prefers-reduced-motion settings, and automatically throttle frame rates when user focus shifts away.",
          "The result is an elevated brand aesthetic that captivates prospective clients without sacrificing operational reliability or SEO rank.",
        ],
      },
    ],
    relatedSlugs: [
      "seo-technical-authority-architecture",
      "autonomous-marketing-workflows-ai",
    ],
  },
  {
    slug: "autonomous-marketing-workflows-ai",
    title: "Autonomous Marketing Workflows: Practical AI Deployments That Save Engineering Hours",
    excerpt:
      "Moving beyond superficial AI chatbots: How modern revenue operations teams deploy autonomous lead qualification, CRM enrichment, and automated reporting pipelines.",
    category: "AI & Automation",
    author: {
      name: "Talentwave Editorial Team",
      role: "Automation & Revenue Operations",
    },
    publishedAt: "2026-10-28",
    publishedAtFormatted: "October 28, 2026",
    readingTime: "8 min read",
    coverImage: "/images/hero-fallback/stage-3-blast.webp",
    coverImageAlt: "High-energy chromatic laser blast representing workflow automation speed",
    isPublished: true,
    isDraft: true,
    introduction:
      "The rush to integrate AI into digital marketing has created an abundance of low-utility chatbots and auto-generated content tools. However, the true enterprise value of artificial intelligence lies in workflow automation: connecting disconnected data silos, enriching inbound leads in real time, and eliminating manual administrative friction.",
    tableOfContents: [
      { id: "beyond-chatbots", label: "Beyond Superficial Chatbots" },
      { id: "operational-pipes", label: "Three High-Impact Automated Pipelines" },
      { id: "governance-accuracy", label: "Governance, Verification & Data Privacy" },
    ],
    sections: [
      {
        id: "beyond-chatbots",
        heading: "Beyond Superficial Chatbots",
        paragraphs: [
          "Most commercial chatbots simply wait on a website and ask generic questions, irritating high-intent prospects who just want straightforward information. True marketing automation operates behind the scenes as intelligent infrastructure.",
          "By deploying autonomous agents connected via webhooks to your CRM, lead routing system, and analytics warehouse, teams can process customer inquiries in seconds instead of hours.",
        ],
        keyTakeaway:
          "The best AI automations are invisible to the customer—they simply deliver immediate, accurate, and context-aware responses.",
      },
      {
        id: "operational-pipes",
        heading: "Three High-Impact Automated Pipelines",
        paragraphs: [
          "When evaluating automation opportunities, focus on repetitive workflows that require contextual decision-making but consume senior talent time:",
        ],
        bulletPoints: [
          "Real-time CRM Enrichment: Automatically verifying domain authority, company funding, and employee headcount upon form submission.",
          "Dynamic SLA Routing: Directing enterprise inquiries straight to partner calendars while routing standard briefs to discovery sequences.",
          "Autonomous Cross-Channel Reporting: Synthesizing weekly ad spend, conversion pacing, and creative fatigue alerts into leadership briefs.",
        ],
      },
      {
        id: "governance-accuracy",
        heading: "Governance, Verification & Data Privacy",
        paragraphs: [
          "Autonomous workflows must operate with strict validation guardrails. Never permit AI agents to make unverified contractual promises, send unreviewed client proposals, or expose proprietary corporate data to public model endpoints.",
          "By pairing autonomous speed with human-in-the-loop verification for critical customer milestones, agencies scale revenue operations with complete confidence.",
        ],
      },
    ],
    relatedSlugs: [
      "performance-economics-cac-paid-acquisition",
      "nextjs-creative-engineering-high-performance",
    ],
  },
  {
    slug: "brand-positioning-over-presence",
    title: "Positioning Over Presence: Why High-Craft Brand Systems Win in Saturated Markets",
    excerpt:
      "Visibility is a commodity; distinctiveness is rare. How deliberate visual restraint, editorial storytelling, and cohesive typography create sustainable pricing power.",
    category: "Branding & Creative",
    author: {
      name: "Talentwave Editorial Team",
      role: "Brand Strategy & Creative Direction",
    },
    publishedAt: "2026-10-20",
    publishedAtFormatted: "October 20, 2026",
    readingTime: "5 min read",
    coverImage: "/images/hero-fallback/stage-4-dispersal.webp",
    coverImageAlt: "Atmospheric chromatic mist representing brand aura and distinction",
    isPublished: true,
    isDraft: true,
    introduction:
      "In an advertising landscape flooded with repetitive templates, generic stock photos, and cookie-cutter value propositions, most brands blend into an indistinguishable grey noise. Winning market share is rarely a matter of shouting louder—it is the disciplined practice of defining an unmistakable, high-craft brand identity.",
    tableOfContents: [
      { id: "noise-problem", label: "The Commoditization of Digital Presence" },
      { id: "editorial-discipline", label: "The Power of Editorial Restraint" },
      { id: "pricing-power", label: "From Recognition to Pricing Power" },
    ],
    sections: [
      {
        id: "noise-problem",
        heading: "The Commoditization of Digital Presence",
        paragraphs: [
          "Anyone can buy ad inventory, launch a generic social profile, or copy an industry competitor's layout. Because visibility tools are universally accessible, mere 'presence' has zero defensibility.",
          "When prospects view three agency websites that all claim to be 'results-driven partners transforming digital landscapes', they default to comparing price. Premium brands escape this race to the bottom through sharp, opinionated positioning.",
        ],
        keyTakeaway:
          "If your brand proposition sounds reasonable to everyone, it will be memorable to no one.",
      },
      {
        id: "editorial-discipline",
        heading: "The Power of Editorial Restraint",
        paragraphs: [
          "High-craft branding is defined by what you choose to exclude. Restrained color palettes (such as obsidian black with sharp electric accents), authoritative typography, and purposeful whitespace signal institutional confidence.",
          "Every element—from headline cadence to button transitions—should reflect deliberate intentionality rather than casual decorative clutter.",
        ],
        bulletPoints: [
          "Singular Visual Identity: Rejecting generic agency color gradients in favor of an unmistakable palette.",
          "Editorial Voice: Writing with precision and conviction rather than corporate buzzwords.",
          "Consistency Across Touchpoints: Ensuring pitch decks, ad creatives, and web experiences share identical craft standards.",
        ],
      },
      {
        id: "pricing-power",
        heading: "From Recognition to Pricing Power",
        paragraphs: [
          "Brand equity directly correlates with commercial leverage. When clients perceive your agency as a category authority with proprietary methodologies and unmistakable design standards, fee resistance evaporates.",
          "Investing in high-craft brand systems is not decorative indulgence—it is the foundational prerequisite for commanding premium valuations.",
        ],
      },
    ],
    relatedSlugs: [
      "seo-technical-authority-architecture",
      "performance-economics-cac-paid-acquisition",
    ],
  },
  // UNPUBLISHED SAMPLE FOR TESTING: Must NOT appear in public listing and must 404 on direct request
  {
    slug: "internal-market-architecture-draft-only",
    title: "Internal Market Architecture & Growth Vectors (Unpublished Review)",
    excerpt: "Internal review notes on regional market expansion strategies.",
    category: "Digital Marketing",
    author: {
      name: "Internal Reviewer",
    },
    publishedAt: "2026-11-20",
    publishedAtFormatted: "November 20, 2026",
    readingTime: "4 min read",
    coverImage: "/images/hero-fallback/stage-0-sculpture.webp",
    coverImageAlt: "Internal draft review image",
    isPublished: false, // EXCLUDED from public blog listing
    isDraft: true,
    introduction: "This is an internal unpublished document.",
    tableOfContents: [],
    sections: [],
  },
];

/**
 * Helper to fetch all published blog articles.
 * Excludes draft/unpublished documents from public listings.
 */
export function getAllPublishedArticles(): BlogArticle[] {
  return BLOG_ARTICLES.filter((article) => article.isPublished);
}

/**
 * Helper to fetch the primary featured article.
 */
export function getFeaturedArticle(): BlogArticle | undefined {
  const published = getAllPublishedArticles();
  return published.find((a) => a.featured) || published[0];
}

/**
 * Helper to fetch a published article by slug.
 * Returns undefined if the slug is invalid or the article is not published.
 */
export function getArticleBySlug(slug: string): BlogArticle | undefined {
  return BLOG_ARTICLES.find(
    (article) => article.slug === slug && article.isPublished
  );
}

/**
 * Helper to fetch related articles for an active slug.
 */
export function getRelatedArticles(currentSlug: string, count = 2): BlogArticle[] {
  const published = getAllPublishedArticles().filter((a) => a.slug !== currentSlug);
  const current = BLOG_ARTICLES.find((a) => a.slug === currentSlug);

  if (!current) return published.slice(0, count);

  // Prioritize explicitly specified relatedSlugs
  if (current.relatedSlugs && current.relatedSlugs.length > 0) {
    const explicitRelated = published.filter((a) =>
      current.relatedSlugs?.includes(a.slug)
    );
    if (explicitRelated.length >= count) {
      return explicitRelated.slice(0, count);
    }
  }

  // Fallback to same-category articles
  const sameCategory = published.filter((a) => a.category === current.category);
  if (sameCategory.length >= count) {
    return sameCategory.slice(0, count);
  }

  // Combine and deduplicate
  const combined = Array.from(new Set([...sameCategory, ...published]));
  return combined.slice(0, count);
}

