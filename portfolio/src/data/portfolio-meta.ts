import type { PortfolioGrowthTrack, PortfolioProjectItem, PortfolioServiceName } from "@/lib/cms/types";

export interface CoreServiceMeta {
  name: PortfolioServiceName;
  icon:
    | "search"
    | "code-2"
    | "share-2"
    | "target"
    | "sparkles"
    | "clapperboard"
    | "megaphone"
    | "shopping-bag"
    | "users";
  description: string;
  isAiCreative?: boolean;
}

export interface GrowthTrackMeta {
  id: PortfolioGrowthTrack;
  badge: string;
  title: string;
  shortTitle: string;
  description: string;
  isGold?: boolean;
  filterButtonLabel: string;
}

export const CORE_SERVICES_META: CoreServiceMeta[] = [
  {
    name: "SEO",
    icon: "search",
    description:
      "Local and organic search optimization engineered to capture high-intent regional customers.",
  },
  {
    name: "Web Development",
    icon: "code-2",
    description:
      "Fast, responsive, conversion-ready websites built for clarity, credibility, and growth.",
  },
  {
    name: "Social Media",
    icon: "share-2",
    description:
      "Consistent brand storytelling and social channel management tailored to local audiences.",
  },
  {
    name: "Google Ads",
    icon: "target",
    description:
      "Targeted paid search campaigns structured to drive qualified leads to high-value service pages.",
  },
  {
    name: "Meta Ads",
    icon: "megaphone",
    description:
      "Targeted Facebook and Instagram advertising campaigns structured to reach commercial audiences.",
  },
  {
    name: "Social Media Management",
    icon: "users",
    description:
      "Structured content planning and ongoing social media account management for active brand channels.",
  },
  {
    name: "Shopify Development",
    icon: "shopping-bag",
    description:
      "Custom Shopify storefront setup and e-commerce development tailored for online retail brands.",
  },
  {
    name: "AI Jewellery Shoot",
    icon: "sparkles",
    description:
      "Editorial-grade AI product photography crafted for modern jewellery collections and catalogs.",
    isAiCreative: true,
  },
  {
    name: "AI Reels",
    icon: "clapperboard",
    description:
      "Short-form AI promotional reels built to maximize reach and engagement across social feeds.",
    isAiCreative: true,
  },
];

export const GROWTH_TRACKS_META: GrowthTrackMeta[] = [
  {
    id: "india",
    badge: "TRACK 01 · INDIA",
    title: "Local SEO & Social Presence",
    shortTitle: "India · Local Growth",
    description:
      "Built for regional hospitality and mobility businesses in Surat aiming to dominate local search queries and stay visible on social channels.",
    filterButtonLabel: "Filter India Brands",
  },
  {
    id: "australia",
    badge: "TRACK 02 · AUSTRALIA",
    title: "Full-Stack Digital Growth",
    shortTitle: "Australia · Full-Stack",
    description:
      "Unified Web Development, SEO, Social Media, and Google Ads under one agency roof for competitive Australian service providers.",
    filterButtonLabel: "Filter Australia Brands",
  },
  {
    id: "jewellery",
    badge: "TRACK 03 · AI CREATIVE",
    title: "AI Jewellery Shoots & Reels",
    shortTitle: "AI Jewellery Creative",
    description:
      "Next-generation AI editorial jewellery photography and high-engagement short-form AI Reels crafted for modern jewellery houses.",
    isGold: true,
    filterButtonLabel: "Filter Jewellery Brands",
  },
];

export const PORTFOLIO_CONTACT = {
  mainWebsiteUrl: "https://talentwavedigital.com",
  mainWebsiteDisplay: "talentwavedigital.com",
  portfolioUrl: "https://work.talentwavedigital.com",
  email: "talentwaveagencyltd@gmail.com",
  phoneDisplay: "+91 90997 20922",
  phoneLink: "tel:+919099720922",
  whatsappNumber: "919099720922",
  whatsappDisplay: "+91-9099720922",
  address: "112 - Bhagwatinagar Society, Nr. Terapanth Bhavan, Udhna, Surat",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=112%20Bhagwatinagar%20Society%2C%20Nr.%20Terapanth%20Bhavan%2C%20Udhna%2C%20Surat",
} as const;

export const PORTFOLIO_SOCIAL_LINKS = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/talentwave_digital?gwpx=bXQyODZkZHE4NG0x",
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/share/1GAtoUV5bS/?mibextid=wwXIfr",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/talentwave-digital/",
  },
] as const;

/**
 * Offline fallback dataset used ONLY when CMS_INTEGRATION_ENABLED=false or CMS_ALLOW_STATIC_FALLBACK=true
 * (e.g. `npm run build:fallback` offline CI smoke builds). Production builds always fetch from Payload CMS.
 */
export const FALLBACK_PORTFOLIO_PROJECTS: PortfolioProjectItem[] = [
  {
    id: "fallback-mrp-shop",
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
    detailedParagraphs: [
      "Digital advertising, social media management and website development.",
    ],
    ctaLabel: null,
    ctaUrl: null,
    projectLogo: null,
    featuredImage: null,
    galleryImages: [],
    featured: true,
    displayOrder: -4,
    publishedAt: null,
  },
  {
    id: "fallback-ganga-fashions",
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
    detailedParagraphs: ["Search engine optimization."],
    ctaLabel: null,
    ctaUrl: null,
    projectLogo: null,
    featuredImage: null,
    galleryImages: [],
    featured: true,
    displayOrder: -3,
    publishedAt: null,
  },
  {
    id: "fallback-atv-bike-india",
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
    detailedParagraphs: ["Search engine optimization."],
    ctaLabel: null,
    ctaUrl: null,
    projectLogo: null,
    featuredImage: null,
    galleryImages: [],
    featured: true,
    displayOrder: -2,
    publishedAt: null,
  },
  {
    id: "fallback-norbu-ai",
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
    detailedParagraphs: ["Digital advertising and social media management."],
    ctaLabel: null,
    ctaUrl: null,
    projectLogo: null,
    featuredImage: null,
    galleryImages: [],
    featured: true,
    displayOrder: -1,
    publishedAt: null,
  },
  {
    id: "fallback-craftkriti",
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
    detailedParagraphs: ["Shopify store development."],
    ctaLabel: null,
    ctaUrl: null,
    projectLogo: null,
    featuredImage: null,
    galleryImages: [],
    featured: true,
    displayOrder: 0,
    publishedAt: null,
  },
  {
    id: "fallback-hotel-vd-rooms",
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
    detailedParagraphs: [
      "Dedicated Search Engine Optimization engagement focused on capturing high-intent local hospitality searches for Hotel VD Rooms.",
    ],
    ctaLabel: null,
    ctaUrl: null,
    projectLogo: {
      url: "/assets/clients/hotel-vd-rooms.jpg",
      alt: "Hotel VD Rooms logo",
      width: 520,
      height: 320,
    },
    featuredImage: null,
    galleryImages: [],
    featured: true,
    displayOrder: 1,
    publishedAt: null,
  },
  {
    id: "fallback-krishna-taxi-surat",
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
    detailedParagraphs: [
      "Combined local SEO and Social Media management built to strengthen search visibility and regional rider engagement in Surat.",
    ],
    ctaLabel: null,
    ctaUrl: null,
    projectLogo: {
      url: "/assets/clients/krishna-taxi-surat.jpg",
      alt: "Krishna Taxi Surat logo",
      width: 520,
      height: 320,
    },
    featuredImage: null,
    galleryImages: [],
    featured: true,
    displayOrder: 2,
    publishedAt: null,
  },
  {
    id: "fallback-it-cures",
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
    detailedParagraphs: [
      "Complete full-stack digital partnership spanning Web Development, SEO, Social Media, and Google Ads for IT support and managed tech services.",
    ],
    ctaLabel: null,
    ctaUrl: null,
    projectLogo: {
      url: "/assets/clients/it-cures.jpg",
      alt: "IT Cures logo",
      width: 520,
      height: 320,
    },
    featuredImage: null,
    galleryImages: [],
    featured: true,
    displayOrder: 3,
    publishedAt: null,
  },
  {
    id: "fallback-ultimate-builds",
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
    detailedParagraphs: [
      "End-to-end Web Development, SEO, Social Media, and Google Ads growth stack tailored for building and pest inspection services.",
    ],
    ctaLabel: null,
    ctaUrl: null,
    projectLogo: {
      url: "/assets/clients/ultimate-builds.jpg",
      alt: "Ultimate Builds logo",
      width: 520,
      height: 320,
    },
    featuredImage: null,
    galleryImages: [],
    featured: true,
    displayOrder: 4,
    publishedAt: null,
  },
  {
    id: "fallback-allied-collision",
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
    detailedParagraphs: [
      "Full-stack digital transformation across Web Development, SEO, Social Media, and Google Ads for automotive collision repair specialists.",
    ],
    ctaLabel: null,
    ctaUrl: null,
    projectLogo: {
      url: "/assets/clients/allied-collision.jpg",
      alt: "Allied Collision logo",
      width: 520,
      height: 320,
    },
    featuredImage: null,
    galleryImages: [],
    featured: true,
    displayOrder: 5,
    publishedAt: null,
  },
  {
    id: "fallback-thrive-care",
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
    detailedParagraphs: [
      "Integrated Web Development, SEO, Social Media, and Google Ads management supporting Thrive Care Support Services across Australia.",
    ],
    ctaLabel: null,
    ctaUrl: null,
    projectLogo: {
      url: "/assets/clients/thrive-care.jpg",
      alt: "Thrive Care logo",
      width: 520,
      height: 320,
    },
    featuredImage: null,
    galleryImages: [],
    featured: true,
    displayOrder: 6,
    publishedAt: null,
  },
  {
    id: "fallback-shri-jewels",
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
    detailedParagraphs: [
      "Editorial AI Jewellery Shoot photography and short-form AI Reels crafted to elevate gold and diamond collections online.",
    ],
    ctaLabel: null,
    ctaUrl: null,
    projectLogo: {
      url: "/assets/clients/shri-jewels.jpg",
      alt: "Shri Jewels logo",
      width: 520,
      height: 320,
    },
    featuredImage: null,
    galleryImages: [],
    featured: true,
    displayOrder: 7,
    publishedAt: null,
  },
  {
    id: "fallback-irin",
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
    detailedParagraphs: [
      "High-aesthetic AI Jewellery Shoot visuals and AI Reels tailored to Irin’s soft-luxury everyday jewellery identity.",
    ],
    ctaLabel: null,
    ctaUrl: null,
    projectLogo: {
      url: "/assets/clients/irin.jpg",
      alt: "Irin logo",
      width: 520,
      height: 320,
    },
    featuredImage: null,
    galleryImages: [],
    featured: true,
    displayOrder: 8,
    publishedAt: null,
  },
  {
    id: "fallback-shree-balaji-jewellers",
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
    detailedParagraphs: [
      "Custom AI Jewellery Shoot campaigns and promotional AI Reels designed to showcase fine jewellery collections across digital channels.",
    ],
    ctaLabel: null,
    ctaUrl: null,
    projectLogo: {
      url: "/assets/clients/shree-balaji-jewellers.jpg",
      alt: "Shree Balaji Jewellers logo",
      width: 520,
      height: 320,
    },
    featuredImage: null,
    galleryImages: [],
    featured: true,
    displayOrder: 9,
    publishedAt: null,
  },
  {
    id: "fallback-nena-jewels",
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
    detailedParagraphs: [
      "Modern AI Jewellery Shoot production and short-form AI Reels built for sleek digital catalog presentation and social discovery.",
    ],
    ctaLabel: null,
    ctaUrl: null,
    projectLogo: {
      url: "/assets/clients/nena-jewels.jpg",
      alt: "Nena Jewels logo",
      width: 520,
      height: 320,
    },
    featuredImage: null,
    galleryImages: [],
    featured: true,
    displayOrder: 10,
    publishedAt: null,
  },
  {
    id: "fallback-the-vault-jeweler",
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
    detailedParagraphs: [
      "Studio-quality AI Jewellery Shoot assets and dynamic AI Reels crafted to spotlight signature pieces for The Vault Jeweler.",
    ],
    ctaLabel: null,
    ctaUrl: null,
    projectLogo: {
      url: "/assets/clients/the-vault-jeweler.jpg",
      alt: "The Vault Jeweler logo",
      width: 520,
      height: 320,
    },
    featuredImage: null,
    galleryImages: [],
    featured: true,
    displayOrder: 11,
    publishedAt: null,
  },
];
