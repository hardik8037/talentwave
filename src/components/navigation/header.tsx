"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X, ArrowRight } from "lucide-react";
import { MAIN_NAV_ITEMS, type ServiceCategory } from "@/data/navigation";
import type { CmsMappedSiteConfig } from "@/lib/cms";
import { Button } from "@/components/ui/button";
import { MegaMenu } from "@/components/navigation/mega-menu";
import { MobileNav } from "@/components/navigation/mobile-nav";
import { cn } from "@/lib/utils";

interface HeaderProps {
  serviceCategories?: ServiceCategory[];
  site?: CmsMappedSiteConfig;
}

export const Header: React.FC<HeaderProps> = ({
  serviceCategories,
  site,
}) => {
  const pathname = usePathname();
  const [isMegaMenuOpen, setIsMegaMenuOpen] = React.useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = React.useState(false);
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [isHeaderVisible, setIsHeaderVisible] = React.useState(true);
  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const mobileTriggerRef = React.useRef<HTMLButtonElement>(null);
  const headerRef = React.useRef<HTMLElement>(null);
  const isScrolledRef = React.useRef(false);
  const isHeaderVisibleRef = React.useRef(true);
  const lastScrollYRef = React.useRef(0);
  const scrollAccumulatorRef = React.useRef(0);

  // Detect scroll direction & depth: blend cleanly at top, liquid-glass when scrolled up, hide on down-scroll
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
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close menus on route change
  React.useEffect(() => {
    setIsMegaMenuOpen(false);
    setIsMobileNavOpen(false);
  }, [pathname]);

  // Clean close handler
  const handleCloseMegaMenu = React.useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsMegaMenuOpen(false);
  }, []);

  // Hover handlers with debounce grace period
  const handleMouseEnterServices = React.useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsMegaMenuOpen(true);
  }, []);

  const handleMouseLeaveServices = React.useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      setIsMegaMenuOpen(false);
    }, 250);
  }, []);

  // Hovering other nav items gently closes the mega menu
  const handleMouseEnterOtherNav = () => {
    if (isMegaMenuOpen) {
      handleCloseMegaMenu();
    }
  };

  const keepHeaderShown = isHeaderVisible || isMobileNavOpen || isMegaMenuOpen;

  return (
    <header
      ref={headerRef}
      className={cn(
        "fixed top-0 left-0 w-full z-50 transition-all duration-300 ease-out flex items-center",
        !keepHeaderShown && "-translate-y-full opacity-0 pointer-events-none",
        isMobileNavOpen
          ? "bg-[#08090B] border-b border-white/[0.08] h-[72px] sm:h-[80px]"
          : isScrolled
            ? "bg-[linear-gradient(180deg,rgba(22,29,38,0.82)_0%,rgba(12,15,20,0.76)_100%)] backdrop-blur-2xl backdrop-saturate-180 border-b border-white/[0.12] shadow-[0_18px_48px_rgba(0,0,0,0.72),inset_0_1px_0_0_rgba(255,255,255,0.16)] h-[72px] sm:h-[80px] transform-gpu"
            : "bg-transparent border-b border-transparent h-[76px] sm:h-[88px] transform-gpu"
      )}
    >
      {/* Full-Width Edge-to-Edge Navigation Container */}
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex items-center justify-between gap-6">
          {/* Brand Logo (Left) — Only Show Logo */}
          <div className="flex items-center shrink-0">
            <Link
              href="/"
              onMouseEnter={handleMouseEnterOtherNav}
              className="group inline-flex items-center text-primary-text hover:opacity-90 transition-opacity"
              aria-label="Talentwave Digital Home"
            >
              {/* Official Logo Symbol */}
              <div className="relative shrink-0 flex items-center justify-center">
                <Image
                  src={site?.logoUrl ?? "/images/logo.png"}
                  alt={site?.logoAlt ?? "Talentwave Digital Logo"}
                  width={64}
                  height={38}
                  unoptimized={Boolean(
                    site?.logoUrl &&
                    (site.logoUrl.startsWith("http://") ||
                      site.logoUrl.startsWith("https://"))
                  )}
                  className="w-auto h-8 sm:h-9 md:h-10 object-contain transition-transform duration-300 group-hover:scale-105"
                  priority
                />
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links (Center / Right) */}
          <nav className="hidden lg:flex items-center gap-2 xl:gap-3" aria-label="Main Navigation">
            {MAIN_NAV_ITEMS.map((item) => {
              const isActive = !item.external && pathname === item.href;

              if (item.hasMegaMenu) {
                return (
                  <div
                    key={item.href}
                    className="relative py-2.5 -my-2.5 flex items-center"
                    onMouseEnter={handleMouseEnterServices}
                    onMouseLeave={handleMouseLeaveServices}
                  >
                    <Link
                      href={item.href}
                      onClick={handleCloseMegaMenu}
                      aria-expanded={isMegaMenuOpen}
                      aria-controls="services-mega-menu"
                      aria-haspopup="true"
                      className={cn(
                        "inline-flex items-center gap-2 px-4.5 py-2.5 rounded-full font-display text-[15px] xl:text-[16px] font-medium transition-all duration-200 cursor-pointer select-none",
                        isMegaMenuOpen || pathname.startsWith("/services")
                          ? "text-cyan liquid-glass-subtle border border-cyan/35 shadow-[0_0_16px_rgba(12,192,253,0.18)]"
                          : "text-secondary-text hover:text-primary-text hover:bg-white/[0.05] border border-transparent"
                      )}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={cn(
                          "w-4 h-4 transition-transform duration-200",
                          isMegaMenuOpen && "rotate-180 text-cyan"
                        )}
                      />
                    </Link>

                    {/* Compact Floating Dropdown directly under the Services link */}
                    <MegaMenu
                      isOpen={isMegaMenuOpen}
                      onClose={handleCloseMegaMenu}
                      onMouseEnter={handleMouseEnterServices}
                      onMouseLeave={handleMouseLeaveServices}
                      serviceCategories={serviceCategories}
                    />
                  </div>
                );
              }

              if (item.external) {
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onMouseEnter={handleMouseEnterOtherNav}
                    className="relative px-4.5 py-2.5 rounded-full font-display text-[15px] xl:text-[16px] font-medium transition-all duration-200 select-none text-secondary-text hover:text-primary-text hover:bg-white/[0.05] border border-transparent"
                  >
                    <span>{item.label}</span>
                  </a>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onMouseEnter={handleMouseEnterOtherNav}
                  className={cn(
                    "relative px-4.5 py-2.5 rounded-full font-display text-[15px] xl:text-[16px] font-medium transition-all duration-200 select-none",
                    isActive
                      ? "text-cyan liquid-glass-subtle border border-cyan/35 shadow-[0_0_16px_rgba(12,192,253,0.18)]"
                      : "text-secondary-text hover:text-primary-text hover:bg-white/[0.05] border border-transparent"
                  )}
                >
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Actions: Start a Project CTA & Mobile Hamburger (Right) */}
          <div className="flex items-center gap-3.5">
            <Link
              href="/contact"
              onMouseEnter={handleMouseEnterOtherNav}
              className="hidden sm:inline-flex"
            >
              <Button
                variant="primary"
                size="md"
                className="px-6 py-2.5 text-sm font-semibold shadow-[0_0_24px_rgba(12,192,253,0.28)]"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Start a Project
              </Button>
            </Link>

            {/* Mobile Menu Trigger (Clean, No Glow, No Outline) */}
            <button
              ref={mobileTriggerRef}
              type="button"
              onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
              aria-label={isMobileNavOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileNavOpen}
              aria-controls="mobile-navigation-drawer"
              className="lg:hidden p-2.5 rounded-lg text-secondary-text hover:text-primary-text hover:bg-white/[0.05] transition-colors cursor-pointer outline-none focus:outline-none focus-visible:outline-none ring-0 focus:ring-0 active:outline-none border-none select-none [-webkit-tap-highlight-color:transparent] shadow-none"
            >
              {isMobileNavOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer with Focus Trapping & Restoration */}
      <MobileNav
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
        activePath={pathname}
        triggerRef={mobileTriggerRef}
        serviceCategories={serviceCategories}
        site={site}
      />
    </header>
  );
};
