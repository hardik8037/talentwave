import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { PORTFOLIO_CONTACT } from "@/data/portfolio-meta";
import type { PortfolioGrowthTrack, PortfolioProjectItem } from "@/lib/cms/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface PortfolioFilterState {
  activeTrack: PortfolioGrowthTrack | "all";
  activeService: string | "all";
  searchQuery: string;
}

/**
 * Filters published portfolio projects cleanly across track, service, and free-text query.
 */
export function filterPortfolioProjects(
  projects: PortfolioProjectItem[],
  filters: PortfolioFilterState
): PortfolioProjectItem[] {
  const query = filters.searchQuery.trim().toLowerCase();

  return projects.filter((project) => {
    const matchesTrack =
      filters.activeTrack === "all" || project.growthTrack === filters.activeTrack;
    const matchesService =
      filters.activeService === "all" ||
      project.servicesDelivered.includes(filters.activeService);

    if (!matchesTrack || !matchesService) {
      return false;
    }

    if (!query) {
      return true;
    }

    return (
      project.clientName.toLowerCase().includes(query) ||
      project.title.toLowerCase().includes(query) ||
      (project.clientDomain?.toLowerCase().includes(query) ?? false) ||
      project.trackLabel.toLowerCase().includes(query) ||
      project.countryMarket.toLowerCase().includes(query) ||
      (project.category?.toLowerCase().includes(query) ?? false) ||
      project.servicesDelivered.some((service) =>
        service.toLowerCase().includes(query)
      )
    );
  });
}

/**
 * Formats a WhatsApp brief message matching the showcase inquiry format.
 */
export function buildWhatsAppBriefMessage(params: {
  brandName: string;
  website?: string;
  services: string[];
}): string {
  const brand = params.brandName.trim() || "[Your Brand Name]";
  const site = params.website?.trim();
  const svcs =
    params.services.length > 0
      ? params.services.join(", ")
      : "Digital Growth Services";
  const sitePart = site ? ` (${site})` : "";
  return `Hi TalentWave Digital! I'm reaching out from ${brand}${sitePart}. I explored your portfolio and would like to discuss: ${svcs}.`;
}

/**
 * Generates an encoded `wa.me` launch URL for any brief or project reference message.
 */
export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${PORTFOLIO_CONTACT.whatsappNumber}?text=${encodeURIComponent(
    message
  )}`;
}

/**
 * Validates optional external hrefs safely for rendering inside static UI components.
 */
export function sanitizePublicUrl(rawUrl: string | null | undefined): string | null {
  if (!rawUrl || typeof rawUrl !== "string") {
    return null;
  }
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }
  if (trimmed.startsWith("/") || trimmed.startsWith("#")) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === "https:" ||
      parsed.protocol === "http:" ||
      parsed.protocol === "mailto:" ||
      parsed.protocol === "tel:"
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function getBrandInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "TW";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}
