import * as React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ALL_SERVICE_SLUGS,
  getServiceBySlug,
} from "@/data/services";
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
  return ALL_SERVICE_SLUGS.map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);

  if (!service) {
    return {
      title: "Service Not Found — Talentwave Digital",
    };
  }

  const pageUrl = `https://talentwavedigital.com/services/${slug}`;

  return {
    title: `${service.title} — Talentwave Digital`,
    description: service.heroSupportingCopy,
    keywords: service.seo.keywords,
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title: `${service.title} — Talentwave Digital`,
      description: service.heroSupportingCopy,
      url: pageUrl,
      siteName: "Talentwave Digital",
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${service.title} — Talentwave Digital`,
      description: service.heroSupportingCopy,
    },
  };
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  // Structured Data (JSON-LD) for SEO
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.heroSupportingCopy,
    provider: {
      "@type": "Organization",
      name: "Talentwave Digital",
      url: "https://talentwavedigital.com",
    },
    serviceType: service.category,
    areaServed: "Worldwide",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `${service.title} Capabilities`,
      itemListElement: service.heroCapabilities.map((cap, idx) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: cap,
        },
        position: idx + 1,
      })),
    },
  };

  return (
    <main className="relative min-h-screen bg-[#08090B] text-primary-text selection:bg-[#0CC0FD]/30 selection:text-white">
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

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
      <ServiceCta serviceTitle={service.title} />
    </main>
  );
}
