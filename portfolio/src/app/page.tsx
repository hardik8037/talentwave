import { getPortfolioCatalogFromSource } from "@/lib/cms/client";
import { buildPortfolioGraphJsonLd } from "@/lib/seo/jsonld";
import { PortfolioShowcase } from "@/components/portfolio-showcase";

export default async function PortfolioHomePage() {
  const catalog = await getPortfolioCatalogFromSource();
  const graphJsonLd = buildPortfolioGraphJsonLd(catalog);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(graphJsonLd) }}
      />
      <PortfolioShowcase catalog={catalog} />
    </>
  );
}
