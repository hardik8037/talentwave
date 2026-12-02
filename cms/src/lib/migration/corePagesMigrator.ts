import type { Payload } from "payload";

export const CORE_PAGE_SLUGS = [
  "home",
  "about",
  "services",
  "blog",
  "contact",
  "privacy-policy",
  "terms",
] as const;

export type CorePageSlug = (typeof CORE_PAGE_SLUGS)[number];

export interface CorePageSeed {
  title: string;
  slug: CorePageSlug;
  pageTemplate:
    | "home"
    | "about"
    | "services-overview"
    | "blog-overview"
    | "contact"
    | "legal"
    | "standard";
  summary: string;
  heroConfig?: Record<string, unknown>;
  legalMeta?: Record<string, unknown>;
  content?: Record<string, unknown>;
  sections: Array<Record<string, unknown>>;
  seo: Record<string, unknown>;
}

export interface CorePageDiffSnapshot {
  id?: string;
  title: string;
  slug: string;
  pageTemplate: string;
  editorialStatus: string;
  sectionsCount: number;
  sectionTypes: string[];
  hasContent: boolean;
  seoTitle?: string;
}

export interface CorePageMigrationEntry {
  slug: CorePageSlug;
  action: "create" | "update" | "skip";
  reason: string;
  before: CorePageDiffSnapshot | null;
  after: CorePageDiffSnapshot;
}

export interface CorePagesMigrationReport {
  mode: "dry-run" | "execute";
  executedWrites: boolean;
  overwriteExisting: boolean;
  sourceDatabase: string;
  ownerId: string | null;
  summary: {
    totalTargetPages: number;
    createdCount: number;
    updatedCount: number;
    skippedCount: number;
  };
  pages: CorePageMigrationEntry[];
}

function makeTextNode(text: string, format = 0) {
  return {
    type: "text" as const,
    version: 1 as const,
    detail: 0,
    format,
    mode: "normal" as const,
    style: "",
    text,
  };
}

function makeHeading(text: string, tag: "h2" | "h3" = "h2") {
  return {
    type: "heading" as const,
    version: 1 as const,
    tag,
    direction: "ltr" as const,
    format: "" as const,
    indent: 0,
    children: [makeTextNode(text)],
  };
}

function makeParagraph(parts: Array<{ text: string; bold?: boolean }>) {
  return {
    type: "paragraph" as const,
    version: 1 as const,
    direction: "ltr" as const,
    format: "" as const,
    indent: 0,
    textFormat: 0,
    children: parts.map((p) => makeTextNode(p.text, p.bold ? 1 : 0)),
  };
}

function makeBulletList(
  items: Array<Array<{ text: string; bold?: boolean }>>
) {
  return {
    type: "list" as const,
    version: 1 as const,
    listType: "bullet" as const,
    tag: "ul" as const,
    start: 1,
    direction: "ltr" as const,
    format: "" as const,
    indent: 0,
    children: items.map((parts, idx) => ({
      type: "listitem" as const,
      version: 1 as const,
      value: idx + 1,
      direction: "ltr" as const,
      format: "" as const,
      indent: 0,
      children: parts.map((p) => makeTextNode(p.text, p.bold ? 1 : 0)),
    })),
  };
}

function makeLexicalRoot(children: Array<Record<string, unknown>>) {
  return {
    root: {
      type: "root",
      direction: "ltr",
      format: "",
      indent: 0,
      version: 1,
      children,
    },
  };
}

/**
 * Builds the canonical seed definitions for the 7 core pages strictly from verified website copy.
 * Never fabricates case studies, client testimonials, or metrics.
 */
export function buildCorePagesSeedData(): CorePageSeed[] {
  return [
    {
      title: "Homepage",
      slug: "home",
      pageTemplate: "home",
      summary:
        "Independent digital marketing agency combining strategy, creative thinking, technology and performance to help ambitious brands get noticed, grow faster, and stay ahead.",
      heroConfig: {
        topTag: "TALENTWAVE DIGITAL · DIGITAL MARKETING AGENCY",
        leftWord: "DIFFERENT",
        rightWord: "GROWTH",
        manifestoBadge: "AGENCY MANIFESTO",
        manifestoHeading:
          "TALENTWAVE DIGITAL IS A DIGITAL MARKETING AGENCY AT THE INTERSECTION OF STRATEGY, CREATIVITY AND TECHNOLOGY. WE BUILD EXPERIENCES THAT HELP BRANDS GROW.",
        manifestoBody:
          "We bring marketing campaigns, web experiences, content and automation together to help ambitious businesses build authority and scale.",
        cornerPillars: "STRATEGY · CREATIVE · AUTOMATION",
        ctaLabel: "START A PROJECT",
        ctaHref: "/contact",
      },
      sections: [
        {
          blockType: "featureGrid",
          eyebrow: "INDEPENDENT DIGITAL MARKETING AGENCY",
          sectionTag: "01 / INTRODUCTION",
          layoutVariant: "pillars-3",
          sectionTitle: "We help brands get noticed, grow faster, and stay ahead.",
          sectionDescription:
            "We help businesses build a stronger online presence through digital marketing, creative content, websites and automation. From attracting new customers to improving customer communication, we bring the right services together to help brands grow.",
          primaryLinkLabel: "About Our Approach",
          primaryLinkHref: "/about",
          items: [
            {
              stepLabel: "01 // ATTRACT",
              title: "Targeted Visibility",
              description:
                "Search engine optimization and performance advertising designed to put your brand in front of high-intent customers when it matters most.",
              iconKey: "target",
            },
            {
              stepLabel: "02 // ENGAGE",
              title: "Creative Authority",
              description:
                "Memorable brand identities, high-conversion websites, and compelling creative content that differentiate your business from competitors.",
              iconKey: "sparkles",
            },
            {
              stepLabel: "03 // SCALE",
              title: "Operational Growth",
              description:
                "Marketing automation, CRM pipelines, and data-driven optimizations that save time and build repeatable customer acquisition systems.",
              iconKey: "trending-up",
            },
          ],
        },
        {
          blockType: "featureGrid",
          eyebrow: "WHAT WE DO",
          sectionTag: "02 / CAPABILITIES",
          layoutVariant: "services-pillars",
          sectionTitle: "Connected capabilities built for growth.",
          sectionDescription:
            "Five complementary categories working independently or together to build your presence and scale acquisition.",
          primaryLinkLabel: "Explore Full Services Portfolio",
          primaryLinkHref: "/services",
          items: [
            {
              stepLabel: "01",
              tag: "SEARCH & REACH",
              title: "Digital Marketing & SEO",
              description:
                "We improve search visibility and organic reach through technical optimization, structural content strategy, and authoritative search placement that brings consistent customer traffic.",
              businessImpact:
                "Engineered for compounding organic pipeline and market authority.",
              href: "/services/seo-search-growth",
              highlights: [
                { label: "Technical Crawl & Core Web Vitals" },
                { label: "High-Intent Keyword Matrix" },
                { label: "Editorial Authority Content Engine" },
                { label: "Continuous Ranking & Conversion Governance" },
              ],
            },
            {
              stepLabel: "02",
              tag: "TARGETING & SCALE",
              title: "Paid Advertising",
              description:
                "We design and manage high-intent paid campaigns across Google and Meta, focusing on measurable customer acquisition, cost efficiency, and predictable returns on ad spend.",
              businessImpact:
                "Structured for capital efficiency, low acquisition cost, and compounding ROAS.",
              href: "/services/performance-marketing",
              highlights: [
                { label: "High-Intent Google Ads Architecture" },
                { label: "Meta Creative Funnel Optimization" },
                { label: "Real-Time CAC & ROAS Analytics" },
                { label: "Audience Segmentation & Retargeting" },
              ],
            },
            {
              stepLabel: "03",
              tag: "CREATIVE & ENGINEERING",
              title: "Website Design & Development",
              description:
                "We create high-speed, mobile-friendly websites and landing pages that showcase your brand, guide visitors seamlessly, and maximize commercial conversions.",
              businessImpact:
                "Built to elevate brand authority and maximize visitor-to-lead conversion.",
              href: "/services/web-development",
              highlights: [
                { label: "Sub-Second Next.js Performance" },
                { label: "Conversion Rate Architecture" },
                { label: "Liquid Glass Design Systems" },
                { label: "Mobile Fluidity & Accessibility" },
              ],
            },
            {
              stepLabel: "04",
              tag: "IDENTITY & POSITIONING",
              title: "Branding & Creative",
              description:
                "We craft distinct visual identities, creative direction, commercial video, and social media content that communicate what makes your business unique.",
              businessImpact:
                "Designed to build enduring market perception and premium brand trust.",
              href: "/services/branding-identity",
              highlights: [
                { label: "Distinct Visual Brand Guidelines" },
                { label: "Positioning & Narrative Strategy" },
                { label: "High-Craft Commercial Production" },
                { label: "Multi-Platform Editorial Assets" },
              ],
            },
            {
              stepLabel: "05",
              tag: "SYSTEMS & WORKFLOWS",
              title: "AI & Marketing Automation",
              description:
                "We deploy intelligent chatbots, WhatsApp automated messaging, and CRM workflows that handle inbound inquiries 24/7, route leads, and save your team valuable hours.",
              businessImpact:
                "Replaces repetitive manual tasks with 24/7 autonomous intelligence.",
              href: "/services/ai-workflow-automation",
              highlights: [
                { label: "Inbound Lead Qualification Bots" },
                { label: "Direct Conversational Funnels" },
                { label: "CRM Pipeline Sync & Routing" },
                { label: "End-to-End Operational Efficiency" },
              ],
            },
          ],
        },
        {
          blockType: "processSteps",
          eyebrow: "OUR PROCESS",
          sectionTag: "04 / METHODOLOGY",
          layoutVariant: "timeline",
          sectionTitle: "From the first idea to the final result.",
          sectionDescription:
            "We operate through four clear, structured stages that keep communication straightforward and deliver predictable business outcomes.",
          steps: [
            {
              stepLabel: "01",
              title: "UNDERSTAND",
              tagline: "Research & Objectives",
              description:
                "We begin by listening closely to understand your business model, customer audience, market challenges, and immediate growth targets.",
              focusItems: [
                { item: "Customer Intent Analysis" },
                { item: "Market Opportunity Diagnostics" },
                { item: "Technical & SEO Audit" },
              ],
            },
            {
              stepLabel: "02",
              title: "PLAN",
              tagline: "Strategy & Direction",
              description:
                "We choose the most effective combination of channels, messaging angles, and technical infrastructure before spending time or budget.",
              focusItems: [
                { item: "Channel Strategy Blueprint" },
                { item: "Creative Direction" },
                { item: "Acquisition Roadmap" },
              ],
            },
            {
              stepLabel: "03",
              title: "EXECUTE",
              tagline: "Creation & Deployment",
              description:
                "Our team designs, builds, and launches your marketing campaigns, web experiences, brand assets, and automated workflows.",
              focusItems: [
                { item: "Campaign & Ads Setup" },
                { item: "Website & Landing Pages" },
                { item: "Automation & Lead Systems" },
              ],
            },
            {
              stepLabel: "04",
              title: "IMPROVE",
              tagline: "Measurement & Growth",
              description:
                "We track real conversion data, review campaign returns, identify new opportunities, and refine your marketing systems continuously.",
              focusItems: [
                { item: "Performance Review" },
                { item: "Conversion Optimization" },
                { item: "Iterative Scaling" },
              ],
            },
          ],
        },
        {
          blockType: "principleRows",
          eyebrow: "WHY PARTNER WITH US",
          sectionTag: "05 / THE DIFFERENCE",
          heading: "One team. A clearer way to grow.",
          highlightedPhrase: "clearer way to grow",
          description:
            "Digital marketing works better when the right people, creative thinking and technology work together.",
          items: [
            {
              stepLabel: "01",
              title: "Connected marketing services",
              statement: "No disconnected silos. Everything works together.",
              description:
                "When your SEO, advertising, website and automation share the same strategy, your customer acquisition becomes more efficient and predictable.",
            },
            {
              stepLabel: "02",
              title: "Creative work with business purpose",
              statement: "Design that looks great and actually converts.",
              description:
                "We design creative assets, video content and brand identities with a clear objective: to capture attention, build trust, and encourage customer action.",
            },
            {
              stepLabel: "03",
              title: "Websites designed for real customers",
              statement: "Fast, clear and built around user experience.",
              description:
                "Your website should make it effortless for visitors to find what they need, understand your value, and take the next step without frustration.",
            },
            {
              stepLabel: "04",
              title: "Automation that saves time",
              statement: "Smart systems that handle repetitive tasks.",
              description:
                "Automated WhatsApp messaging, email responses, and CRM integrations ensure potential customers get fast replies while your team focuses on growth.",
            },
            {
              stepLabel: "05",
              title: "Continuous performance improvement",
              statement: "Data-informed refinements over time.",
              description:
                "We review performance metrics, test landing pages, and refine ad targeting on an ongoing basis to help your marketing return compound over time.",
            },
          ],
        },
        {
          blockType: "callToAction",
          badgeText: "Open for New Client Inquiries",
          heading: "Let's talk about growing your business.",
          highlightedPhrase: "growing your business",
          description:
            "Tell us about your business and what you want to achieve. We'll help you identify the right next steps.",
          buttonLabel: "Start a Project",
          buttonHref: "/contact",
          secondaryButtonLabel: "Talk to Our Team",
          secondaryButtonHref: "/contact#inquiry-form",
          showContactMeta: true,
        },
      ],
      seo: {
        seoTitle:
          "Talentwave Digital — Different Thinking. Extraordinary Growth.",
        metaDescription:
          "Independent digital marketing agency combining strategy, creative thinking, technology and performance to help ambitious brands get noticed, grow faster, and stay ahead.",
        canonicalUrl: "https://talentwavedigital.com",
        ogTitle:
          "Talentwave Digital — Different Thinking. Extraordinary Growth.",
        ogDescription:
          "We help brands get noticed, grow faster, and stay ahead through connected strategy, creative engineering, and measurable performance marketing.",
        robots: { noIndex: false, noFollow: false },
      },
    },
    {
      title: "About Us",
      slug: "about",
      pageTemplate: "about",
      summary:
        "Talentwave Digital combines strategy, creativity, performance marketing, and modern engineering together to turn ambition into measurable digital advantage.",
      sections: [
        {
          blockType: "heroSection",
          eyebrow: "ABOUT TALENTWAVE DIGITAL // CONNECTED GROWTH AGENCY",
          heading: "WE TURN AMBITION INTO digital advantage.",
          highlightedWord: "digital advantage",
          subheading:
            "Talentwave Digital is a digital marketing agency bringing strategy, creativity and technology together to help businesses build stronger brands, reach the right audiences and grow with purpose.",
          primaryCtaLabel: "Start a Conversation",
          primaryCtaHref: "/contact",
          secondaryCtaLabel: "Explore Our Approach",
          secondaryCtaHref: "#who-we-are",
          highlights: [
            { text: "Integrated Single Team" },
            { text: "Measurable Growth Outcomes" },
            { text: "100% Client Asset Ownership" },
          ],
          sidePanel: {
            eyebrow: "SYNTHESIS ARCHITECTURE",
            title: "The Triad Convergence",
            items: [
              {
                title: "Strategy",
                tagline: "Commercial intent & market diagnostics",
                bullets: [
                  { label: "Customer Intent Mapping" },
                  { label: "Channel Economics Audit" },
                  { label: "Positioning Architecture" },
                ],
              },
              {
                title: "Creativity",
                tagline: "Brand craft & persuasive storytelling",
                bullets: [
                  { label: "Distinctive Brand Systems" },
                  { label: "High-Conversion Copywriting" },
                  { label: "Editorial Visual Assets" },
                ],
              },
              {
                title: "Technology",
                tagline: "Modern web engineering & automation",
                bullets: [
                  { label: "Next.js Flagship Frontends" },
                  { label: "Sub-Second Core Web Vitals" },
                  { label: "Autonomous CRM Workflows" },
                ],
              },
            ],
          },
        },
        {
          blockType: "featureGrid",
          eyebrow: "WHO WE ARE // CONNECTED GROWTH ARCHITECTURE",
          sectionTag: "02 / DISCIPLINES",
          layoutVariant: "disciplines-interactive",
          sectionTitle: "Five integrated disciplines engineered as one growth system.",
          sectionDescription:
            "Rather than fragmenting strategy, media buying, creative, web engineering, and automation across siloed vendors, we connect every discipline inside one unified workflow.",
          items: [
            {
              stepLabel: "01",
              title: "Digital Strategy",
              role: "The North Star",
              description:
                "Commercial intent mapping, audience diagnostics, and growth roadmaps.",
              inputsFrom: "Business model & unit economics",
              compoundsWith: "Performance Marketing & Creative",
              businessImpact:
                "Ensures every marketing dollar has a documented commercial objective.",
              iconKey: "compass",
            },
            {
              stepLabel: "02",
              title: "Performance Marketing",
              role: "The Traffic Engine",
              description:
                "Precision multi-channel acquisition across Google Ads, Meta Ads, and Organic Search.",
              inputsFrom: "Strategic commercial intent mapping",
              compoundsWith: "High-Converting Web Experiences",
              businessImpact:
                "Attracts high-intent buyers with predictable unit economics.",
              iconKey: "trending-up",
            },
            {
              stepLabel: "03",
              title: "Creative & Content",
              role: "The Persuasion Layer",
              description:
                "Authoritative editorial content, distinctive brand identity, and video assets.",
              inputsFrom: "Audience psychographics & intent data",
              compoundsWith: "Ad Creative & Landing Page Messaging",
              businessImpact:
                "Differentiates your brand from competitors and drives decisive buyer action.",
              iconKey: "sparkles",
            },
            {
              stepLabel: "04",
              title: "Web Experiences",
              role: "The Conversion Machine",
              description:
                "High-performance Next.js websites engineered for sub-second speed and craft.",
              inputsFrom: "Creative storytelling & technical SEO",
              compoundsWith: "Lead Capture & Tracking Telemetry",
              businessImpact:
                "Turns casual traffic into qualified inquiries without layout shifts or delay.",
              iconKey: "monitor",
            },
            {
              stepLabel: "05",
              title: "Marketing Automation",
              role: "The Compounder",
              description:
                "CRM workflows, email and WhatsApp sequences that nurture leads 24/7.",
              inputsFrom: "Web conversions & inbound lead forms",
              compoundsWith: "Ongoing Customer Lifetime Value",
              businessImpact:
                "Prevents pipeline leakage and accelerates lead-to-opportunity velocity.",
              iconKey: "cpu",
            },
          ],
        },
        {
          blockType: "principleRows",
          eyebrow: "OUR PHILOSOPHY // 5 FOUNDATIONAL PRINCIPLES",
          sectionTag: "03 / PRINCIPLES",
          heading: "GOOD MARKETING IS NEVER just about being seen.",
          highlightedPhrase: "just about being seen",
          description:
            "Visibility without intent burns budget. We believe in building digital systems where strategic rigor, artistic craft, and measurable performance reinforce one another.",
          items: [
            {
              stepLabel: "01",
              tag: "COMMERCIAL FOUNDATION",
              title: "Strategy before execution.",
              statement:
                "Activity without direction is merely expensive noise. We analyze audience intent, market positioning, and channel unit economics before spending budget or writing a line of code.",
              description:
                "Every campaign, redesign, or automation sprint starts with documented commercial hypotheses and verified customer journey mapping.",
            },
            {
              stepLabel: "02",
              tag: "PERSUASION ARCHITECTURE",
              title: "Creativity with a clear purpose.",
              statement:
                "Aesthetics that do not convert are merely decorative. We believe authentic creative craft should arrest attention, clarify complex value propositions, and drive decisive buyer action.",
              description:
                "Our copy, visual identity, and video assets are built specifically around customer buying objections and decision triggers.",
            },
            {
              stepLabel: "03",
              tag: "ENGINEERING CRAFT",
              title: "Technology that solves real problems.",
              statement:
                "We never adopt tools or frameworks for novelty. We build high-performance web applications, headless systems, and automated pipelines that remove friction and accelerate speed.",
              description:
                "Engineered on Next.js with sub-second Core Web Vitals, accessible semantic code, and reliable CRM workflow integrations.",
            },
            {
              stepLabel: "04",
              tag: "MEASURABLE METRICS",
              title: "Performance that can be measured.",
              statement:
                "Vanity metrics produce false comfort, not revenue. We evaluate success through customer acquisition cost, conversion rate, qualified sales pipeline, and compounding commercial return.",
              description:
                "Multi-touch attribution infrastructure and transparent reporting without hidden fees, vanity statistics, or opaque reporting.",
            },
            {
              stepLabel: "05",
              tag: "COMPOUNDING EVOLUTION",
              title: "Continuous learning and improvement.",
              statement:
                "No digital presence or marketing engine is ever finished. Markets evolve, consumer behaviors shift, and platform algorithms change. The best digital assets are dynamic systems.",
              description:
                "Ongoing A/B conversion experimentation, search intent tracking, and iterative sprint cycles that compound your competitive advantage.",
            },
          ],
        },
        {
          blockType: "processSteps",
          eyebrow: "HOW WE WORK // 4-STAGE DELIVERY SYSTEM",
          sectionTag: "04 / WORKFLOW",
          layoutVariant: "interactive-tabs",
          sectionTitle: "A structured system from commercial discovery to compounding scale.",
          steps: [
            {
              stepLabel: "01",
              title: "Discover",
              tagline: "Understand the business, audience, goals and challenges.",
              description:
                "We begin with exhaustive diagnostics. Rather than rushing into campaign launches or interface designs, we interrogate your unit economics, current acquisition bottlenecks, customer intent patterns, and market position.",
              deliverable: "Commercial Discovery Diagnostic & Opportunity Matrix",
              iconKey: "search",
              focusItems: [
                { item: "Executive stakeholder and commercial goal alignment" },
                { item: "Audience intent analysis and buyer persona mapping" },
                { item: "Current channel economics and tech stack audit" },
                { item: "Competitor and market differentiation diagnostics" },
              ],
            },
            {
              stepLabel: "02",
              title: "Strategize",
              tagline: "Build a focused digital strategy and define the direction.",
              description:
                "With verified diagnostics in hand, we architect an actionable growth blueprint. We identify the highest-leverage combination of channels, messaging angles, web architecture, and automated sequences before allocating capital.",
              deliverable:
                "Comprehensive Growth Strategy & Implementation Blueprint",
              iconKey: "compass",
              focusItems: [
                { item: "Target channel allocation and budget efficiency model" },
                { item: "Creative and editorial positioning blueprint" },
                { item: "Technical web architecture and SEO framework" },
                { item: "Conversion funnel and lead automation workflows" },
              ],
            },
            {
              stepLabel: "03",
              title: "Execute",
              tagline:
                "Bring campaigns, creative, web experiences and automation to life.",
              description:
                "Our integrated team builds, tests, and deploys every component. Creative copywriters, Next.js engineers, and performance media buyers work concurrently, ensuring zero friction between strategy and production.",
              deliverable:
                "Fully Deployed Marketing Engine & Digital Infrastructure",
              iconKey: "rocket",
              focusItems: [
                { item: "Next.js web engineering with sub-second page loads" },
                { item: "High-craft creative asset and copywriting production" },
                { item: "Precision ad campaign setup across Google and Meta" },
                { item: "CRM and automated messaging pipeline configuration" },
              ],
            },
            {
              stepLabel: "04",
              title: "Optimize",
              tagline:
                "Measure performance, learn from results and improve continuously.",
              description:
                "Launch is only day one. We establish closed-loop attribution tracking, analyze real buyer interactions, and execute structured iterative sprints to reduce acquisition costs and scale qualified pipeline yield.",
              deliverable:
                "Ongoing Yield Optimization & Compounding Growth Telemetry",
              iconKey: "bar-chart-3",
              focusItems: [
                { item: "Closed-loop multi-touch attribution analysis" },
                { item: "Conversion rate optimization (CRO) testing sprints" },
                { item: "Ad creative refresh and audience segment expansion" },
                { item: "Monthly transparent performance reviews and roadmap tuning" },
              ],
            },
          ],
        },
        {
          blockType: "comparisonTable",
          eyebrow: "WHAT SETS US APART // ARCHITECTURAL COMPARISON",
          sectionTag: "05 / ADVANTAGE",
          heading: "THE COMPOUND VALUE OF A connected partner.",
          highlightedPhrase: "connected partner",
          description:
            "We designed Talentwave Digital to eliminate the common friction points that make traditional agency partnerships inefficient and frustrating.",
          leftColumnLabel: "Talentwave Digital Connected Model",
          rightColumnLabel: "Traditional Fragmented Agency Model",
          rows: [
            {
              title: "Strategy and execution working together",
              connectedApproach:
                "The strategists who architect your growth roadmap directly guide execution, preventing dilution and misaligned priorities.",
              traditionalAgency:
                "High-level strategy presentations handed off to junior teams or external contractors with zero context.",
            },
            {
              title: "Creative thinking supported by data",
              connectedApproach:
                "Visual identity, messaging, and content assets are informed by customer search behavior, buying triggers, and conversion feedback.",
              traditionalAgency:
                "Subjective aesthetic decisions designed to win agency awards rather than drive qualified buyer action.",
            },
            {
              title: "Marketing and technology working as one",
              connectedApproach:
                "Ad campaigns, high-speed Next.js web experiences, and attribution telemetry are engineered within a single integrated codebase.",
              traditionalAgency:
                "Marketing campaigns pointing toward unoptimized legacy websites where tracking fails and conversions are lost.",
            },
            {
              title: "Practical automation that reduces repetitive work",
              connectedApproach:
                "Pragmatic CRM workflows, instant lead routing, and nurture sequences that ensure immediate response times without human lag.",
              traditionalAgency:
                "Manual spreadsheet exports, delayed lead follow-ups, and repetitive operational tasks that introduce pipeline friction.",
            },
            {
              title: "Focus on meaningful business outcomes",
              connectedApproach:
                "Transparent reporting centered on customer acquisition economics, pipeline health, and long-term brand equity.",
              traditionalAgency:
                "Superficial vanity metrics such as impression counts and unverified reach that do not correlate with business revenue.",
            },
          ],
        },
        {
          blockType: "callToAction",
          badgeText: "Client Intake // Open for Inquiries",
          heading: "LET'S BUILD what's next.",
          highlightedPhrase: "what's next",
          description:
            "Have a business to grow, a brand to build or an idea worth bringing to life? Let's talk.",
          buttonLabel: "Start a Conversation",
          buttonHref: "/contact",
          secondaryButtonLabel: "Explore Capabilities",
          secondaryButtonHref: "/services",
          showContactMeta: true,
        },
      ],
      seo: {
        seoTitle: "About Us — Talentwave Digital | Connected Growth Agency",
        metaDescription:
          "Talentwave Digital combines strategy, creativity, performance marketing, and modern engineering together to turn ambition into measurable digital advantage.",
        canonicalUrl: "https://talentwavedigital.com/about",
        ogTitle: "About Us — Talentwave Digital | Connected Growth Agency",
        ogDescription:
          "A digital marketing agency bringing strategy, creativity and technology together to help businesses build stronger brands, reach the right audiences and grow with purpose.",
        twitterTitle: "About Us — Talentwave Digital | Connected Growth Agency",
        twitterDescription:
          "A digital marketing agency bringing strategy, creativity and technology together to help businesses build stronger brands, reach the right audiences and grow with purpose.",
        robots: { noIndex: false, noFollow: false },
      },
    },
    {
      title: "Services",
      slug: "services",
      pageTemplate: "services-overview",
      summary:
        "Explore our 11 approved digital marketing and engineering practices spanning Growth & Performance, Creative & Engineering, and Automation & Lifecycle.",
      sections: [
        {
          blockType: "heroSection",
          eyebrow: "FULL CAPABILITY PORTFOLIO",
          heading: "Connected services built to grow brands.",
          highlightedWord: "grow brands",
          subheading:
            "We architect integrated growth solutions across strategy, high-craft creative, and autonomous systems. Explore our specialized service practices below.",
        },
        {
          blockType: "callToAction",
          heading: "Not sure which services you need?",
          description:
            "Tell us your current business objectives and bottlenecks. We will recommend the right combination of services.",
          buttonLabel: "Discuss Your Project",
          buttonHref: "/contact",
          showContactMeta: false,
        },
      ],
      seo: {
        seoTitle: "Integrated Marketing & Digital Services — Talentwave Digital",
        metaDescription:
          "Explore our 11 approved digital marketing and engineering practices spanning Growth & Performance, Creative & Engineering, and Automation & Lifecycle.",
        canonicalUrl: "https://talentwavedigital.com/services",
        ogTitle: "Integrated Marketing & Digital Services — Talentwave Digital",
        ogDescription:
          "Data-driven performance marketing, high-craft web engineering, and autonomous workflow systems engineered to grow ambitious businesses.",
        robots: { noIndex: false, noFollow: false },
      },
    },
    {
      title: "Blog & Perspectives",
      slug: "blog",
      pageTemplate: "blog-overview",
      summary:
        "Explore practical insights, strategies and perspectives on digital marketing, creative thinking, technology and business growth from Talentwave Digital.",
      sections: [
        {
          blockType: "heroSection",
          eyebrow: "INSIGHTS & JOURNAL // TALENTWAVE DIGITAL",
          heading: "IDEAS THAT MOVE brands FORWARD.",
          highlightedWord: "brands",
          subheading:
            "Explore practical insights, strategies and perspectives on digital marketing, creative thinking, technology and business growth.",
          sidePanel: {
            eyebrow: "Editorial Standards",
            items: [
              { title: "Substantive Technical Guides" },
              { title: "Bi-Weekly Practical Dispatches" },
              { title: "Zero Sponsored Content or Fluff" },
            ],
          },
        },
        {
          blockType: "newsletterSection",
          badgeText: "EDITORIAL DISPATCHES // BI-WEEKLY",
          heading: "GOOD IDEAS DESERVE YOUR inbox.",
          highlightedPhrase: "inbox",
          description:
            "Get useful perspectives on digital marketing, technology and creative growth.",
          emailPlaceholder: "Enter your work email",
          submitLabel: "Subscribe",
          privacyNote: "No spam, ever. Unsubscribe cleanly anytime.",
          isSubscriptionEnabled: false,
        },
      ],
      seo: {
        seoTitle:
          "Blog & Perspectives — Talentwave Digital | Digital Growth Insights",
        metaDescription:
          "Explore practical insights, strategies and perspectives on digital marketing, creative thinking, technology and business growth from Talentwave Digital.",
        canonicalUrl: "https://talentwavedigital.com/blog",
        ogTitle:
          "Blog & Perspectives — Talentwave Digital | Digital Growth Insights",
        ogDescription:
          "Explore practical insights, strategies and perspectives on digital marketing, creative thinking, technology and business growth from Talentwave Digital.",
        twitterTitle:
          "Blog & Perspectives — Talentwave Digital | Digital Growth Insights",
        twitterDescription:
          "Explore practical insights, strategies and perspectives on digital marketing, creative thinking, technology and business growth from Talentwave Digital.",
        robots: { noIndex: false, noFollow: false },
      },
    },
    {
      title: "Contact Us",
      slug: "contact",
      pageTemplate: "contact",
      summary:
        "Have a project in mind, a business challenge to solve or an idea you'd like to explore? Connect with Talentwave Digital today.",
      sections: [
        {
          blockType: "heroSection",
          eyebrow: "GET IN TOUCH // TALENTWAVE DIGITAL",
          heading: "LET'S MAKE SOMETHING meaningful HAPPEN.",
          highlightedWord: "meaningful",
          subheading:
            "Have a project in mind, a business challenge to solve or an idea you'd like to explore? Tell us what you're working on. We'd love to hear from you.",
          primaryCtaLabel: "Fill Inquiry Form",
          primaryCtaHref: "#inquiry-form",
          secondaryCtaLabel: "Email Us Directly",
          highlights: [
            { text: "Direct Senior Review" },
            { text: "Sub-24h Response SLA" },
            { text: "Mutual NDA Protection" },
          ],
          sidePanel: {
            eyebrow: "CLIENT INTAKE ARCHITECTURE",
            title: "Direct Agency Connect",
            items: [
              { title: "Structured Project Inquiry", tagline: "Form" },
              { title: "Direct Email Dispatch", tagline: "Copy" },
              { title: "1-on-1 Discovery Consultation", tagline: "Schedule" },
              { title: "Sub-24h Response Window", tagline: "Guaranteed" },
              { title: "Strict NDA & Privacy Protocol", tagline: "Protected" },
            ],
          },
        },
        {
          blockType: "contactFormSection",
          eyebrow: "PROJECT INQUIRY & STUDIO DETAILS",
          sectionTag: "DIRECT CONNECTION",
          heading: "Start a conversation with our team.",
          description:
            "Share your business goals, timeline, and service priorities. Every inquiry receives a direct senior review.",
          formTitle: "Project Inquiry Brief",
          formSubtitle:
            "Provide your contact details and project context below.",
          submitButtonLabel: "Submit Project Inquiry",
          successHeading: "Inquiry Received Successfully",
          successMessage:
            "Thank you for reaching out. Our senior team will review your project brief and respond within 24 business hours.",
          serviceOptions: [
            { label: "Performance Marketing" },
            { label: "Google Ads" },
            { label: "Meta Ads" },
            { label: "SEO & Search Growth" },
            { label: "Web Development" },
            { label: "Branding & Identity" },
            { label: "Content Marketing" },
            { label: "Video Marketing" },
            { label: "AI & Workflow Automation" },
            { label: "Email & WhatsApp Marketing" },
            { label: "Social Media Marketing" },
            { label: "Not Sure Yet" },
          ],
          budgetOptions: [
            { label: "Under ₹25,000" },
            { label: "₹25,000–₹50,000" },
            { label: "₹50,000–₹1,00,000" },
            { label: "₹1,00,000–₹3,00,000" },
            { label: "₹3,00,000+" },
            { label: "Prefer to discuss" },
          ],
          showStudioDetails: true,
        },
        {
          blockType: "processSteps",
          eyebrow: "PROCESS CLARITY // CLIENT ONBOARDING",
          sectionTag: "NEXT STEPS",
          layoutVariant: "cards-3",
          sectionTitle: "WHAT HAPPENS AFTER you reach out?",
          sectionDescription:
            "We respect your time. Here is our straightforward three-step onboarding process from your initial inquiry to project discovery.",
          steps: [
            {
              stepLabel: "01",
              title: "We Listen",
              description:
                "We review your inquiry and understand what you're looking to achieve.",
              iconKey: "headphones",
            },
            {
              stepLabel: "02",
              title: "We Connect",
              description:
                "We get in touch to discuss your goals, challenges and requirements.",
              iconKey: "message-circle",
            },
            {
              stepLabel: "03",
              title: "We Explore",
              description:
                "We identify how Talentwave Digital can help move your project forward.",
              iconKey: "compass",
            },
          ],
        },
        {
          blockType: "callToAction",
          badgeText: "COLLECTIVE MOMENTUM",
          heading: "YOUR NEXT CHAPTER STARTS WITH a conversation.",
          highlightedPhrase: "a conversation",
          description:
            "Let's bring the right people, ideas and technology together.",
          buttonLabel: "Fill Inquiry Form",
          buttonHref: "#inquiry-form",
          showContactMeta: false,
        },
      ],
      seo: {
        seoTitle: "Contact Us — Talentwave Digital | Start a Conversation",
        metaDescription:
          "Have a project in mind, a business challenge to solve or an idea you'd like to explore? Connect with Talentwave Digital today.",
        canonicalUrl: "https://talentwavedigital.com/contact",
        ogTitle: "Contact Us — Talentwave Digital | Start a Conversation",
        ogDescription:
          "Have a project in mind, a business challenge to solve or an idea you'd like to explore? Connect with Talentwave Digital today.",
        twitterTitle: "Contact Us — Talentwave Digital | Start a Conversation",
        twitterDescription:
          "Have a project in mind, a business challenge to solve or an idea you'd like to explore? Connect with Talentwave Digital today.",
        robots: { noIndex: false, noFollow: false },
      },
    },
    {
      title: "Privacy Policy",
      slug: "privacy-policy",
      pageTemplate: "legal",
      summary:
        "Privacy Policy for Talentwave Digital. Learn how we handle project inquiries, protect client confidentiality, and safeguard your data.",
      legalMeta: {
        badgeLabel: "LEGAL ARCHITECTURE",
        lastUpdatedLabel: "November 21, 2026",
        effectiveDateLabel: "November 2026",
        showContactCard: true,
      },
      content: makeLexicalRoot([
        makeHeading("1. Overview & Commitment"),
        makeParagraph([
          {
            text: 'Talentwave Digital ("we", "us", or "our") is committed to protecting the privacy and confidentiality of our clients, prospective partners, and website visitors. This Privacy Policy details how we collect, process, and safeguard information collected through our website (talentwavedigital.com).',
          },
        ]),
        makeHeading("2. Information We Collect"),
        makeParagraph([
          {
            text: "We collect information exclusively when you voluntarily provide it through our project inquiry forms, direct email communications, or phone consultations:",
          },
        ]),
        makeBulletList([
          [
            { text: "Direct Contact Information: ", bold: true },
            { text: "Full name, phone number, and work email address." },
          ],
          [
            { text: "Project Specifications: ", bold: true },
            {
              text: "Brand or company name, desired service category, approximate budget tier, and project requirements.",
            },
          ],
          [
            { text: "Technical Data: ", bold: true },
            {
              text: "Standard server access logs, browser headers, and anonymized performance telemetry. We do not use intrusive third-party spyware or sell user browsing data.",
            },
          ],
        ]),
        makeHeading("3. Purpose of Processing"),
        makeParagraph([
          {
            text: "We process your data strictly for legitimate business operations:",
          },
        ]),
        makeBulletList([
          [
            {
              text: "Reviewing project requirements and delivering tailored strategic proposals.",
            },
          ],
          [
            {
              text: "Scheduling direct discovery consultations with senior agency partners.",
            },
          ],
          [
            {
              text: "Executing mutual Non-Disclosure Agreements (NDAs) and client service contracts.",
            },
          ],
          [
            {
              text: "Maintaining operational communication during active marketing and engineering engagements.",
            },
          ],
        ]),
        makeHeading("4. Client Confidentiality & Non-Disclosure"),
        makeParagraph([
          {
            text: "We treat all client business models, commercial figures, marketing data, and technical architectures as strictly confidential. We never monetize, rent, or distribute client contact details to third-party data brokers or marketing lists.",
          },
        ]),
        makeHeading("5. Contact & Data Access Inquiries"),
        makeParagraph([
          {
            text: "If you have any questions regarding your data, or wish to request modification or deletion of submitted inquiry information, please contact our official privacy point of contact:",
          },
        ]),
      ]),
      sections: [],
      seo: {
        seoTitle: "Privacy Policy — Talentwave Digital",
        metaDescription:
          "Privacy Policy for Talentwave Digital. Learn how we handle project inquiries, protect client confidentiality, and safeguard your data.",
        canonicalUrl: "https://talentwavedigital.com/privacy-policy",
        ogTitle: "Privacy Policy — Talentwave Digital",
        ogDescription:
          "Privacy Policy for Talentwave Digital. Learn how we handle project inquiries, protect client confidentiality, and safeguard your data.",
        robots: { noIndex: false, noFollow: false },
      },
    },
    {
      title: "Terms of Service",
      slug: "terms",
      pageTemplate: "legal",
      summary:
        "Terms of Service for Talentwave Digital. Guidelines, intellectual property rights, and terms governing client agency engagements.",
      legalMeta: {
        badgeLabel: "TERMS ARCHITECTURE",
        lastUpdatedLabel: "November 21, 2026",
        effectiveDateLabel: "November 2026",
        showContactCard: true,
      },
      content: makeLexicalRoot([
        makeHeading("1. Acceptance of Terms"),
        makeParagraph([
          {
            text: 'By accessing or using the website of Talentwave Digital ("Talentwave", "we", "us"), you acknowledge that you have read, understood, and agree to be bound by these Terms of Service. If you do not agree to these terms, please refrain from using our digital properties.',
          },
        ]),
        makeHeading("2. Agency Services & Engagements"),
        makeParagraph([
          {
            text: "Talentwave Digital provides professional digital marketing, creative engineering, performance advertising, SEO, and brand growth services. The specific scope, deliverables, payment terms, and timelines for each engagement are governed by executed Statement of Work (SOW) agreements between Talentwave Digital and the client.",
          },
        ]),
        makeHeading("3. Intellectual Property Rights"),
        makeParagraph([
          {
            text: "All original code, 3D assets, animations, design system tokens, typography treatments, and editorial content published on this website are the proprietary intellectual property of Talentwave Digital, protected under international copyright and trademark laws. Unsanctioned scraping, reproduction, or duplication is prohibited.",
          },
        ]),
        makeParagraph([
          {
            text: "For client projects: Upon full settlement of contractual invoices, all bespoke creative deliverables, campaign assets, and custom codebases are transferred to the client as stipulated in the formal engagement agreement.",
          },
        ]),
        makeHeading("4. Warranties & Disclaimers"),
        makeParagraph([
          {
            text: "While we engineer high-performance marketing and technical solutions using industry-leading methodologies, advertising performance and algorithmic organic search results are inherently influenced by third-party platform conditions (e.g., Google, Meta, algorithm changes, competitive auctions). We do not provide fraudulent or fictitious guarantees.",
          },
        ]),
        makeHeading("5. Governing Law & Contact"),
        makeParagraph([
          {
            text: "These Terms shall be governed by and construed in accordance with the laws of India. Any legal proceedings arising out of these terms shall be subject to the exclusive jurisdiction of the competent courts in Surat, Gujarat.",
          },
        ]),
      ]),
      sections: [],
      seo: {
        seoTitle: "Terms of Service — Talentwave Digital",
        metaDescription:
          "Terms of Service for Talentwave Digital. Guidelines, intellectual property rights, and terms governing client agency engagements.",
        canonicalUrl: "https://talentwavedigital.com/terms",
        ogTitle: "Terms of Service — Talentwave Digital",
        ogDescription:
          "Terms of Service for Talentwave Digital. Guidelines, intellectual property rights, and terms governing client agency engagements.",
        robots: { noIndex: false, noFollow: false },
      },
    },
  ];
}

function toSnapshot(doc: Record<string, unknown>): CorePageDiffSnapshot {
  const sections = Array.isArray(doc.sections)
    ? (doc.sections as Array<Record<string, unknown>>)
    : [];
  const seo =
    doc.seo && typeof doc.seo === "object"
      ? (doc.seo as Record<string, unknown>)
      : undefined;

  return {
    ...(typeof doc.id === "string" ? { id: doc.id } : {}),
    title: typeof doc.title === "string" ? doc.title : "",
    slug: typeof doc.slug === "string" ? doc.slug : "",
    pageTemplate:
      typeof doc.pageTemplate === "string" ? doc.pageTemplate : "standard",
    editorialStatus:
      typeof doc.editorialStatus === "string" ? doc.editorialStatus : "draft",
    sectionsCount: sections.length,
    sectionTypes: sections
      .map((s) => (typeof s.blockType === "string" ? s.blockType : "unknown"))
      .filter(Boolean),
    hasContent: Boolean(doc.content),
    ...(typeof seo?.seoTitle === "string" ? { seoTitle: seo.seoTitle } : {}),
  };
}

/**
 * Safely upserts the 7 core Website Pages records matched by `slug`.
 * Defaults strictly to read-only dry-run unless `execute` and `confirmExecute` are both true.
 */
export async function runCorePagesMigration(
  payload: Payload,
  options?: {
    execute?: boolean;
    confirmExecute?: boolean;
    overwriteExisting?: boolean;
    seeds?: CorePageSeed[];
  }
): Promise<CorePagesMigrationReport> {
  const execute = options?.execute === true;
  const confirmExecute = options?.confirmExecute === true;
  if (execute && !confirmExecute) {
    throw new Error(
      "Execution requires both execute=true and confirmExecute=true."
    );
  }

  const overwriteExisting = options?.overwriteExisting === true;
  const seeds = options?.seeds ?? buildCorePagesSeedData();

  let sourceDatabase = "unknown";
  try {
    const dbRes = await payload.db.pool.query<{ db: string }>(
      "SELECT current_database() AS db"
    );
    sourceDatabase = dbRes.rows[0]?.db ?? "unknown";
  } catch {
    // Ignore if pool unavailable in mocked tests
  }

  const owners = await payload.find({
    collection: "users",
    where: {
      and: [{ role: { equals: "OWNER" } }, { isActive: { equals: true } }],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const ownerId = owners.docs[0]?.id ? String(owners.docs[0].id) : null;

  if (execute && !ownerId) {
    throw new Error(
      "No active OWNER account exists to assign publishedBy on core pages."
    );
  }

  const entries: CorePageMigrationEntry[] = [];
  let createdCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;

  for (const seed of seeds) {
    const existingRes = await payload.find({
      collection: "pages",
      where: { slug: { equals: seed.slug } },
      limit: 1,
      depth: 0,
      draft: true,
      overrideAccess: true,
    });
    const existingDoc = existingRes.docs[0] as unknown as
      | (Record<string, unknown> & { id: string })
      | undefined;

    const afterPreview = toSnapshot({
      ...seed,
      id: existingDoc?.id,
      editorialStatus:
        existingDoc && typeof existingDoc.editorialStatus === "string"
          ? existingDoc.editorialStatus
          : "published",
    });

    if (!existingDoc) {
      if (execute && confirmExecute) {
        const created = await payload.create({
          collection: "pages",
          data: {
            ...seed,
            editorialStatus: "published",
            _status: "published",
            publishedAt: new Date().toISOString(),
            ...(ownerId ? { publishedBy: ownerId } : {}),
          } as never,
          overrideAccess: true,
          context: { skipWorkflowCheck: true, skipAudit: true },
        });
        entries.push({
          slug: seed.slug,
          action: "create",
          reason: "Created missing published Website Page record.",
          before: null,
          after: toSnapshot(created as unknown as Record<string, unknown>),
        });
      } else {
        entries.push({
          slug: seed.slug,
          action: "create",
          reason: "Dry-run: missing Website Page record would be created.",
          before: null,
          after: afterPreview,
        });
      }
      createdCount += 1;
      continue;
    }

    const beforeSnapshot = toSnapshot(existingDoc);
    if (!overwriteExisting) {
      entries.push({
        slug: seed.slug,
        action: "skip",
        reason:
          "Existing Website Page preserved (pass --overwrite-existing to replace fields).",
        before: beforeSnapshot,
        after: beforeSnapshot,
      });
      skippedCount += 1;
      continue;
    }

    if (execute && confirmExecute) {
      const updated = await payload.update({
        collection: "pages",
        id: existingDoc.id,
        data: {
          ...seed,
          editorialStatus:
            (existingDoc.editorialStatus as string | undefined) || "published",
          _status: (existingDoc._status as string | undefined) || "published",
          ...(existingDoc.publishedAt
            ? { publishedAt: existingDoc.publishedAt }
            : {}),
          ...(existingDoc.publishedBy
            ? { publishedBy: existingDoc.publishedBy }
            : ownerId
              ? { publishedBy: ownerId }
              : {}),
        } as never,
        overrideAccess: true,
        context: { skipWorkflowCheck: true, skipAudit: true },
      });
      entries.push({
        slug: seed.slug,
        action: "update",
        reason: "Updated existing Website Page while preserving ID & history.",
        before: beforeSnapshot,
        after: toSnapshot(updated as unknown as Record<string, unknown>),
      });
    } else {
      entries.push({
        slug: seed.slug,
        action: "update",
        reason:
          "Dry-run: existing Website Page would be updated (ID & editorial history preserved).",
        before: beforeSnapshot,
        after: afterPreview,
      });
    }
    updatedCount += 1;
  }

  return {
    mode: execute && confirmExecute ? "execute" : "dry-run",
    executedWrites: execute && confirmExecute,
    overwriteExisting,
    sourceDatabase,
    ownerId,
    summary: {
      totalTargetPages: seeds.length,
      createdCount,
      updatedCount,
      skippedCount,
    },
    pages: entries,
  };
}