"use client";

import * as React from "react";
import { ArrowUpRight, Copy, Globe, Mail, MapPin, Phone, Send } from "lucide-react";
import {
  CORE_SERVICES_META,
  PORTFOLIO_CONTACT,
  PORTFOLIO_SOCIAL_LINKS,
} from "@/data/portfolio-meta";
import { ScrollReveal } from "@/components/scroll-reveal";
import { getSocialIcon } from "@/components/social-icons";
import {
  buildWhatsAppBriefMessage,
  buildWhatsAppUrl,
  cn,
} from "@/lib/utils";

interface ContactBriefSectionProps {
  onNotify: (message: string) => void;
}

function ContactBriefSectionComponent({ onNotify }: ContactBriefSectionProps) {
  const [brandName, setBrandName] = React.useState("");
  const [website, setWebsite] = React.useState("");
  const [selectedServices, setSelectedServices] = React.useState<string[]>([
    "SEO",
    "Web Development",
  ]);

  const toggleService = (serviceName: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceName)
        ? prev.filter((item) => item !== serviceName)
        : [...prev, serviceName]
    );
  };

  const briefMessage = buildWhatsAppBriefMessage({
    brandName,
    website,
    services: selectedServices,
  });

  const whatsappHref = buildWhatsAppUrl(briefMessage);

  const handleCopyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify(label);
    } catch {
      onNotify("Copy unavailable in this browser context.");
    }
  };

  return (
    <section
      id="contact"
      className="portfolio-section-opt relative z-20 w-full bg-[#08090B] py-16 sm:py-20 lg:py-24 overflow-hidden"
    >
      {/* Subtle Ambient Bottom Cyan Glow matching ProjectCta on main site */}
      <div
        className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 h-80 w-full max-w-6xl bg-[radial-gradient(ellipse_at_bottom,rgba(12,192,253,0.12)_0%,rgba(6,68,95,0.04)_45%,transparent_75%)]"
        aria-hidden="true"
      />

      <div className="container-fluid relative z-10">
        <ScrollReveal>
          <div className="flex flex-wrap items-center justify-between gap-4 pb-3 sm:pb-4">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-cyan shadow-[0_0_8px_#0CC0FD]" />
              <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                WORK WITH US
              </span>
            </div>

            <span className="font-mono text-xs text-tertiary-text tracking-widest">
              05 / START A PROJECT
            </span>
          </div>
        </ScrollReveal>

        <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12 items-start">
          {/* Left: Direct Channels & Official Socials */}
          <ScrollReveal delay={60} className="lg:col-span-5 space-y-6">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-primary-text sm:text-4xl lg:text-[2.75rem] leading-[1.08]">
                Ready to put your brand in our{" "}
                <span className="font-editorial italic font-normal text-cyan">
                  next showcase
                </span>
                ?
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-secondary-text sm:text-base">
                Reach out directly to{" "}
                <strong className="font-semibold text-primary-text">
                  TalentWave Digital
                </strong>{" "}
                via WhatsApp, email, or our main agency site—or craft a one-click
                project brief on the right.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              <a
                href={PORTFOLIO_CONTACT.mainWebsiteUrl}
                className="liquid-glass-3d flex items-center justify-between rounded-2xl p-4 focus-visible:outline-2 focus-visible:outline-cyan"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan/15 border border-cyan/25 text-cyan">
                    <Globe className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-tertiary-text">
                      Main Website
                    </p>
                    <p className="text-sm font-semibold text-primary-text">
                      {PORTFOLIO_CONTACT.mainWebsiteDisplay}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-cyan" aria-hidden="true" />
              </a>

              <a
                href={`https://wa.me/${PORTFOLIO_CONTACT.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="liquid-glass-3d flex items-center justify-between rounded-2xl p-4 focus-visible:outline-2 focus-visible:outline-cyan"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-tertiary-text">
                      WhatsApp / Direct
                    </p>
                    <p className="font-mono text-sm font-semibold text-primary-text">
                      {PORTFOLIO_CONTACT.phoneDisplay}
                    </p>
                  </div>
                </div>
                <ArrowUpRight
                  className="h-4 w-4 text-emerald-400"
                  aria-hidden="true"
                />
              </a>

              <div className="liquid-glass-3d flex items-center justify-between gap-3 rounded-2xl p-4 sm:col-span-2 lg:col-span-1">
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan/15 border border-cyan/25 text-cyan">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-tertiary-text">
                      Email
                    </p>
                    <a
                      href={`mailto:${PORTFOLIO_CONTACT.email}`}
                      className="block truncate font-mono text-sm font-semibold text-primary-text hover:text-cyan"
                    >
                      {PORTFOLIO_CONTACT.email}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(
                      PORTFOLIO_CONTACT.email,
                      "Email address copied to clipboard!"
                    )
                  }
                  className="shrink-0 cursor-pointer rounded-full border border-white/[0.12] liquid-glass-subtle px-3.5 py-1.5 text-xs font-mono font-semibold text-secondary-text transition hover:border-cyan hover:text-cyan focus-visible:outline-2 focus-visible:outline-cyan"
                >
                  Copy
                </button>
              </div>
            </div>

            {/* Studio Location & Official Social Channels */}
            <div className="liquid-glass-3d rounded-2xl p-5 space-y-4">
              <a
                href={PORTFOLIO_CONTACT.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-2.5 text-xs text-secondary-text hover:text-cyan transition-colors"
              >
                <MapPin
                  className="h-4 w-4 shrink-0 text-cyan mt-0.5"
                  aria-hidden="true"
                />
                <span className="leading-relaxed group-hover:underline underline-offset-2">
                  {PORTFOLIO_CONTACT.address}
                </span>
              </a>

              <div className="pt-3 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-tertiary-text">
                  OFFICIAL SOCIALS
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  {PORTFOLIO_SOCIAL_LINKS.map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-2 rounded-full liquid-glass-subtle border border-white/[0.12] px-3.5 py-1.5 text-xs font-mono text-secondary-text transition-all hover:border-cyan/45 hover:text-cyan focus-visible:outline-2 focus-visible:outline-cyan"
                      aria-label={`TalentWave Digital on ${item.label} (opens in new tab)`}
                    >
                      {getSocialIcon(
                        item.label,
                        "h-3.5 w-3.5 text-secondary-text group-hover:text-cyan transition-colors"
                      )}
                      <span>{item.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Right: Optimized Quick WhatsApp Brief Builder */}
          <ScrollReveal delay={140} className="lg:col-span-7">
            <div className="liquid-glass-3d rounded-3xl p-6 sm:p-8 overflow-hidden">
              <div
                className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-5">
                <div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-cyan block mb-1">
                    01 // PROJECT SCOPING
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-primary-text">
                    Quick Project Brief Builder
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-secondary-text">
                    Select the services you need and launch a pre-filled
                    WhatsApp inquiry.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan/15 border border-cyan/35 px-3 py-1 font-mono text-[11px] font-semibold text-cyan shrink-0">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan motion-safe:animate-pulse" />
                  Instant Reply
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="briefName"
                    className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-secondary-text"
                  >
                    Your Name / Brand
                  </label>
                  <input
                    id="briefName"
                    type="text"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="e.g. Royal Diamonds or John"
                    className="mt-1.5 w-full rounded-xl border border-white/[0.12] bg-[#08090B]/90 px-4 py-2.5 text-sm text-primary-text placeholder:text-tertiary-text focus:border-cyan focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="briefWebsite"
                    className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-secondary-text"
                  >
                    Website / Instagram (Optional)
                  </label>
                  <input
                    id="briefWebsite"
                    type="text"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="e.g. yourbrand.com"
                    className="mt-1.5 w-full rounded-xl border border-white/[0.12] bg-[#08090B]/90 px-4 py-2.5 text-sm text-primary-text placeholder:text-tertiary-text focus:border-cyan focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5">
                <span className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-secondary-text">
                  Services Needed
                </span>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {CORE_SERVICES_META.map((svc) => {
                    const selected = selectedServices.includes(svc.name);
                    return (
                      <button
                        key={svc.name}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleService(svc.name)}
                        className={cn(
                          "cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-cyan",
                          selected
                            ? "border-cyan bg-cyan/15 text-cyan"
                            : "border-white/[0.10] bg-[#08090B]/85 text-secondary-text hover:border-white/[0.22] hover:text-primary-text"
                        )}
                      >
                        {selected ? "✓ " : "+ "}
                        {svc.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-white/[0.08] bg-[#08090B]/85 p-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-tertiary-text">
                  Message Preview
                </p>
                <p
                  id="briefPreview"
                  className="mt-1.5 text-sm leading-relaxed text-secondary-text"
                >
                  {briefMessage}
                </p>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <a
                  id="sendWhatsAppBtn"
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-cyan px-6 py-3 font-display text-sm font-semibold text-canvas shadow-[0_0_24px_rgba(12,192,253,0.28)] transition hover:bg-cyan-hover focus-visible:outline-2 focus-visible:outline-cyan"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Send Brief on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(
                      briefMessage,
                      "Project brief copied to clipboard!"
                    )
                  }
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border border-white/[0.12] bg-surface px-5 py-3 font-display text-sm font-semibold text-primary-text transition hover:border-cyan hover:text-cyan focus-visible:outline-2 focus-visible:outline-cyan"
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy Brief</span>
                </button>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}

export const ContactBriefSection = React.memo(ContactBriefSectionComponent);
