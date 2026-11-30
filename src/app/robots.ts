import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/hero-concepts/"],
    },
    sitemap: "https://talentwavedigital.com/sitemap.xml",
  };
}

