"use client";

import * as React from "react";
import { Globe, MessageCircle, X } from "lucide-react";
import type { PortfolioProjectItem } from "@/lib/cms/types";
import { buildWhatsAppUrl, cn, getBrandInitials } from "@/lib/utils";

interface ProjectDetailModalProps {
  project: PortfolioProjectItem | null;
  onClose: () => void;
}

export function ProjectDetailModal({
  project,
  onClose,
}: ProjectDetailModalProps) {
  const closeButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    if (!project) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      previousFocusRef.current?.focus();
    };
  }, [project, onClose]);

  if (!project) return null;

  const isGold = project.growthTrack === "jewellery";
  const heroVisual = project.featuredImage ?? project.projectLogo;
  const services = Array.isArray(project.servicesDelivered)
    ? project.servicesDelivered
        .filter((service): service is string => typeof service === "string")
        .map((service) => service.trim())
        .filter(Boolean)
    : [];
  const serviceSummary =
    services.length > 0 ? services.join(", ") : "Digital Growth Services";
  const waHref = buildWhatsAppUrl(
    `Hi TalentWave Digital, I saw ${project.clientName} in your portfolio and I'm interested in ${serviceSummary} for my brand.`
  );
  const ctaHref = project.ctaUrl ?? waHref;
  const ctaLabel = project.ctaLabel ?? "Request Similar Work";

  return (
    <div
      id="brandModal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modalTitle"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/[0.12] bg-surface p-6 shadow-2xl sm:p-8">
        <button
          ref={closeButtonRef}
          id="closeModalBtn"
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-5 top-5 z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/[0.15] bg-canvas/90 text-secondary-text transition hover:border-cyan hover:text-primary-text focus-visible:outline-2 focus-visible:outline-cyan"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-canvas">
          {heroVisual ? (
            <img
              src={heroVisual.url}
              alt={heroVisual.alt || `${project.clientName} visual`}
              decoding="async"
              className="h-56 w-full object-cover sm:h-64"
            />
          ) : (
            <div className="flex h-48 w-full items-center justify-center bg-gradient-to-br from-surface-elevated to-canvas sm:h-56">
              <span
                className={cn(
                  "font-display text-5xl font-bold tracking-tight",
                  isGold ? "text-gold" : "text-cyan"
                )}
              >
                {getBrandInitials(project.clientName)}
              </span>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <span
            className={cn(
              "rounded-full px-3 py-1 text-xs font-bold",
              isGold ? "bg-gold/15 text-amber-300" : "bg-cyan/15 text-cyan"
            )}
          >
            {project.trackLabel}
          </span>
          <span className="rounded-full border border-white/[0.12] px-3 py-1 text-xs font-medium text-secondary-text">
            {project.countryMarket}
          </span>
          {project.category && (
            <span className="rounded-full border border-white/[0.08] bg-canvas px-3 py-1 text-xs font-medium text-tertiary-text">
              {project.category}
            </span>
          )}
        </div>

        <h3
          id="modalTitle"
          className="mt-4 font-display text-2xl font-bold text-primary-text sm:text-3xl"
        >
          {project.clientName}
        </h3>

        <div className="mt-3 space-y-2 text-sm leading-relaxed text-secondary-text sm:text-base">
          {project.detailedParagraphs.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        {services.length > 0 && (
          <div className="mt-6">
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-tertiary-text">
              Services Delivered
            </h4>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {services.map((service) => (
                <span
                  key={service}
                  className="rounded-lg border border-white/[0.12] bg-canvas px-3 py-1.5 text-xs font-semibold text-primary-text"
                >
                  {service}
                </span>
              ))}
            </div>
          </div>
        )}

        {project.galleryImages.length > 0 && (
          <div className="mt-6">
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-tertiary-text">
              Campaign Visuals
            </h4>
            <div className="mt-2.5 grid grid-cols-2 gap-3">
              {project.galleryImages.map((img, idx) => (
                <figure
                  key={`${img.url}-${idx}`}
                  className="overflow-hidden rounded-xl border border-white/[0.08] bg-canvas"
                >
                  <img
                    src={img.url}
                    alt={img.alt || `${project.clientName} frame ${idx + 1}`}
                    className="h-32 w-full object-cover"
                  />
                  {img.caption && (
                    <figcaption className="px-2.5 py-1.5 text-[11px] text-secondary-text">
                      {img.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-white/[0.08] pt-6">
          {project.clientWebsiteUrl && (
            <a
              href={project.clientWebsiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-canvas px-5 py-3 text-sm font-semibold text-primary-text transition hover:border-cyan hover:text-cyan focus-visible:outline-2 focus-visible:outline-cyan"
            >
              <Globe className="h-4 w-4 text-cyan" aria-hidden="true" />
              <span>
                {project.clientDomain
                  ? `Visit ${project.clientDomain}`
                  : "Visit Client Website"}
              </span>
            </a>
          )}
          <a
            href={ctaHref}
            target={ctaHref.startsWith("http") ? "_blank" : undefined}
            rel={ctaHref.startsWith("http") ? "noopener noreferrer" : undefined}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-cyan px-5 py-3 text-sm font-bold text-canvas transition hover:bg-cyan-hover focus-visible:outline-2 focus-visible:outline-cyan"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>{ctaLabel}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
