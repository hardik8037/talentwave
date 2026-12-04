"use client";

import * as React from "react";
import type { PortfolioCatalogResult, PortfolioGrowthTrack, PortfolioProjectItem } from "@/lib/cms/types";
import { ContactBriefSection } from "@/components/contact-brief-section";
import { CoreServicesSection } from "@/components/core-services-section";
import { PortfolioAnalytics } from "@/components/portfolio-analytics";
import { PortfolioFooter } from "@/components/portfolio-footer";
import { PortfolioGridSection } from "@/components/portfolio-grid-section";
import { PortfolioHeader } from "@/components/portfolio-header";
import { PortfolioHero } from "@/components/portfolio-hero";
import { ProjectDetailModal } from "@/components/project-detail-modal";

interface PortfolioShowcaseProps {
  catalog: PortfolioCatalogResult;
}

export function PortfolioShowcase({ catalog }: PortfolioShowcaseProps) {
  const [activeTrack, setActiveTrack] = React.useState<PortfolioGrowthTrack | "all">("all");
  const [activeService, setActiveService] = React.useState<string | "all">("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedProject, setSelectedProject] = React.useState<PortfolioProjectItem | null>(null);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  const toastTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = React.useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }, []);

  const scrollToPortfolio = React.useCallback(() => {
    const el = document.getElementById("portfolio");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const handleJumpToTrack = React.useCallback(
    (track: PortfolioGrowthTrack) => {
      setActiveTrack(track);
      setActiveService("all");
      scrollToPortfolio();
    },
    [scrollToPortfolio]
  );

  const handleSelectServiceFromShowcase = React.useCallback(
    (service: string) => {
      setActiveTrack("all");
      setActiveService(service);
      setSearchQuery("");
      scrollToPortfolio();
    },
    [scrollToPortfolio]
  );

  const handleResetFilters = React.useCallback(() => {
    setActiveTrack("all");
    setActiveService("all");
    setSearchQuery("");
  }, []);

  const handleCloseModal = React.useCallback(() => {
    setSelectedProject(null);
  }, []);

  const serviceCount = React.useMemo(
    () => Object.keys(catalog.serviceCounts).length,
    [catalog.serviceCounts]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#08090B] text-primary-text">
      <PortfolioHeader />

      <main className="flex-1">
        <PortfolioHero
          projects={catalog.projects}
          trackCounts={catalog.trackCounts}
          serviceCount={serviceCount}
          distinctCountriesCount={catalog.distinctCountriesCount}
          totalEngagements={catalog.totalEngagements}
          onJumpToTrack={handleJumpToTrack}
          onSelectProject={setSelectedProject}
        />

        <PortfolioGridSection
          projects={catalog.projects}
          activeTrack={activeTrack}
          activeService={activeService}
          searchQuery={searchQuery}
          trackCounts={catalog.trackCounts}
          serviceCounts={catalog.serviceCounts}
          onChangeTrack={setActiveTrack}
          onChangeService={setActiveService}
          onChangeSearch={setSearchQuery}
          onResetFilters={handleResetFilters}
          onOpenProject={setSelectedProject}
        />

        <PortfolioAnalytics
          projects={catalog.projects}
          trackCounts={catalog.trackCounts}
          serviceCounts={catalog.serviceCounts}
          totalEngagements={catalog.totalEngagements}
          onSelectTrack={handleJumpToTrack}
          onSelectService={handleSelectServiceFromShowcase}
        />

        <CoreServicesSection
          projects={catalog.projects}
          serviceCounts={catalog.serviceCounts}
          trackCounts={catalog.trackCounts}
          onSelectService={handleSelectServiceFromShowcase}
          onSelectTrack={handleJumpToTrack}
        />

        <ContactBriefSection onNotify={showToast} />
      </main>

      <PortfolioFooter />

      <ProjectDetailModal
        project={selectedProject}
        onClose={handleCloseModal}
      />

      {/* Toast Notification */}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-6 right-6 z-50 rounded-xl border border-cyan/40 bg-surface/95 px-4 py-3 text-sm font-medium text-primary-text shadow-2xl backdrop-blur transition-all duration-300 ${
          toastMessage ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
        }`}
      >
        {toastMessage ?? ""}
      </div>
    </div>
  );
}
