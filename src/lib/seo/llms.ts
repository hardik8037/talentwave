import {
  getBlogCatalogFromSource,
  getPagesCatalogFromSource,
  getServicesCatalogFromSource,
  getSiteConfigFromSource,
  isPublishableDynamicCmsPage,
} from "@/lib/cms";
import { CANONICAL_SITE_ORIGIN } from "@/lib/seo/jsonld";

export async function buildLlmsTxtContent(): Promise<string> {
  const [{ config: site }, servicesCatalog, blogCatalog, pagesCatalog] =
    await Promise.all([
      getSiteConfigFromSource(),
      getServicesCatalogFromSource(),
      getBlogCatalogFromSource(),
      getPagesCatalogFromSource(),
    ]);

  const indexableServices = servicesCatalog.services.filter(
    (svc) => svc.cmsSeo?.robots?.noIndex !== true
  );
  const indexableArticles = blogCatalog.articles.filter(
    (article) => article.isPublished && article.seoMeta?.robots?.noIndex !== true
  );
  const dynamicPages = pagesCatalog.pages.filter(
    (page) =>
      isPublishableDynamicCmsPage(page) &&
      page.seoMeta?.robots?.noIndex !== true
  );

  const lines: string[] = [
    `# ${site.name}`,
    "",
    `> ${site.llmsSummary || site.description}`,
    "",
    `- Canonical Website: ${CANONICAL_SITE_ORIGIN}`,
    `- Portfolio Showcase: https://work.talentwavedigital.com`,
    `- Headquarters: ${site.studio.city || "Surat, Gujarat, India"} (${site.studio.address})`,
    `- Markets Served: India, Australia, and international remote partnerships`,
    `- Email: ${site.contact.email}`,
    `- Phone: ${site.contact.phoneDisplay}`,
    "",
    "## Core Website Pages",
    `- Home: ${CANONICAL_SITE_ORIGIN}/`,
    `- Services Overview: ${CANONICAL_SITE_ORIGIN}/services`,
    `- About Us: ${CANONICAL_SITE_ORIGIN}/about`,
    `- Blog & Perspectives: ${CANONICAL_SITE_ORIGIN}/blog`,
    `- Contact: ${CANONICAL_SITE_ORIGIN}/contact`,
    `- Client Portfolio: https://work.talentwavedigital.com`,
    "",
    "## Published Services",
    ...indexableServices.map(
      (svc) =>
        `- [${svc.title}](${CANONICAL_SITE_ORIGIN}/services/${svc.slug}): ${svc.positioningStatement}`
    ),
  ];

  if (dynamicPages.length > 0) {
    lines.push("", "## Additional Published Pages");
    for (const page of dynamicPages) {
      const desc = page.summary ? `: ${page.summary}` : "";
      lines.push(`- [${page.title}](${CANONICAL_SITE_ORIGIN}/${page.slug})${desc}`);
    }
  }

  if (indexableArticles.length > 0) {
    lines.push("", "## Published Perspectives & Articles");
    for (const article of indexableArticles) {
      lines.push(
        `- [${article.title}](${CANONICAL_SITE_ORIGIN}/blog/${article.slug}): ${article.excerpt}`
      );
    }
  }

  lines.push("");
  return lines.join("\n");
}
