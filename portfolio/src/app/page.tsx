import { getPortfolioCatalogFromSource } from "@/lib/cms/client";
import { PortfolioShowcase } from "@/components/portfolio-showcase";

export default async function PortfolioHomePage() {
  const catalog = await getPortfolioCatalogFromSource();

  return <PortfolioShowcase catalog={catalog} />;
}
