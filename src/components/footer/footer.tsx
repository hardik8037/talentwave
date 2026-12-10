import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Mail, Phone, MapPin } from "lucide-react";
import { siteConfig } from "@/config/site";
import {
  FOOTER_NAVIGATION,
  SERVICE_CATEGORIES,
  type ServiceCategory,
} from "@/data/navigation";
import type { CmsMappedSiteConfig } from "@/lib/cms";
import { StudioClock } from "@/components/footer/studio-clock";
import { getSocialIcon } from "@/components/ui/social-icons";

interface FooterProps {
  serviceCategories?: ServiceCategory[];
  site?: CmsMappedSiteConfig;
}

export const Footer: React.FC<FooterProps> = ({
  serviceCategories = SERVICE_CATEGORIES,
  site,
}) => {
  const currentYear = new Date().getFullYear();
  const activeSite = site ?? siteConfig;
  const verifiedSocialLinks = activeSite.social.filter(
    (s) => s.isVerified && Boolean(s.href)
  );
  const logoSrc = site?.logoUrl ?? "/images/logo.png";
  const logoAlt = site?.logoAlt ?? `${activeSite.name} Logo`;
  const isRemoteLogo =
    logoSrc.startsWith("http://") || logoSrc.startsWith("https://");
  const growthItems = serviceCategories[0]?.items ?? [];
  const creativeAndTechItems = [
    ...(serviceCategories[1]?.items ?? []),
    ...(serviceCategories[2]?.items ?? []),
  ];

  return (
    <footer className="content-deferred w-full bg-[#08090B] border-t border-white/[0.08] pt-16 sm:pt-20 pb-12 overflow-hidden">
      {/* Full-Width Edge-to-Edge Container with Generous Padding */}
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 max-w-[1920px] mx-auto">
        {/* Main Footer Directory Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12 pb-12 sm:pb-16 border-b border-white/[0.08]">
          {/* Col 1: Studio Identity & Official Contact Details (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <Link
                href="/"
                className="group inline-flex items-center text-primary-text hover:opacity-90 transition-opacity"
                aria-label="Talentwave Digital Home"
              >
                {/* Official Logo Symbol — Only Show Logo */}
                <div className="relative shrink-0 flex items-center justify-center">
                  <Image
                    src={logoSrc}
                    alt={logoAlt}
                    width={72}
                    height={42}
                    unoptimized={isRemoteLogo}
                    className="w-auto h-10 sm:h-12 object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              </Link>

              <p className="font-body text-sm text-secondary-text mt-3 max-w-md leading-relaxed">
                {activeSite.description}
              </p>
            </div>

            {/* Official Clickable Contact Details */}
            <div className="space-y-3.5 pt-2">
              {/* Studio Address — Clickable Google Maps Link */}
              <div>
                <a
                  href={activeSite.studio.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-start gap-3 text-xs sm:text-[13px] text-secondary-text hover:text-cyan transition-colors leading-relaxed"
                  aria-label={`Agency Office: ${activeSite.studio.address} (Opens Google Maps in new tab)`}
                >
                  <MapPin className="w-4 h-4 text-cyan shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                  <span className="group-hover:underline underline-offset-2">
                    {activeSite.studio.address}
                  </span>
                </a>
              </div>

              {/* Studio Phone — Clickable tel: link */}
              <div>
                <a
                  href={activeSite.contact.phoneLink}
                  className="group inline-flex items-center gap-3 text-xs sm:text-[13px] font-mono text-secondary-text hover:text-cyan transition-colors"
                  aria-label={`Call ${activeSite.name} at ${activeSite.contact.phoneDisplay}`}
                >
                  <Phone className="w-4 h-4 text-cyan shrink-0 group-hover:scale-110 transition-transform" />
                  <span className="font-medium group-hover:underline underline-offset-2">
                    {activeSite.contact.phoneDisplay}
                  </span>
                </a>
              </div>

              {/* Studio Email — Clickable mailto: link */}
              <div>
                <a
                  href={activeSite.contact.emailLink}
                  className="group inline-flex items-center gap-3 text-xs sm:text-[13px] font-mono text-secondary-text hover:text-cyan transition-colors"
                  aria-label={`Email ${activeSite.name} at ${activeSite.contact.email}`}
                >
                  <Mail className="w-4 h-4 text-cyan shrink-0 group-hover:scale-110 transition-transform" />
                  <span className="group-hover:underline underline-offset-2">
                    {activeSite.contact.email}
                  </span>
                </a>
              </div>

              {/* IST Studio Operations Clock */}
              <div className="pt-2">
                <StudioClock
                  timezone={activeSite.studio.timezone}
                  timezoneLabel={activeSite.studio.timezoneLabel}
                />
              </div>

              {/* Official Social Channels with Symbols (Below Studio IST) */}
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
                      className="p-2.5 rounded-full liquid-glass-subtle text-secondary-text hover:text-cyan hover:border-cyan/40 hover:scale-110 transition-all border border-white/[0.10] flex items-center justify-center group"
                      aria-label={`Talentwave Digital on ${item.label} (opens in new tab)`}
                    >
                      {getSocialIcon(item.label, "w-4 h-4 text-secondary-text group-hover:text-cyan transition-colors")}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {site?.navigation?.footerColumns && site.navigation.footerColumns.length > 0 ? (
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-8">
              {site.navigation.footerColumns.map((column, idx) => (
                <div key={`${column.heading}-${idx}`} className="space-y-4">
                  <span className="font-mono text-xs text-cyan uppercase tracking-wider block border-b border-white/[0.08] pb-2 font-semibold">
                    {/^\d{2}\s*\//.test(column.heading)
                      ? column.heading
                      : `0${idx + 1} / ${column.heading}`}
                  </span>
                  <ul className="space-y-3">
                    {column.links.map((item) => (
                      <li key={`${item.label}-${item.href}`}>
                        {item.external ? (
                          <a
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-body text-xs sm:text-[13px] text-secondary-text hover:text-primary-text transition-colors"
                          >
                            {item.label}
                          </a>
                        ) : (
                          <Link
                            href={item.href}
                            className="font-body text-xs sm:text-[13px] text-secondary-text hover:text-primary-text transition-colors"
                          >
                            {item.label}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Col 2: Core Agency Navigation (2 Cols) */}
              <div className="lg:col-span-2 space-y-4">
                <span className="font-mono text-xs text-cyan uppercase tracking-wider block border-b border-white/[0.08] pb-2 font-semibold">
                  01 / Agency
                </span>
                <ul className="space-y-3">
                  {FOOTER_NAVIGATION.company.map((item) => (
                    <li key={item.href}>
                      {"external" in item && item.external ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-body text-xs sm:text-[13px] text-secondary-text hover:text-primary-text transition-colors"
                        >
                          {item.label}
                        </a>
                      ) : (
                        <Link
                          href={item.href}
                          className="font-body text-xs sm:text-[13px] text-secondary-text hover:text-primary-text transition-colors"
                        >
                          {item.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Col 3: Practice: Growth & Performance (2 Cols) */}
              <div className="lg:col-span-2 space-y-4">
                <span className="font-mono text-xs text-cyan uppercase tracking-wider block border-b border-white/[0.08] pb-2 font-semibold">
                  02 / Growth
                </span>
                <ul className="space-y-3">
                  {growthItems.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="font-body text-xs sm:text-[13px] text-secondary-text hover:text-primary-text transition-colors"
                      >
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Col 4: Practice: Creative & Automation (3 Cols) */}
              <div className="lg:col-span-3 space-y-4">
                <span className="font-mono text-xs text-cyan uppercase tracking-wider block border-b border-white/[0.08] pb-2 font-semibold">
                  03 / Creative & Tech
                </span>
                <ul className="space-y-3">
                  {creativeAndTechItems.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="font-body text-xs sm:text-[13px] text-secondary-text hover:text-primary-text transition-colors"
                      >
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>



        {/* Bottom Bar: Copyright, Legal & Social */}
        <div className="pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-secondary-text">
          <div className="font-mono text-[11px] sm:text-xs">
            {site?.footerText ?? `© ${currentYear} ${activeSite.name.toUpperCase()}. All rights reserved.`}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6">
            {activeSite.legal.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:text-primary-text transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4">
            {verifiedSocialLinks.length > 0 ? (
              verifiedSocialLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-cyan transition-colors"
                  aria-label={item.label}
                >
                  {getSocialIcon(item.label, "w-3.5 h-3.5 opacity-80")}
                  <span>{item.label}</span>
                  <ArrowUpRight className="w-3 h-3 opacity-60" />
                </a>
              ))
            ) : (
              <span className="font-mono text-[11px] text-tertiary-text">
                [ Social Profiles: Pending Owner Provision ]
              </span>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};
