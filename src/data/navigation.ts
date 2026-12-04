/**
 * Talentwave Digital — Navigation Data Model
 * Exactly aligned with SITEMAP_AND_CONTENT.md.
 * No invented services or unauthorized routes.
 */

export const PORTFOLIO_SITE_URL = "https://work.talentwavedigital.com";

export interface NavItem {
  label: string;
  href: string;
  hasMegaMenu?: boolean;
  external?: boolean;
}

export interface ServiceItem {
  title: string;
  href: string;
  description: string;
  badge?: string;
}

export interface ServiceCategory {
  category: string;
  items: ServiceItem[];
}

export const MAIN_NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services", hasMegaMenu: true },
  { label: "Work", href: PORTFOLIO_SITE_URL, external: true },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    category: "Growth & Performance",
    items: [
      {
        title: "Performance Marketing",
        href: "/services/performance-marketing",
        description: "Data-driven multi-channel acquisition and scalable revenue growth.",
      },
      {
        title: "Google Ads",
        href: "/services/google-ads",
        description: "High-intent search, shopping, and performance max campaigns.",
      },
      {
        title: "Meta Ads",
        href: "/services/meta-ads",
        description: "Creative-led conversion campaigns across Instagram and Facebook.",
      },
      {
        title: "SEO & Search Growth",
        href: "/services/seo-search-growth",
        description: "Technical architecture, authority development, and organic dominance.",
      },
    ],
  },
  {
    category: "Creative & Engineering",
    items: [
      {
        title: "Web Development",
        href: "/services/web-development",
        description: "Next.js web applications, creative technology, and interactive 3D.",
        badge: "Core",
      },
      {
        title: "Branding & Identity",
        href: "/services/branding-identity",
        description: "Distinctive positioning, visual identity, and design systems.",
      },
      {
        title: "Content Marketing",
        href: "/services/content-marketing",
        description: "Strategic editorial narrative and organic demand generation.",
      },
      {
        title: "Video Marketing",
        href: "/services/video-marketing",
        description: "Cinematic commercial video production and brand motion graphics.",
      },
    ],
  },
  {
    category: "Automation & Lifecycle",
    items: [
      {
        title: "AI & Workflow Automation",
        href: "/services/ai-workflow-automation",
        description: "Autonomous agent workflows, CRM pipelines, and intelligence tools.",
        badge: "New",
      },
      {
        title: "Email & WhatsApp Marketing",
        href: "/services/email-whatsapp-marketing",
        description: "Automated retention sequences and direct conversational channels.",
      },
      {
        title: "Social Media Marketing",
        href: "/services/social-media-marketing",
        description: "Audience growth, community building, and distribution strategy.",
      },
    ],
  },
];

export const FOOTER_NAVIGATION = {
  company: [
    { label: "Home", href: "/" },
    { label: "Work", href: PORTFOLIO_SITE_URL, external: true },
    { label: "About Us", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Blog", href: "/blog" },
    { label: "Contact Us", href: "/contact" },
  ],
  services: SERVICE_CATEGORIES.flatMap((c) => c.items),
};

