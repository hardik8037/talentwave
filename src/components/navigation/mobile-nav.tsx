"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ChevronDown, ArrowRight, Phone, Mail, MapPin } from "lucide-react";
import { MAIN_NAV_ITEMS, SERVICE_CATEGORIES, type ServiceCategory } from "@/data/navigation";
import { siteConfig, type SiteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getSocialIcon } from "@/components/ui/social-icons";
import { cn } from "@/lib/utils";

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  activePath: string;
  triggerRef?: React.RefObject<HTMLButtonElement | null>;
  serviceCategories?: ServiceCategory[];
  site?: SiteConfig;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  isOpen,
  onClose,
  activePath,
  triggerRef,
  serviceCategories = SERVICE_CATEGORIES,
  site = siteConfig,
}) => {
  const [isServicesExpanded, setIsServicesExpanded] = React.useState(false);
  const [isMounted, setIsMounted] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  // Manage body scroll lock and focus restoration
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      containerRef.current?.focus();
    } else {
      document.body.style.overflow = "";
      setIsServicesExpanded(false);
      // Restore focus to trigger button
      triggerRef?.current?.focus();
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, triggerRef]);

  // Handle Escape key and focus trapping (Tab navigation)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === "Escape") {
        onClose();
        return;
      }

      if (e.key === "Tab" && containerRef.current) {
        const focusableElements = containerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, [tabindex]:not([tabindex="-1"])'
        );

        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement || document.activeElement === containerRef.current) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !isMounted) return null;

  const content = (
    <div
      ref={containerRef}
      id="mobile-navigation-drawer"
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 top-[72px] sm:top-[80px] z-40 bg-[#08090B] border-t border-white/[0.08] overflow-y-auto lg:hidden flex flex-col justify-between p-6 sm:p-8 animate-in fade-in duration-200 outline-hidden"
    >
      <div className="space-y-6">
        {/* Navigation Link List */}
        <nav className="space-y-1" aria-label="Mobile Navigation Menu">
          {MAIN_NAV_ITEMS.map((item) => {
            const isActive = !item.external && activePath === item.href;

            if (item.hasMegaMenu) {
              return (
                <div key={item.href} className="border-b border-white/[0.06] pb-2">
                  <button
                    type="button"
                    onClick={() => setIsServicesExpanded(!isServicesExpanded)}
                    aria-expanded={isServicesExpanded}
                    className="flex w-full items-center justify-between py-3.5 font-display text-xl font-medium tracking-tight text-white/90 hover:text-cyan transition-colors cursor-pointer text-left"
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={cn(
                        "w-5 h-5 text-secondary-text transition-transform duration-200",
                        isServicesExpanded && "rotate-180 text-cyan"
                      )}
                    />
                  </button>

                  {/* Expandable Services Accordion */}
                  {isServicesExpanded && (
                    <div className="pl-4 pr-2 py-3 space-y-6 border-l border-white/[0.12] mt-2 animate-in slide-in-from-top-2 duration-200">
                      <Link
                        href="/services"
                        onClick={onClose}
                        className="font-display text-xs uppercase tracking-wider font-semibold text-cyan flex items-center gap-1.5 hover:underline"
                      >
                        <span>All Capabilities Overview</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>

                      {serviceCategories.map((category) => (
                        <div key={category.category} className="space-y-3">
                          <span className="font-mono text-[10px] text-tertiary-text uppercase tracking-wider block font-medium">
                            {category.category}
                          </span>
                          <ul className="space-y-2.5">
                            {category.items.map((service) => (
                              <li key={service.href}>
                                <Link
                                  href={service.href}
                                  onClick={onClose}
                                  className="block py-1 text-sm text-secondary-text hover:text-primary-text transition-colors"
                                >
                                  <div className="flex items-center gap-2">
                                    <span className="font-medium text-white/90 text-sm">
                                      {service.title}
                                    </span>
                                    {service.badge && (
                                      <Badge variant="cyan" size="sm">
                                        {service.badge}
                                      </Badge>
                                    )}
                                  </div>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            if (item.external) {
              return (
                <div key={item.href} className="border-b border-white/[0.06] pb-2">
                  <a
                    href={item.href}
                    onClick={onClose}
                    className="flex items-center justify-between py-3.5 font-display text-xl tracking-tight transition-colors text-white/90 hover:text-cyan font-medium"
                  >
                    <span>{item.label}</span>
                  </a>
                </div>
              );
            }

            return (
              <div key={item.href} className="border-b border-white/[0.06] pb-2">
                <Link
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    "flex items-center justify-between py-3.5 font-display text-xl tracking-tight transition-colors",
                    isActive ? "text-cyan font-semibold" : "text-white/90 hover:text-cyan font-medium"
                  )}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="font-mono text-[11px] uppercase tracking-wider text-cyan">
                      Active
                    </span>
                  )}
                </Link>
              </div>
            );
          })}
        </nav>
      </div>

      {/* Mobile Footer CTAs & Official Direct Contact Channels */}
      <div className="pt-8 border-t border-white/[0.08] space-y-5 pb-12 mt-8">
        <div className="space-y-3">
          <Link href="/contact" onClick={onClose} className="block w-full">
            <Button variant="primary" size="lg" fullWidth rightIcon={<ArrowRight className="w-4 h-4" />}>
              Start a Project
            </Button>
          </Link>
          <Link href="/contact" onClick={onClose} className="block w-full">
            <Button variant="secondary" size="md" fullWidth>
              Book a Consultation
            </Button>
          </Link>
        </div>

        {/* Official Verified Clickable Contact Details */}
        <div className="pt-4 border-t border-white/[0.06] space-y-2.5 text-xs font-mono text-secondary-text">
          <a
            href={site.contact.phoneLink}
            className="flex items-center gap-2 hover:text-cyan transition-colors"
          >
            <Phone className="w-3.5 h-3.5 text-cyan shrink-0" />
            <span>{site.contact.phoneDisplay}</span>
          </a>
          <a
            href={site.contact.emailLink}
            className="flex items-center gap-2 hover:text-cyan transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-cyan shrink-0" />
            <span>{site.contact.email}</span>
          </a>
          <a
            href={site.studio.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-2 hover:text-cyan transition-colors"
          >
            <MapPin className="w-3.5 h-3.5 text-cyan shrink-0 mt-0.5" />
            <span className="leading-tight">{site.studio.address}</span>
          </a>
        </div>

        {/* Official Social Channels with Symbols */}
        <div className="pt-3 border-t border-white/[0.06] flex items-center gap-3">
          {site.social
            .filter((s) => s.isVerified && s.href)
            .map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-full liquid-glass-subtle text-secondary-text hover:text-cyan hover:border-cyan/40 transition-colors border border-white/[0.10] flex items-center justify-center group"
                aria-label={`Talentwave Digital on ${item.label} (opens in new tab)`}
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
  );

  return createPortal(content, document.body);
};
