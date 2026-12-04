"use client";

import * as React from "react";
import { ArrowRight, ArrowUpRight, Mail, MapPin, Menu, Phone, X } from "lucide-react";
import { PORTFOLIO_CONTACT, PORTFOLIO_SOCIAL_LINKS } from "@/data/portfolio-meta";
import { getSocialIcon } from "@/components/social-icons";
import { buildWhatsAppUrl, cn } from "@/lib/utils";

const NAV_ITEMS = [
  { id: "portfolio", href: "#portfolio", label: "Work" },
  { id: "analytics", href: "#analytics", label: "Analytics" },
  { id: "services", href: "#services", label: "Services" },
  { id: "tracks", href: "#tracks", label: "Growth Tracks" },
] as const;

export function PortfolioHeader() {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [isHeaderVisible, setIsHeaderVisible] = React.useState(true);
  const [activeSection, setActiveSection] = React.useState<string>("");
  const isScrolledRef = React.useRef(false);
  const isHeaderVisibleRef = React.useRef(true);
  const activeSectionRef = React.useRef<string>("");
  const lastScrollYRef = React.useRef(0);
  const scrollAccumulatorRef = React.useRef(0);

  React.useEffect(() => {
    let ticking = false;
    lastScrollYRef.current = window.scrollY;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          ticking = false;
          const currentY = Math.max(0, window.scrollY);
          const scrolled = currentY > 20;
          if (scrolled !== isScrolledRef.current) {
            isScrolledRef.current = scrolled;
            setIsScrolled(scrolled);
          }

          const delta = currentY - lastScrollYRef.current;
          lastScrollYRef.current = currentY;

          if (currentY <= 24) {
            scrollAccumulatorRef.current = 0;
            if (!isHeaderVisibleRef.current) {
              isHeaderVisibleRef.current = true;
              setIsHeaderVisible(true);
            }
            if (activeSectionRef.current !== "") {
              activeSectionRef.current = "";
              setActiveSection("");
            }
          } else if (delta > 0) {
            scrollAccumulatorRef.current =
              Math.max(0, scrollAccumulatorRef.current) + delta;
            if (
              scrollAccumulatorRef.current > 10 &&
              currentY > 96 &&
              isHeaderVisibleRef.current
            ) {
              isHeaderVisibleRef.current = false;
              setIsHeaderVisible(false);
            }
          } else if (delta < 0) {
            scrollAccumulatorRef.current =
              Math.min(0, scrollAccumulatorRef.current) + delta;
            if (
              scrollAccumulatorRef.current < -6 &&
              !isHeaderVisibleRef.current
            ) {
              isHeaderVisibleRef.current = true;
              setIsHeaderVisible(true);
            }
          }
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    // Track active section without synchronous offsetTop layout thrashing during scroll
    let sectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      sectionObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              if (id && id !== activeSectionRef.current) {
                activeSectionRef.current = id;
                setActiveSection(id);
              }
            }
          }
        },
        {
          rootMargin: "-35% 0px -55% 0px",
          threshold: 0,
        }
      );

      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el) sectionObserver.observe(el);
      }
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
      sectionObserver?.disconnect();
    };
  }, []);

  React.useEffect(() => {
    if (!mobileOpen) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const keepHeaderShown = isHeaderVisible || mobileOpen;

  return (
    <header
      className={cn(
        "fixed top-0 left-0 w-full z-50 transition-[transform,opacity,background-color] duration-300 ease-out flex items-center",
        !keepHeaderShown && "-translate-y-full opacity-0 pointer-events-none",
        mobileOpen
          ? "bg-[#08090B] border-b border-white/[0.08] h-[72px] sm:h-[80px]"
          : isScrolled
            ? "bg-[linear-gradient(180deg,rgba(22,29,38,0.82)_0%,rgba(12,15,20,0.76)_100%)] backdrop-blur-2xl backdrop-saturate-180 border-b border-white/[0.12] shadow-[0_18px_48px_rgba(0,0,0,0.72),inset_0_1px_0_0_rgba(255,255,255,0.16)] h-[72px] sm:h-[80px] transform-gpu"
            : "bg-transparent border-b border-transparent h-[76px] sm:h-[88px] transform-gpu"
      )}
    >
      {/* Full-Width Edge-to-Edge Navigation Container (1:1 match with main site header.tsx) */}
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex items-center justify-between gap-6">
          <div className="flex items-center shrink-0">
            <a
              href="#top"
              className="group inline-flex items-center text-primary-text hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-cyan focus-visible:outline-offset-4 rounded-md"
              aria-label="TalentWave Digital Portfolio Home"
            >
              <div className="relative shrink-0 flex items-center justify-center">
                <img
                  src="/assets/main-logo.png"
                  alt="TalentWave Digital Logo"
                  width={64}
                  height={38}
                  className="w-auto h-8 sm:h-9 md:h-10 object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            </a>
          </div>

          <nav
            className="hidden lg:flex items-center gap-2 xl:gap-3"
            aria-label="Primary Navigation"
          >
            <a
              href={PORTFOLIO_CONTACT.mainWebsiteUrl}
              className="relative px-4.5 py-2.5 rounded-full font-display text-[15px] xl:text-[16px] font-medium transition-all duration-200 select-none text-secondary-text hover:text-primary-text hover:bg-white/[0.05] border border-transparent inline-flex items-center gap-1.5"
            >
              <span>Main Site</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-cyan" aria-hidden="true" />
            </a>

            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative px-4.5 py-2.5 rounded-full font-display text-[15px] xl:text-[16px] font-medium transition-all duration-200 select-none",
                    isActive
                      ? "text-cyan liquid-glass-subtle border border-cyan/35 shadow-[0_0_16px_rgba(12,192,253,0.18)]"
                      : "text-secondary-text hover:text-primary-text hover:bg-white/[0.05] border border-transparent"
                  )}
                >
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-3.5">
            <a
              href="#contact"
              className="hidden sm:inline-flex items-center justify-center font-display font-semibold select-none transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan focus-visible:outline-offset-2 active:scale-[0.98] bg-cyan text-canvas hover:bg-cyan-hover px-6 py-2.5 rounded-md text-sm gap-2 shadow-[0_0_24px_rgba(12,192,253,0.28)] hover:shadow-[0_0_28px_rgba(12,192,253,0.4)]"
            >
              <span>Start a Project</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="portfolio-mobile-menu"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="lg:hidden p-2.5 rounded-lg text-secondary-text hover:text-primary-text hover:bg-white/[0.05] transition-colors cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-cyan select-none"
            >
              {mobileOpen ? (
                <X className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Menu className="w-6 h-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="portfolio-mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-x-0 bottom-0 top-[72px] sm:top-[80px] z-40 bg-[#08090B] border-t border-white/[0.08] overflow-y-auto lg:hidden flex flex-col justify-between p-6 sm:p-8"
        >
          <div className="space-y-6">
            <nav className="space-y-1" aria-label="Mobile Navigation Menu">
              <div className="border-b border-white/[0.06] pb-2">
                <a
                  href={PORTFOLIO_CONTACT.mainWebsiteUrl}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between py-3.5 font-display text-xl tracking-tight transition-colors text-white/90 hover:text-cyan font-medium"
                >
                  <span>Main Website</span>
                  <ArrowUpRight className="w-5 h-5 text-cyan" aria-hidden="true" />
                </a>
              </div>
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <div
                    key={item.href}
                    className="border-b border-white/[0.06] pb-2"
                  >
                    <a
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center justify-between py-3.5 font-display text-xl tracking-tight transition-colors",
                        isActive
                          ? "text-cyan font-semibold"
                          : "text-white/90 hover:text-cyan font-medium"
                      )}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="font-mono text-[11px] uppercase tracking-wider text-cyan">
                          Active
                        </span>
                      )}
                    </a>
                  </div>
                );
              })}
            </nav>
          </div>

          <div className="pt-8 border-t border-white/[0.08] space-y-5 pb-12 mt-8">
            <div className="space-y-3">
              <a
                href="#contact"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center gap-2.5 rounded-md bg-cyan px-7 py-3.5 font-display text-base font-semibold text-canvas shadow-[0_0_24px_rgba(12,192,253,0.28)] transition hover:bg-cyan-hover"
              >
                <span>Start a Project</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href={buildWhatsAppUrl(
                  "Hi TalentWave Digital, I saw your portfolio and would like to discuss a project."
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center rounded-md border border-border-subtle bg-surface px-5 py-2.5 font-display text-sm font-medium text-primary-text transition hover:bg-surface-hover"
              >
                Chat on WhatsApp
              </a>
            </div>

            <div className="pt-4 border-t border-white/[0.06] space-y-2.5 text-xs font-mono text-secondary-text">
              <a
                href={PORTFOLIO_CONTACT.phoneLink}
                className="flex items-center gap-2 hover:text-cyan transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-cyan shrink-0" aria-hidden="true" />
                <span>{PORTFOLIO_CONTACT.phoneDisplay}</span>
              </a>
              <a
                href={`mailto:${PORTFOLIO_CONTACT.email}`}
                className="flex items-center gap-2 hover:text-cyan transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-cyan shrink-0" aria-hidden="true" />
                <span>{PORTFOLIO_CONTACT.email}</span>
              </a>
              <a
                href={PORTFOLIO_CONTACT.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2 hover:text-cyan transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-cyan shrink-0 mt-0.5" aria-hidden="true" />
                <span className="leading-tight">{PORTFOLIO_CONTACT.address}</span>
              </a>
            </div>

            <div className="pt-3 border-t border-white/[0.06] flex items-center gap-3">
              {PORTFOLIO_SOCIAL_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-full liquid-glass-subtle text-secondary-text hover:text-cyan hover:border-cyan/40 transition-colors border border-white/[0.10] flex items-center justify-center group"
                  aria-label={`TalentWave Digital on ${item.label} (opens in new tab)`}
                >
                  {getSocialIcon(
                    item.label,
                    "w-4 h-4 text-secondary-text group-hover:text-cyan transition-colors"
                  )}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
