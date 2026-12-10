"use client";

import Link from "next/link";
import * as React from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Clock,
  Eye,
  Mail,
  MapPin,
  Menu,
  Phone,
  ShieldAlert,
  X,
} from "lucide-react";

import type {
  PreviewEditorialStatus,
  PreviewServiceCategory,
  PreviewSiteConfig,
} from "@/lib/preview/mappers";
import type { PreviewCollection } from "@/lib/preview/token";
import {
  Button,
  PreviewSiteLink,
  cn,
  renderSocialGlyph,
} from "./PreviewPrimitives";

const DEFAULT_NAV_ITEMS = [
  { label: "Home", href: "/", navType: "link" as const, external: false, dropdownItems: [] },
  { label: "Services", href: "/services", navType: "services-megamenu" as const, external: false, dropdownItems: [] },
  { label: "Work", href: "https://work.talentwavedigital.com", navType: "link" as const, external: true, dropdownItems: [] },
  { label: "About", href: "/about", navType: "link" as const, external: false, dropdownItems: [] },
  { label: "Blog", href: "/blog", navType: "link" as const, external: false, dropdownItems: [] },
  { label: "Contact", href: "/contact", navType: "link" as const, external: false, dropdownItems: [] },
];

const FOOTER_COMPANY_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Blog", href: "/blog" },
  { label: "Contact Us", href: "/contact" },
];

const COLLECTION_LABELS: Record<PreviewCollection, string> = {
  pages: "Page",
  services: "Service",
  "blog-posts": "Blog Post",
};

export function PreviewModeBanner({
  collection,
  documentId,
  title,
  slug,
  editorialStatus,
}: {
  collection: PreviewCollection;
  documentId: string;
  title: string;
  slug: string;
  editorialStatus: PreviewEditorialStatus;
}) {
  const exitHref = `/admin/collections/${encodeURIComponent(collection)}/${encodeURIComponent(documentId)}`;
  const statusLabel =
    editorialStatus === "in_review" ? "In Review" : "Saved Draft";

  return (
    <div
      role="region"
      aria-label="Draft Preview Mode Bar"
      className="w-full bg-[#0A0F16]/95 backdrop-blur-md border-b border-cyan/35 text-primary-text shadow-[0_8px_30px_rgba(0,0,0,0.65)]"
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan/15 border border-cyan/40 font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan shrink-0">
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Preview Mode</span>
          </span>

          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/30 font-mono text-[11px] uppercase tracking-wider text-amber-300 shrink-0">
            {COLLECTION_LABELS[collection]} · {statusLabel}
          </span>

          <span className="font-display text-xs sm:text-sm font-medium text-primary-text truncate max-w-[320px] sm:max-w-[460px]">
            {title}
          </span>

          {slug ? (
            <span className="hidden md:inline font-mono text-[11px] text-tertiary-text">
              /{slug === "home" ? "" : slug}
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="hidden lg:inline font-mono text-[11px] text-secondary-text">
            Unpublished draft view — live public site is unaffected
          </span>
          <a
            href={exitHref}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-cyan text-canvas hover:bg-cyan-hover font-display text-xs font-semibold transition-colors shadow-[0_0_16px_rgba(12,192,253,0.25)]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Exit Preview</span>
          </a>
        </div>
      </div>
    </div>
  );
}

export function PreviewHeader({
  serviceCategories,
  site,
  siteOrigin,
}: {
  serviceCategories: PreviewServiceCategory[];
  site: PreviewSiteConfig;
  siteOrigin: string;
}) {
  const [isMegaMenuOpen, setIsMegaMenuOpen] = React.useState(false);
  const [openDropdownKey, setOpenDropdownKey] = React.useState<string | null>(null);
  const [isMobileNavOpen, setIsMobileNavOpen] = React.useState(false);
  const [isScrolled, setIsScrolled] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "w-full transition-colors duration-200 flex items-center relative",
        isMobileNavOpen
          ? "bg-[#08090B] border-b border-white/[0.08] h-[72px] sm:h-[80px]"
          : isScrolled
            ? "bg-[#08090B]/92 backdrop-blur-md border-b border-white/[0.10] shadow-[0_16px_40px_rgba(0,0,0,0.7)] h-[72px] sm:h-[80px]"
            : "bg-[#08090B]/55 backdrop-blur-sm border-b border-white/[0.06] h-[76px] sm:h-[84px]",
      )}
    >
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex items-center justify-between gap-6">
          <div className="flex items-center shrink-0">
            <PreviewSiteLink
              href="/"
              siteOrigin={siteOrigin}
              className="group inline-flex items-center text-primary-text hover:opacity-90 transition-opacity"
              aria-label="Talentwave Digital Home"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={site.logoUrl || "/images/logo.png"}
                alt={site.logoAlt || "Talentwave Digital Logo"}
                width={64}
                height={38}
                className="w-auto h-8 sm:h-9 md:h-10 object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </PreviewSiteLink>
          </div>

          <nav
            className="hidden lg:flex items-center gap-2 xl:gap-3"
            aria-label="Main Navigation"
          >
            {(site.navigation.headerNavItems.length > 0
              ? site.navigation.headerNavItems
              : DEFAULT_NAV_ITEMS
            ).map((item) => {
              if (item.navType === "services-megamenu") {
                return (
                  <div
                    key={`${item.label}-${item.href}`}
                    className="relative py-2.5 -my-2.5 flex items-center"
                    onMouseEnter={() => setIsMegaMenuOpen(true)}
                    onMouseLeave={() => setIsMegaMenuOpen(false)}
                  >
                    <PreviewSiteLink
                      href={item.href}
                      siteOrigin={siteOrigin}
                      className={cn(
                        "inline-flex items-center gap-2 px-4 py-2.5 rounded-full font-display text-[15px] xl:text-[16px] font-medium transition-all duration-200 select-none",
                        isMegaMenuOpen
                          ? "text-cyan liquid-glass-subtle border border-cyan/35"
                          : "text-secondary-text hover:text-primary-text hover:bg-white/[0.05] border border-transparent",
                      )}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={cn(
                          "w-4 h-4 transition-transform duration-200",
                          isMegaMenuOpen && "rotate-180 text-cyan",
                        )}
                      />
                    </PreviewSiteLink>

                    {isMegaMenuOpen && serviceCategories.length > 0 ? (
                      <div className="absolute top-full left-1/2 -translate-x-1/2 pt-3 w-[720px] z-50">
                        <div className="liquid-glass-premium rounded-2xl p-6 grid grid-cols-3 gap-6 border border-white/[0.12]">
                          {serviceCategories.map((cat) => (
                            <div key={cat.category} className="space-y-3">
                              <span className="font-mono text-[10px] uppercase tracking-wider text-cyan font-semibold block border-b border-white/[0.08] pb-1.5">
                                {cat.category}
                              </span>
                              <ul className="space-y-2">
                                {cat.items.map((svc) => (
                                  <li key={svc.href}>
                                    <PreviewSiteLink
                                      href={svc.href}
                                      siteOrigin={siteOrigin}
                                      className="block group py-1"
                                    >
                                      <span className="font-display text-xs font-semibold text-primary-text group-hover:text-cyan transition-colors block">
                                        {svc.title}
                                      </span>
                                      <span className="font-body text-[11px] text-tertiary-text line-clamp-1">
                                        {svc.description}
                                      </span>
                                    </PreviewSiteLink>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              }

              if (item.navType === "dropdown" && item.dropdownItems.length > 0) {
                const key = `${item.label}-${item.href}`;
                const isOpen = openDropdownKey === key;
                return (
                  <div
                    key={key}
                    className="relative py-2.5 -my-2.5 flex items-center"
                    onMouseEnter={() => setOpenDropdownKey(key)}
                    onMouseLeave={() => setOpenDropdownKey(null)}
                  >
                    <PreviewSiteLink
                      href={item.href}
                      siteOrigin={siteOrigin}
                      className={cn(
                        "inline-flex items-center gap-2 px-4 py-2.5 rounded-full font-display text-[15px] xl:text-[16px] font-medium transition-all duration-200 select-none",
                        isOpen
                          ? "text-cyan liquid-glass-subtle border border-cyan/35"
                          : "text-secondary-text hover:text-primary-text hover:bg-white/[0.05] border border-transparent",
                      )}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={cn(
                          "w-4 h-4 transition-transform duration-200",
                          isOpen && "rotate-180 text-cyan",
                        )}
                      />
                    </PreviewSiteLink>
                    {isOpen ? (
                      <div className="absolute top-full left-1/2 -translate-x-1/2 pt-3 w-72 z-50">
                        <div className="liquid-glass-premium rounded-2xl p-2.5 space-y-1 border border-white/[0.12]">
                          {item.dropdownItems.map((sub) => (
                            <PreviewSiteLink
                              key={`${sub.label}-${sub.href}`}
                              href={sub.href}
                              siteOrigin={siteOrigin}
                              className="group block px-3 py-2.5 rounded-xl hover:bg-white/[0.06] transition-colors"
                            >
                              <span className="font-display text-sm font-semibold text-primary-text group-hover:text-cyan block">
                                {sub.label}
                              </span>
                              {sub.description ? (
                                <span className="font-body text-xs text-tertiary-text line-clamp-2 block mt-0.5">
                                  {sub.description}
                                </span>
                              ) : null}
                            </PreviewSiteLink>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              }

              return (
                <PreviewSiteLink
                  key={`${item.label}-${item.href}`}
                  href={item.href}
                  siteOrigin={siteOrigin}
                  className="px-4 py-2.5 rounded-full font-display text-[15px] xl:text-[16px] font-medium text-secondary-text hover:text-primary-text hover:bg-white/[0.05] border border-transparent transition-all duration-200 select-none"
                >
                  {item.label}
                </PreviewSiteLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-3.5">
            <PreviewSiteLink
              href={site.navigation.headerCta.href || "/contact"}
              siteOrigin={siteOrigin}
              className="hidden sm:inline-flex"
            >
              <Button
                variant="primary"
                size="md"
                className="px-6 py-2.5 text-sm font-semibold shadow-[0_0_24px_rgba(12,192,253,0.28)]"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                {site.navigation.headerCta.label || "Start a Project"}
              </Button>
            </PreviewSiteLink>

            <button
              type="button"
              onClick={() => setIsMobileNavOpen((prev) => !prev)}
              aria-label={isMobileNavOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileNavOpen}
              className="lg:hidden p-2.5 rounded-lg text-secondary-text hover:text-primary-text hover:bg-white/[0.05] transition-colors cursor-pointer"
            >
              {isMobileNavOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {isMobileNavOpen ? (
        <div className="lg:hidden absolute top-full inset-x-0 bg-[#08090B] border-b border-white/[0.08] p-6 space-y-4">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-3">
            {(site.navigation.headerNavItems.length > 0
              ? site.navigation.headerNavItems
              : DEFAULT_NAV_ITEMS
            ).map((item) => (
              <PreviewSiteLink
                key={`${item.label}-${item.href}`}
                href={item.href}
                siteOrigin={siteOrigin}
                className="font-display text-lg font-medium text-primary-text hover:text-cyan py-1"
              >
                {item.label}
              </PreviewSiteLink>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  );
}

export function PreviewStudioClock({
  timezone = "Asia/Kolkata",
  timezoneLabel = "IST",
}: {
  timezone?: string;
  timezoneLabel?: string;
}) {
  const [time, setTime] = React.useState("");

  React.useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-US", {
          timeZone: timezone,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        }).format(new Date());
        setTime(formatted);
      } catch {
        setTime("");
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, [timezone]);

  return (
    <div className="inline-flex items-center gap-2 font-mono text-xs text-secondary-text">
      <Clock className="w-3.5 h-3.5 text-cyan shrink-0" aria-hidden="true" />
      <span>Studio {timezoneLabel}:</span>
      <span className="text-primary-text font-medium">{time || "--:--"}</span>
    </div>
  );
}

export function PreviewFooter({
  serviceCategories,
  site,
  siteOrigin,
}: {
  serviceCategories: PreviewServiceCategory[];
  site: PreviewSiteConfig;
  siteOrigin: string;
}) {
  const currentYear = new Date().getFullYear();
  const verifiedSocialLinks = site.social.filter(
    (s) => s.isVerified && Boolean(s.href),
  );
  const growthItems = serviceCategories[0]?.items ?? [];
  const creativeAndTechItems = [
    ...(serviceCategories[1]?.items ?? []),
    ...(serviceCategories[2]?.items ?? []),
  ];

  return (
    <footer className="w-full bg-[#08090B] border-t border-white/[0.08] pt-16 sm:pt-20 pb-12 overflow-hidden">
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 max-w-[1920px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12 pb-12 sm:pb-16 border-b border-white/[0.08]">
          <div className="lg:col-span-5 space-y-6">
            <div>
              <PreviewSiteLink
                href="/"
                siteOrigin={siteOrigin}
                className="group inline-flex items-center text-primary-text hover:opacity-90 transition-opacity"
                aria-label="Talentwave Digital Home"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={site.logoUrl || "/images/logo.png"}
                  alt={site.logoAlt || `${site.name} Logo`}
                  width={72}
                  height={42}
                  className="w-auto h-10 sm:h-12 object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </PreviewSiteLink>
              <p className="font-body text-sm text-secondary-text mt-3 max-w-md leading-relaxed">
                {site.description}
              </p>
            </div>

            <div className="space-y-3.5 pt-2">
              <div>
                <a
                  href={site.studio.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-start gap-3 text-xs sm:text-[13px] text-secondary-text hover:text-cyan transition-colors leading-relaxed"
                >
                  <MapPin className="w-4 h-4 text-cyan shrink-0 mt-0.5" />
                  <span className="group-hover:underline underline-offset-2">
                    {site.studio.address}
                  </span>
                </a>
              </div>
              <div>
                <a
                  href={site.contact.phoneLink}
                  className="group inline-flex items-center gap-3 text-xs sm:text-[13px] font-mono text-secondary-text hover:text-cyan transition-colors"
                >
                  <Phone className="w-4 h-4 text-cyan shrink-0" />
                  <span className="font-medium group-hover:underline underline-offset-2">
                    {site.contact.phoneDisplay}
                  </span>
                </a>
              </div>
              <div>
                <a
                  href={site.contact.emailLink}
                  className="group inline-flex items-center gap-3 text-xs sm:text-[13px] font-mono text-secondary-text hover:text-cyan transition-colors"
                >
                  <Mail className="w-4 h-4 text-cyan shrink-0" />
                  <span className="group-hover:underline underline-offset-2">
                    {site.contact.email}
                  </span>
                </a>
              </div>
              <div className="pt-2">
                <PreviewStudioClock
                  timezone={site.studio.timezone}
                  timezoneLabel={site.studio.timezoneLabel}
                />
              </div>

              <div className="pt-4 border-t border-white/[0.08] space-y-2.5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-secondary-text block font-medium">
                  OFFICIAL SOCIALS
                </span>
                <div className="flex items-center gap-3">
                  {verifiedSocialLinks.map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 rounded-full liquid-glass-subtle text-secondary-text hover:text-cyan hover:border-cyan/40 transition-all border border-white/[0.10] flex items-center justify-center group"
                      aria-label={item.label}
                    >
                      {renderSocialGlyph(
                        item.label,
                        "w-4 h-4 text-secondary-text group-hover:text-cyan transition-colors",
                      )}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {site.navigation.footerColumns.length > 0 ? (
            site.navigation.footerColumns.slice(0, 3).map((col, idx) => (
              <div
                key={`${col.heading}-${idx}`}
                className={cn(
                  "space-y-4",
                  idx === 2 ? "lg:col-span-3" : "lg:col-span-2",
                )}
              >
                <span className="font-mono text-xs text-cyan uppercase tracking-wider block border-b border-white/[0.08] pb-2 font-semibold">
                  {col.heading}
                </span>
                <ul className="space-y-3">
                  {col.links.map((lnk) => (
                    <li key={`${lnk.label}-${lnk.href}`}>
                      <PreviewSiteLink
                        href={lnk.href}
                        siteOrigin={siteOrigin}
                        className="font-body text-xs sm:text-[13px] text-secondary-text hover:text-primary-text transition-colors"
                      >
                        {lnk.label}
                      </PreviewSiteLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))
          ) : (
            <>
              <div className="lg:col-span-2 space-y-4">
                <span className="font-mono text-xs text-cyan uppercase tracking-wider block border-b border-white/[0.08] pb-2 font-semibold">
                  01 / Agency
                </span>
                <ul className="space-y-3">
                  {FOOTER_COMPANY_LINKS.map((item) => (
                    <li key={item.href}>
                      <PreviewSiteLink
                        href={item.href}
                        siteOrigin={siteOrigin}
                        className="font-body text-xs sm:text-[13px] text-secondary-text hover:text-primary-text transition-colors"
                      >
                        {item.label}
                      </PreviewSiteLink>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-2 space-y-4">
                <span className="font-mono text-xs text-cyan uppercase tracking-wider block border-b border-white/[0.08] pb-2 font-semibold">
                  02 / Growth
                </span>
                <ul className="space-y-3">
                  {growthItems.map((item) => (
                    <li key={item.href}>
                      <PreviewSiteLink
                        href={item.href}
                        siteOrigin={siteOrigin}
                        className="font-body text-xs sm:text-[13px] text-secondary-text hover:text-primary-text transition-colors"
                      >
                        {item.title}
                      </PreviewSiteLink>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-3 space-y-4">
                <span className="font-mono text-xs text-cyan uppercase tracking-wider block border-b border-white/[0.08] pb-2 font-semibold">
                  03 / Creative & Tech
                </span>
                <ul className="space-y-3">
                  {creativeAndTechItems.map((item) => (
                    <li key={item.href}>
                      <PreviewSiteLink
                        href={item.href}
                        siteOrigin={siteOrigin}
                        className="font-body text-xs sm:text-[13px] text-secondary-text hover:text-primary-text transition-colors"
                      >
                        {item.title}
                      </PreviewSiteLink>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>

        <div className="pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-secondary-text">
          <div className="font-mono text-[11px] sm:text-xs">
            {site.footerText ??
              `© ${currentYear} ${site.name.toUpperCase()}. All rights reserved.`}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6">
            {site.legal.map((item) => (
              <PreviewSiteLink
                key={item.href}
                href={item.href}
                siteOrigin={siteOrigin}
                className="hover:text-primary-text transition-colors"
              >
                {item.label}
              </PreviewSiteLink>
            ))}
          </div>

          <div className="flex items-center gap-4">
            {verifiedSocialLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-cyan transition-colors"
                aria-label={item.label}
              >
                {renderSocialGlyph(item.label, "w-3.5 h-3.5 opacity-80")}
                <span>{item.label}</span>
                <ArrowUpRight className="w-3 h-3 opacity-60" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export function PreviewUnavailable({
  reason = "This draft preview link is invalid, expired, or unavailable for your current CMS session.",
}: {
  reason?: string;
}) {
  return (
    <main
      id="main-content"
      className="min-h-screen bg-[#08090B] text-primary-text flex items-center justify-center px-6 py-16"
    >
      <div className="liquid-glass-premium rounded-3xl p-8 sm:p-10 max-w-lg w-full text-center space-y-5 border border-white/[0.12]">
        <div className="w-12 h-12 rounded-2xl bg-cyan/10 border border-cyan/30 text-cyan flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-cyan block">
            CMS Preview Unavailable
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-primary-text">
            Unable to Open Draft Preview
          </h1>
          <p className="font-body text-sm sm:text-base text-secondary-text leading-relaxed">
            {reason}
          </p>
        </div>
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md bg-cyan text-canvas hover:bg-cyan-hover font-display text-sm font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Return to CMS Admin</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
