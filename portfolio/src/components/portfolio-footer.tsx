import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { PORTFOLIO_CONTACT, PORTFOLIO_SOCIAL_LINKS } from "@/data/portfolio-meta";
import { getSocialIcon } from "@/components/social-icons";

const MAIN_SITE_NAV = [
  { label: "Home", href: "https://talentwavedigital.com" },
  { label: "About Us", href: "https://talentwavedigital.com/about" },
  { label: "Services", href: "https://talentwavedigital.com/services" },
  { label: "Blog", href: "https://talentwavedigital.com/blog" },
  { label: "Contact Us", href: "https://talentwavedigital.com/contact" },
] as const;

const PORTFOLIO_ANCHORS = [
  { label: "Featured Work", href: "#portfolio" },
  { label: "Service Analytics", href: "#analytics" },
  { label: "Core Capabilities", href: "#services" },
  { label: "Growth Tracks", href: "#tracks" },
  { label: "Start a Project", href: "#contact" },
] as const;

export function PortfolioFooter() {
  return (
    <footer className="w-full bg-[#08090B] border-t border-white/[0.08] pt-16 pb-12 overflow-hidden">
      <div className="container-fluid">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12 pb-12 border-b border-white/[0.08]">
          {/* Col 1: Brand & Verified Contact + Socials */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <a
                href="#top"
                className="group inline-flex items-center hover:opacity-90 transition-opacity"
                aria-label="Back to top of TalentWave Digital Portfolio"
              >
                <img
                  src="/assets/main-logo.png"
                  alt="TalentWave Digital Logo"
                  width={72}
                  height={42}
                  className="h-10 sm:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </a>
              <p className="font-body text-sm text-secondary-text mt-3 max-w-md leading-relaxed">
                TalentWave Digital combines strategy, marketing, creativity and
                technology across India and Australia—delivering SEO, web
                engineering, Google Ads, and AI Jewellery creative.
              </p>
            </div>

            <div className="space-y-2.5 text-xs sm:text-[13px] text-secondary-text">
              <div>
                <a
                  href={PORTFOLIO_CONTACT.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-start gap-2.5 hover:text-cyan transition-colors"
                >
                  <MapPin className="w-4 h-4 text-cyan shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="group-hover:underline underline-offset-2">
                    {PORTFOLIO_CONTACT.address}
                  </span>
                </a>
              </div>
              <div className="flex flex-wrap items-center gap-6 pt-1">
                <a
                  href={PORTFOLIO_CONTACT.phoneLink}
                  className="inline-flex items-center gap-2 font-mono hover:text-cyan transition-colors"
                >
                  <Phone className="w-4 h-4 text-cyan shrink-0" aria-hidden="true" />
                  <span>{PORTFOLIO_CONTACT.phoneDisplay}</span>
                </a>
                <a
                  href={`mailto:${PORTFOLIO_CONTACT.email}`}
                  className="inline-flex items-center gap-2 font-mono hover:text-cyan transition-colors"
                >
                  <Mail className="w-4 h-4 text-cyan shrink-0" aria-hidden="true" />
                  <span>{PORTFOLIO_CONTACT.email}</span>
                </a>
              </div>
            </div>

            <div className="pt-3 border-t border-white/[0.08] space-y-2.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-secondary-text block font-medium">
                OFFICIAL SOCIALS
              </span>
              <div className="flex items-center gap-3">
                {PORTFOLIO_SOCIAL_LINKS.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-full liquid-glass-subtle text-secondary-text hover:text-cyan hover:border-cyan/40 hover:scale-110 transition-all border border-white/[0.10] flex items-center justify-center group"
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

          {/* Col 2: Portfolio Navigation */}
          <div className="lg:col-span-3 space-y-4">
            <span className="font-mono text-xs text-cyan uppercase tracking-wider block border-b border-white/[0.08] pb-2 font-semibold">
              01 / Showcase
            </span>
            <ul className="space-y-3">
              {PORTFOLIO_ANCHORS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="font-body text-xs sm:text-[13px] text-secondary-text hover:text-primary-text transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Main Agency Website */}
          <div className="lg:col-span-3 space-y-4">
            <span className="font-mono text-xs text-cyan uppercase tracking-wider block border-b border-white/[0.08] pb-2 font-semibold">
              02 / Main Website
            </span>
            <ul className="space-y-3">
              {MAIN_SITE_NAV.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="inline-flex items-center gap-1 font-body text-xs sm:text-[13px] text-secondary-text hover:text-primary-text transition-colors"
                  >
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Social Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-secondary-text">
          <div className="font-mono text-[11px] sm:text-xs">
            © 2026 TALENTWAVE DIGITAL. All rights reserved.
          </div>

          <div className="flex items-center gap-4">
            {PORTFOLIO_SOCIAL_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-cyan transition-colors"
              >
                {getSocialIcon(item.label, "w-3.5 h-3.5 opacity-80")}
                <span>{item.label}</span>
                <ArrowUpRight className="w-3 h-3 opacity-60" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
