import * as React from "react";
import type {
  CmsMappedService,
  CmsMappedSiteConfig,
  CmsPageSectionBlock,
} from "@/lib/cms";
import { AgencyIntro } from "@/components/home/agency-intro";
import { Approach } from "@/components/home/approach";
import { ProjectCta } from "@/components/home/project-cta";
import { SelectedWork } from "@/components/home/selected-work";
import { ServicesOverview } from "@/components/home/services-overview";
import { WhyTalentwave } from "@/components/home/why-talentwave";
import { AboutDifference } from "@/components/about/about-difference";
import { AboutProcess } from "@/components/about/about-process";
import { AboutWhoWeAre } from "@/components/about/about-who-we-are";
import { BlogNewsletter } from "@/components/blog/blog-newsletter";
import { ContactFormSection } from "@/components/contact/contact-form-section";
import { ContactNextSteps } from "@/components/contact/contact-next-steps";
import {
  HeroSectionBlockRenderer,
  ImageGalleryBlockRenderer,
  ImageTextSectionBlockRenderer,
  MediaShowcaseBlockRenderer,
  RichContentBlockRenderer,
  VideoSectionBlockRenderer,
} from "./editorial-blocks";
import {
  FaqSectionBlockRenderer,
  LogoShowcaseBlockRenderer,
  PricingSectionBlockRenderer,
  ServicesShowcaseBlockRenderer,
  StatisticsSectionBlockRenderer,
  TestimonialsSectionBlockRenderer,
} from "./conversion-blocks";

export interface PageBlockRendererProps {
  block: CmsPageSectionBlock;
  site: CmsMappedSiteConfig;
  cmsOrigin: string;
  services?: CmsMappedService[];
}

/**
 * Exhaustive frontend section renderer supporting all 20 CMS PAGE_BLOCKS variants
 * while reusing Talentwave's animated homepage and editorial components cleanly.
 */
export const PageBlockRenderer: React.FC<PageBlockRendererProps> = ({
  block,
  site,
  cmsOrigin,
  services = [],
}) => {
  switch (block.blockType) {
    case "heroSection":
      return <HeroSectionBlockRenderer block={block} cmsOrigin={cmsOrigin} />;

    case "richContent":
      return <RichContentBlockRenderer block={block} cmsOrigin={cmsOrigin} />;

    case "imageTextSection":
      return <ImageTextSectionBlockRenderer block={block} cmsOrigin={cmsOrigin} />;

    case "imageGallery":
      return <ImageGalleryBlockRenderer block={block} cmsOrigin={cmsOrigin} />;

    case "servicesShowcase":
      return <ServicesShowcaseBlockRenderer block={block} services={services} />;

    case "featureGrid": {
      if (block.layoutVariant === "disciplines-interactive") {
        return <AboutWhoWeAre section={block} />;
      }
      if (block.layoutVariant === "services-pillars") {
        return <ServicesOverview section={block} />;
      }
      return <AgencyIntro section={block} />;
    }

    case "processSteps": {
      if (block.layoutVariant === "interactive-tabs") {
        return <AboutProcess section={block} />;
      }
      if (block.layoutVariant === "cards-3") {
        return <ContactNextSteps section={block} />;
      }
      return <Approach section={block} />;
    }

    case "comparisonTable":
      return <AboutDifference section={block} />;

    case "principleRows":
      return <WhyTalentwave section={block} />;

    case "statisticsSection":
      return <StatisticsSectionBlockRenderer block={block} />;

    case "testimonialsSection":
      return <TestimonialsSectionBlockRenderer block={block} />;

    case "caseShowcase":
      if (!block.cases || block.cases.length === 0) {
        return null;
      }
      return <SelectedWork section={block} cmsOrigin={cmsOrigin} />;

    case "pricingSection":
      return <PricingSectionBlockRenderer block={block} />;

    case "faqSection":
      return <FaqSectionBlockRenderer block={block} />;

    case "logoShowcase":
      return <LogoShowcaseBlockRenderer block={block} cmsOrigin={cmsOrigin} />;

    case "videoSection":
      return <VideoSectionBlockRenderer block={block} cmsOrigin={cmsOrigin} />;

    case "mediaShowcase":
      return <MediaShowcaseBlockRenderer block={block} cmsOrigin={cmsOrigin} />;

    case "callToAction":
      return <ProjectCta section={block} site={site} />;

    case "newsletterSection":
      return <BlogNewsletter section={block} />;

    case "contactFormSection":
      return <ContactFormSection section={block} site={site} />;

    default: {
      const exhaustiveCheck: never = block;
      return exhaustiveCheck;
    }
  }
};
