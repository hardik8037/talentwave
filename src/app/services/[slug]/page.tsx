import * as React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getCmsConfig,
  getServiceBySlugFromSource,
  getServicesCatalogFromSource,
  getSiteConfigFromSource,
} from "@/lib/cms";
import { buildServicePageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbJsonLd,
  buildFaqPageJsonLd,
  buildServiceJsonLd,
  buildWebPageJsonLd,
} from "@/lib/seo/jsonld";
import { ServiceHero } from "@/components/services/service-hero";
import { ServiceChallenges } from "@/components/services/service-challenges";
import { ServiceSolution } from "@/components/services/service-solution";
import { ServiceDeliverables } from "@/components/services/service-deliverables";
import { ServiceProcess } from "@/components/services/service-process";
import { ServiceWhy } from "@/components/services/service-why";
import { ServiceFaq } from "@/components/services/service-faq";
import { RelatedServices } from "@/components/services/related-services";
import { ServiceCta } from "@/components/services/service-cta";

interface ServicePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const { slugs } = await getServicesCatalogFromSource();
  return slugs.map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const [service, { config: siteConfig }] = await Promise.all([
    getServiceBySlugFromSource(slug),
    getSiteConfigFromSource(),
  ]);

  if (!service) {
    return {
      title: `Service Not Found — ${siteConfig.name}`,
      robots: { index: false, follow: false },
    };
  }

  return buildServicePageMetadata(
    service,
    siteConfig,
    getCmsConfig().cmsOrigin
  );
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params;
  const [service, { config: siteConfig }] = await Promise.all([
    getServiceBySlugFromSource(slug),
    getSiteConfigFromSource(),
  ]);

  if (!service) {
    notFound();
  }

  const serviceJsonLd = buildServiceJsonLd(service, siteConfig);
  const serviceWebPageJsonLd = buildWebPageJsonLd({
    pathname: `/services/${service.slug}`,
    canonicalOverride: service.cmsSeo?.canonicalUrl,
    name: service.cmsSeo?.seoTitle || `${service.title} — ${siteConfig.name}`,
    description:
      service.cmsSeo?.metaDescription ||
      service.heroSupportingCopy ||
      service.positioningStatement,
    datePublished: service.publishedAt,
    dateModified: service.updatedAt,
    hasBreadcrumb: true,
    mainEntity: {
      "@id": String(serviceJsonLd["@id"]),
    },
  });
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(
    [
      { name: "Home", path: "/" },
      { name: "Services", path: "/services" },
      { name: service.title, path: `/services/${service.slug}` },
    ],
    `/services/${service.slug}`
  );
  const faqPageJsonLd = buildFaqPageJsonLd(service.faqs?.items);

  return (
    <main className="relative min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white">
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceWebPageJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      {breadcrumbJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(breadcrumbJsonLd),
          }}
        />
      )}
      {faqPageJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqPageJsonLd),
          }}
        />
      )}

      {/* SECTION 01 — SERVICE HERO */}
      <ServiceHero service={service} />

      {/* SECTION 02 — THE BUSINESS CHALLENGE */}
      <ServiceChallenges service={service} />

      {/* SECTION 03 — OUR SOLUTION */}
      <ServiceSolution service={service} />

      {/* SECTION 04 — WHAT WE DELIVER */}
      <ServiceDeliverables service={service} />

      {/* SECTION 05 — OUR APPROACH */}
      <ServiceProcess service={service} />

      {/* SECTION 06 — WHY TALENTWAVE */}
      <ServiceWhy service={service} />

      {/* SECTION 07 — FAQ */}
      <ServiceFaq service={service} />

      {/* SECTION 08 — RELATED CONNECTED SERVICES */}
      <RelatedServices service={service} />

      {/* SECTION 09 — PROJECT ENQUIRY CTA */}
      <ServiceCta serviceTitle={service.title} site={siteConfig} />
    </main>
  );
}
