"use client";

import * as React from "react";
import {
  Mail,
  Phone,
  MapPin,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Send,
  Loader2,
  Sparkles,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { StudioClock } from "@/components/footer/studio-clock";
import { LiquidGlassPanel } from "@/components/ui/liquid-glass";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { getSocialIcon } from "@/components/ui/social-icons";
import { cn } from "@/lib/utils";
import { getPublicInquiryEndpoint } from "@/lib/cms/config";
import type { CmsMappedSiteConfig, CmsPageBlockByType } from "@/lib/cms";

const SERVICES_OPTIONS = [
  "Performance Marketing",
  "Google Ads",
  "Meta Ads",
  "SEO & Search Growth",
  "Web Development",
  "Branding & Identity",
  "Content Marketing",
  "Video Marketing",
  "AI & Workflow Automation",
  "Email & WhatsApp Marketing",
  "Social Media Marketing",
  "Not Sure Yet",
];

const BUDGET_OPTIONS = [
  "Under ₹25,000",
  "₹25,000–₹50,000",
  "₹50,000–₹1,00,000",
  "₹1,00,000–₹3,00,000",
  "₹3,00,000+",
  "Prefer to discuss",
];

interface FormErrors {
  name?: string;
  phone?: string;
  email?: string;
  message?: string;
}

export interface ContactFormState {
  name: string;
  phone: string;
  email: string;
  company: string;
  service: string;
  budget: string;
  message: string;
  honeypot: string;
}

export interface ContactFormSectionProps {
  inquiryEndpointUrl?: string;
  section?: CmsPageBlockByType<"contactFormSection">;
  site?: CmsMappedSiteConfig;
}

/**
 * Maps public contact form fields into the strict Payload CMS `/api/inquiries` contract.
 */
export function buildCmsInquiryPayload(formData: ContactFormState): Record<string, string | undefined> {
  const name = formData.name.trim();
  const phone = formData.phone.trim();
  const email = formData.email.trim();
  const company = formData.company.trim();
  const service = formData.service.trim();
  const budget = formData.budget.trim();
  const message = formData.message.trim();
  const subject = service
    ? `${service} Inquiry — ${name}`.slice(0, 160)
    : `Project Inquiry — ${name}`.slice(0, 160);

  return {
    name,
    phone,
    ...(email ? { email } : {}),
    ...(company ? { company } : {}),
    ...(service ? { service } : {}),
    ...(budget ? { budget } : {}),
    subject,
    message,
    sourcePage: "/contact",
    honeypot: formData.honeypot,
  };
}

/**
 * Extracts a safe user-facing error message and optional field errors from Payload API responses.
 */
export function extractCmsInquiryError(
  status: number,
  result: unknown
): { message: string; fieldErrors?: FormErrors } {
  if (status === 429) {
    return {
      message: "Too many inquiries submitted recently. Please wait a few minutes or email us directly.",
    };
  }

  if (result && typeof result === "object") {
    const record = result as {
      message?: unknown;
      errors?: unknown;
    };

    if (Array.isArray(record.errors)) {
      const firstMessage = record.errors
        .map((item) =>
          item && typeof item === "object" && typeof (item as { message?: unknown }).message === "string"
            ? (item as { message: string }).message
            : null
        )
        .find((msg): msg is string => Boolean(msg));

      if (firstMessage) {
        return { message: firstMessage };
      }
    }

    if (record.errors && typeof record.errors === "object" && !Array.isArray(record.errors)) {
      return {
        message:
          typeof record.message === "string" && record.message.trim().length > 0
            ? record.message
            : "Please check your inquiry details and try again.",
        fieldErrors: record.errors as FormErrors,
      };
    }

    if (typeof record.message === "string" && record.message.trim().length > 0) {
      return { message: record.message };
    }
  }

  return {
    message: "Unable to send inquiry at this moment. Please email us directly.",
  };
}

export const ContactFormSection: React.FC<ContactFormSectionProps> = ({
  inquiryEndpointUrl,
  section,
  site,
}) => {
  const activeSite = site ?? siteConfig;
  const serviceOptions =
    section?.serviceOptions && section.serviceOptions.length > 0
      ? section.serviceOptions.map((o) => o.label).filter(Boolean)
      : SERVICES_OPTIONS;
  const budgetOptions =
    section?.budgetOptions && section.budgetOptions.length > 0
      ? section.budgetOptions.map((o) => o.label).filter(Boolean)
      : BUDGET_OPTIONS;
  const formHeading = section?.formTitle?.trim() || "TELL US ABOUT YOUR PROJECT.";
  const submitButtonLabel = section?.submitButtonLabel?.trim() || "SEND INQUIRY";
  const formFootnote =
    section?.formSubtitle?.trim() ||
    "Protected by client confidentiality · Direct response without automated bot delays";
  const successHeading =
    section?.successHeading?.trim() || "Inquiry Received & Logged";
  const sectionCustomHeading = section?.heading?.trim();
  const sectionDescription =
    section?.description?.trim() ||
    "Every good collaboration starts with a conversation. Share a little about your goals and we'll take it from there.";
  const showStudioDetails = section?.showStudioDetails !== false;

  const [copied, setCopied] = React.useState(false);

  // Form State
  const [formData, setFormData] = React.useState<ContactFormState>({
    name: "",
    phone: "",
    email: "",
    company: "",
    service: "",
    budget: budgetOptions[budgetOptions.length - 1] ?? "Prefer to discuss",
    message: "",
    honeypot: "",
  });

  const [errors, setErrors] = React.useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const isSubmittingRef = React.useRef(false);
  const [submitStatus, setSubmitStatus] = React.useState<"idle" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = React.useState("");

  const handleCopyEmail = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(activeSite.contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    // 1. Full Name: Mandatory
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      newErrors.name = "Full name is required (minimum 2 characters).";
    }

    // 2. Phone Number: MANDATORY
    const rawPhone = formData.phone.trim();
    const cleanedPhone = rawPhone.replace(/[\s\-().]/g, "");
    if (!rawPhone) {
      newErrors.phone = "Phone number is required.";
    } else if (
      cleanedPhone.length < 7 ||
      cleanedPhone.length > 16 ||
      !/^\+?[0-9]+$/.test(cleanedPhone)
    ) {
      newErrors.phone = "Please provide a valid phone number (e.g. +91 98765 43210).";
    }

    // 3. Work Email: OPTIONAL (only check format if provided)
    const rawEmail = formData.email.trim();
    if (rawEmail.length > 0) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(rawEmail)) {
        newErrors.email = "Please provide a valid work email address format.";
      }
    }

    // 4. Project Details: Mandatory
    if (!formData.message.trim() || formData.message.trim().length < 10) {
      newErrors.message = "Please share details about your project (minimum 10 characters).";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmittingRef.current) {
      return;
    }

    if (!validate()) {
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setSubmitStatus("idle");
    setStatusMessage("");

    try {
      const endpointUrl = getPublicInquiryEndpoint(inquiryEndpointUrl);
      const response = await fetch(endpointUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(buildCmsInquiryPayload(formData)),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        const parsedError = extractCmsInquiryError(response.status, result);
        setSubmitStatus("error");
        setStatusMessage(parsedError.message);
        if (parsedError.fieldErrors) {
          setErrors(parsedError.fieldErrors);
        }
      } else {
        setSubmitStatus("success");
        setStatusMessage(
          "Thank you! Your project inquiry has been received. Our team will review your objectives and connect with you."
        );
      }
    } catch {
      setSubmitStatus("error");
      setStatusMessage(
        "A network connection error occurred. Please verify your internet connection or email us directly."
      );
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setFormData({
      name: "",
      phone: "",
      email: "",
      company: "",
      service: "",
      budget: "Prefer to discuss",
      message: "",
      honeypot: "",
    });
    setErrors({});
    setSubmitStatus("idle");
    setStatusMessage("");
  };

  return (
    <section
      id="inquiry-form"
      aria-labelledby="inquiry-form-heading"
      className="relative z-20 w-full bg-[#08090B] py-16 sm:py-24 border-b border-border-subtle/40 overflow-hidden"
    >
      <div className="container-fluid">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* LEFT COLUMN: Verified Contact Details & Agency Coordinates (5 Cols) */}
          <div className="lg:col-span-5 space-y-8">
            <ScrollReveal direction="up" duration={600}>
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan" />
                  <span className="font-mono text-xs uppercase tracking-widest text-cyan font-semibold">
                    DIRECT ENGAGEMENT
                  </span>
                </div>

                <h2
                  id="inquiry-form-heading"
                  className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-primary-text leading-tight"
                >
                  {!sectionCustomHeading ||
                  sectionCustomHeading === "START A conversation." ? (
                    <>
                      START A{" "}
                      <span className="font-editorial italic font-normal text-cyan">
                        conversation
                      </span>
                      .
                    </>
                  ) : (
                    sectionCustomHeading
                  )}
                </h2>

                <p className="font-body text-secondary-text text-base leading-relaxed">
                  {sectionDescription}
                </p>
              </div>
            </ScrollReveal>

            {/* Studio Coordinates & Contact Card */}
            {showStudioDetails ? (
            <ScrollReveal direction="up" duration={700} delay={100}>
              <div className="p-6 sm:p-8 rounded-2xl bg-surface/40 border border-white/[0.06] space-y-6">
                {/* Status Indicator */}
                <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
                  <div className="space-y-0.5">
                    <span className="font-mono text-[10px] text-tertiary-text uppercase tracking-widest block">
                      INTAKE STATUS
                    </span>
                    <span className="font-mono text-xs text-cyan font-semibold">
                      {activeSite.availability.intakeNotice}
                    </span>
                  </div>
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan animate-pulse" />
                </div>

                {/* Direct Contact Details: Email, Phone, Address */}
                <div className="space-y-3">
                  <span className="font-mono text-[10px] text-tertiary-text uppercase tracking-widest block">
                    OFFICIAL DIRECT CHANNELS
                  </span>

                  {/* Direct Email with Copy Action */}
                  <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-canvas/80 border border-white/[0.06]">
                    <a
                      href={activeSite.contact.emailLink}
                      className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono text-primary-text hover:text-cyan transition-colors truncate"
                      aria-label={`Email ${activeSite.name} at ${activeSite.contact.email}`}
                    >
                      <Mail className="w-4 h-4 text-cyan shrink-0" />
                      <span className="truncate">{activeSite.contact.email}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address to clipboard"
                      className="p-1.5 rounded-md hover:bg-white/[0.08] text-secondary-text hover:text-primary-text transition-colors cursor-pointer shrink-0"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-cyan" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {copied && (
                    <span className="font-mono text-[10px] text-cyan block pt-0.5 animate-in fade-in">
                      ✓ Email copied to clipboard
                    </span>
                  )}

                  {/* Direct Phone Number (Clickable tel: link) */}
                  <div className="p-3 rounded-xl bg-canvas/80 border border-white/[0.06]">
                    <a
                      href={activeSite.contact.phoneLink}
                      className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono text-primary-text hover:text-cyan transition-colors"
                      aria-label={`Call ${activeSite.name} at ${activeSite.contact.phoneDisplay}`}
                    >
                      <Phone className="w-4 h-4 text-cyan shrink-0" />
                      <span className="font-medium">{activeSite.contact.phoneDisplay}</span>
                    </a>
                  </div>

                  {/* Physical Studio Address (Clickable Google Maps link) */}
                  <div className="p-3 rounded-xl bg-canvas/80 border border-white/[0.06]">
                    <a
                      href={activeSite.studio.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-start gap-2.5 text-xs text-secondary-text hover:text-cyan transition-colors leading-relaxed"
                      aria-label={`Office Location: ${activeSite.studio.address} (Opens Google Maps in new tab)`}
                    >
                      <MapPin className="w-4 h-4 text-cyan shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                      <span className="group-hover:underline underline-offset-2">
                        {activeSite.studio.address}
                      </span>
                    </a>
                  </div>
                </div>

                {/* Live Timezone Clock */}
                <div className="space-y-2 pt-2 border-t border-white/[0.06]">
                  <div className="space-y-1">
                    <span className="font-mono text-[10px] text-tertiary-text uppercase tracking-widest block">
                      AGENCY OPERATIONS
                    </span>
                  </div>
                  <StudioClock />
                </div>

                {/* Book a Consultation Link */}
                <div className="pt-2 border-t border-white/[0.06]">
                  <a
                    href="#inquiry-form"
                    className="inline-flex items-center gap-2 text-xs font-mono text-cyan hover:underline"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Prefer a scheduled call? Request via inquiry form below</span>
                  </a>
                </div>

                {/* Official Social Channels with Symbols */}
                <div className="pt-3 border-t border-white/[0.06] space-y-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-secondary-text block font-medium">
                    FOLLOW TALENTWAVE
                  </span>
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    {activeSite.social
                      .filter((s) => s.isVerified && s.href)
                      .map((item) => (
                        <a
                          key={item.label}
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full liquid-glass-subtle text-xs font-mono text-secondary-text hover:text-cyan hover:border-cyan/40 transition-all border border-white/[0.10] group"
                          aria-label={`Talentwave Digital on ${item.label} (opens in new tab)`}
                        >
                          {getSocialIcon(
                            item.label,
                            "w-3.5 h-3.5 text-secondary-text group-hover:text-cyan transition-colors"
                          )}
                          <span>{item.label}</span>
                        </a>
                      ))}
                  </div>
                </div>
              </div>
            </ScrollReveal>
            ) : null}
          </div>

          {/* RIGHT COLUMN: Interactive Contact Form (7 Cols) */}
          <div className="lg:col-span-7">
            <ScrollReveal direction="up" duration={750} delay={150}>
              <LiquidGlassPanel
                variant="premium"
                glow={true}
                intensity="medium"
                className="p-6 sm:p-10 rounded-2xl sm:rounded-3xl border border-white/[0.12] bg-[#0A0D12]/95"
              >
                {/* Form Header */}
                <div className="space-y-1 pb-6 border-b border-white/[0.08] mb-6">
                  <div className="flex items-center gap-2 font-mono text-xs text-cyan">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>PROJECT INQUIRY SPECIFICATION</span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-primary-text">
                    {formHeading}
                  </h3>
                </div>

                {/* SUCCESS STATE */}
                {submitStatus === "success" ? (
                  <div className="space-y-6 py-6 text-center animate-in fade-in duration-300">
                    <div className="w-14 h-14 rounded-2xl bg-cyan/15 border border-cyan/35 flex items-center justify-center text-cyan mx-auto shadow-[0_0_24px_rgba(12,192,253,0.3)]">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>

                    <div className="space-y-2 max-w-md mx-auto">
                      <h4 className="font-display text-xl font-bold text-primary-text">
                        {successHeading}
                      </h4>
                      <p className="font-body text-sm text-secondary-text leading-relaxed">
                        {statusMessage ||
                          section?.successMessage?.trim() ||
                          `Thank you, ${formData.name}! We've received your inquiry. Our team will review your project details and reach out to your phone (${formData.phone}) within 24 business hours.`}
                      </p>
                    </div>

                    {/* Summary of submitted details */}
                    <div className="p-4 rounded-xl bg-surface/60 border border-white/[0.06] max-w-md mx-auto text-left text-xs font-mono space-y-2">
                      <div className="text-secondary-text pb-1 border-b border-white/[0.06] flex items-center justify-between">
                        <span className="text-cyan font-semibold">SUBMITTED DETAILS</span>
                        <span className="text-[10px] text-tertiary-text">STATUS // VERIFIED</span>
                      </div>
                      <div className="flex justify-between py-0.5">
                        <span className="text-tertiary-text">Phone:</span>
                        <span className="text-primary-text font-medium">{formData.phone}</span>
                      </div>
                      {formData.email && (
                        <div className="flex justify-between py-0.5">
                          <span className="text-tertiary-text">Email:</span>
                          <span className="text-primary-text">{formData.email}</span>
                        </div>
                      )}
                      <div className="flex justify-between py-0.5">
                        <span className="text-tertiary-text">Service:</span>
                        <span className="text-primary-text">{formData.service || "General Inquiry"}</span>
                      </div>
                      <div className="flex justify-between py-0.5">
                        <span className="text-tertiary-text">Budget:</span>
                        <span className="text-primary-text">{formData.budget}</span>
                      </div>
                    </div>

                    {/* Direct Mailto Backup Action */}
                    <div className="p-4 rounded-xl bg-surface/40 border border-white/[0.06] max-w-md mx-auto space-y-2 text-xs font-mono text-tertiary-text">
                      <p>
                        Need immediate assistance? You can also reach our leadership team directly via email:
                      </p>
                      <a
                        href={`mailto:${activeSite.contact.email}?subject=Inquiry from ${encodeURIComponent(formData.name)}&body=${encodeURIComponent(formData.message)}`}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan/10 hover:bg-cyan/20 border border-cyan/30 text-cyan font-semibold transition-colors mt-2"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>{activeSite.contact.email}</span>
                      </a>
                    </div>

                    <div className="pt-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="md"
                        onClick={handleResetForm}
                      >
                        Send Another Inquiry
                      </Button>
                    </div>
                  </div>
                ) : (
                  /* THE FORM */
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    {/* Bot Honeypot field (hidden from assistive tech and humans) */}
                    <div className="sr-only" aria-hidden="true">
                      <label htmlFor="website-field">Do not fill this field</label>
                      <input
                        id="website-field"
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={formData.honeypot}
                        onChange={(e) =>
                          setFormData({ ...formData, honeypot: e.target.value })
                        }
                      />
                    </div>

                    {/* Server Error Alert Banner */}
                    {submitStatus === "error" && (
                      <div
                        role="alert"
                        className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-200 text-xs font-mono flex items-start gap-3 animate-in fade-in"
                      >
                        <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <span className="font-semibold block">Submission Error</span>
                          <span>{statusMessage}</span>
                        </div>
                      </div>
                    )}

                    {/* Row 1: Full Name & Phone Number (Both Mandatory) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="full-name"
                          className="font-mono text-xs text-secondary-text font-medium flex items-center justify-between"
                        >
                          <span>
                            Full Name <span className="text-cyan">*</span>
                          </span>
                        </label>
                        <input
                          id="full-name"
                          type="text"
                          required
                          placeholder="e.g. Elena Rostova"
                          value={formData.name}
                          onChange={(e) => {
                            setFormData({ ...formData, name: e.target.value });
                            if (errors.name) setErrors({ ...errors, name: undefined });
                          }}
                          className={cn(
                            "w-full px-4 py-2.5 rounded-xl bg-canvas/70 border text-sm font-body text-primary-text placeholder:text-tertiary-text/60 focus:outline-hidden transition-all",
                            errors.name
                              ? "border-red-500/60 focus:border-red-400 focus:ring-1 focus:ring-red-400/20"
                              : "border-white/[0.08] hover:border-white/[0.15] focus:border-cyan/50 focus:ring-1 focus:ring-cyan/20"
                          )}
                        />
                        {errors.name && (
                          <span className="font-mono text-[11px] text-red-400 block pt-0.5">
                            {errors.name}
                          </span>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="phone-number"
                          className="font-mono text-xs text-secondary-text font-medium flex items-center justify-between"
                        >
                          <span>
                            Phone Number <span className="text-cyan">*</span>
                          </span>
                        </label>
                        <input
                          id="phone-number"
                          type="tel"
                          required
                          placeholder="e.g. +91 98765 43210"
                          value={formData.phone}
                          onChange={(e) => {
                            setFormData({ ...formData, phone: e.target.value });
                            if (errors.phone) setErrors({ ...errors, phone: undefined });
                          }}
                          className={cn(
                            "w-full px-4 py-2.5 rounded-xl bg-canvas/70 border text-sm font-body text-primary-text placeholder:text-tertiary-text/60 focus:outline-hidden transition-all",
                            errors.phone
                              ? "border-red-500/60 focus:border-red-400 focus:ring-1 focus:ring-red-400/20"
                              : "border-white/[0.08] hover:border-white/[0.15] focus:border-cyan/50 focus:ring-1 focus:ring-cyan/20"
                          )}
                        />
                        {errors.phone && (
                          <span className="font-mono text-[11px] text-red-400 block pt-0.5">
                            {errors.phone}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Row 2: Company / Brand & Work Email (Both Optional) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="company-name"
                          className="font-mono text-xs text-secondary-text font-medium"
                        >
                          Company / Brand <span className="text-tertiary-text font-normal">(Optional)</span>
                        </label>
                        <input
                          id="company-name"
                          type="text"
                          placeholder="e.g. Northstar Dynamics"
                          value={formData.company}
                          onChange={(e) =>
                            setFormData({ ...formData, company: e.target.value })
                          }
                          className="w-full px-4 py-2.5 rounded-xl bg-canvas/70 border border-white/[0.08] hover:border-white/[0.15] text-sm font-body text-primary-text placeholder:text-tertiary-text/60 focus:outline-hidden focus:border-cyan/50 focus:ring-1 focus:ring-cyan/20 transition-all"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="work-email"
                          className="font-mono text-xs text-secondary-text font-medium flex items-center justify-between"
                        >
                          <span>
                            Work Email <span className="text-tertiary-text font-normal">(Optional)</span>
                          </span>
                        </label>
                        <input
                          id="work-email"
                          type="email"
                          placeholder="e.g. elena@company.com"
                          value={formData.email}
                          onChange={(e) => {
                            setFormData({ ...formData, email: e.target.value });
                            if (errors.email) setErrors({ ...errors, email: undefined });
                          }}
                          className={cn(
                            "w-full px-4 py-2.5 rounded-xl bg-canvas/70 border text-sm font-body text-primary-text placeholder:text-tertiary-text/60 focus:outline-hidden transition-all",
                            errors.email
                              ? "border-red-500/60 focus:border-red-400 focus:ring-1 focus:ring-red-400/20"
                              : "border-white/[0.08] hover:border-white/[0.15] focus:border-cyan/50 focus:ring-1 focus:ring-cyan/20"
                          )}
                        />
                        {errors.email && (
                          <span className="font-mono text-[11px] text-red-400 block pt-0.5">
                            {errors.email}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Row 3: Service Interested In & Approximate Budget */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="service-select"
                          className="font-mono text-xs text-secondary-text font-medium"
                        >
                          Service Interested In
                        </label>
                        <select
                          id="service-select"
                          value={formData.service}
                          onChange={(e) =>
                            setFormData({ ...formData, service: e.target.value })
                          }
                          className={cn(
                            "w-full px-4 py-2.5 rounded-xl bg-canvas/90 border border-white/[0.08] hover:border-white/[0.15] text-sm font-body focus:outline-hidden focus:border-cyan/50 focus:ring-1 focus:ring-cyan/20 transition-all cursor-pointer",
                            formData.service ? "text-primary-text" : "text-tertiary-text/75"
                          )}
                        >
                          <option value="" disabled className="bg-[#0A0D12] text-tertiary-text">
                            Select a service...
                          </option>
                          {serviceOptions.map((srv) => (
                            <option key={srv} value={srv} className="bg-[#0A0D12] text-primary-text">
                              {srv}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="budget-select"
                          className="font-mono text-xs text-secondary-text font-medium"
                        >
                          Approximate Budget <span className="text-tertiary-text font-normal">(Optional)</span>
                        </label>
                        <select
                          id="budget-select"
                          value={formData.budget}
                          onChange={(e) =>
                            setFormData({ ...formData, budget: e.target.value })
                          }
                          className="w-full px-4 py-2.5 rounded-xl bg-canvas/90 border border-white/[0.08] hover:border-white/[0.15] text-sm font-body text-primary-text focus:outline-hidden focus:border-cyan/50 focus:ring-1 focus:ring-cyan/20 transition-all cursor-pointer"
                        >
                          {budgetOptions.map((bgt) => (
                            <option key={bgt} value={bgt} className="bg-[#0A0D12] text-primary-text">
                              {bgt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Row 4: Project Details Textarea */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="project-details"
                        className="font-mono text-xs text-secondary-text font-medium flex items-center justify-between"
                      >
                        <span>
                          Project Details <span className="text-cyan">*</span>
                        </span>
                        <span className="font-mono text-[11px] text-tertiary-text">
                          Min 10 characters
                        </span>
                      </label>
                      <textarea
                        id="project-details"
                        required
                        rows={5}
                        placeholder="Tell us what you are looking to achieve, current bottlenecks, key target metrics, or project scope..."
                        value={formData.message}
                        onChange={(e) => {
                          setFormData({ ...formData, message: e.target.value });
                          if (errors.message) setErrors({ ...errors, message: undefined });
                        }}
                        className={cn(
                          "w-full px-4 py-3 rounded-xl bg-canvas/70 border text-sm font-body text-primary-text placeholder:text-tertiary-text/60 focus:outline-hidden transition-all resize-y",
                          errors.message
                            ? "border-red-500/60 focus:border-red-400 focus:ring-1 focus:ring-red-400/20"
                            : "border-white/[0.08] hover:border-white/[0.15] focus:border-cyan/50 focus:ring-1 focus:ring-cyan/20"
                        )}
                      />
                      {errors.message && (
                        <span className="font-mono text-[11px] text-red-400 block pt-0.5">
                          {errors.message}
                        </span>
                      )}
                    </div>

                    {/* Submit Button */}
                    <div className="pt-3">
                      <Button
                        type="submit"
                        variant="primary"
                        size="lg"
                        fullWidth
                        disabled={isSubmitting}
                        rightIcon={
                          isSubmitting ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Send className="w-4 h-4" />
                          )
                        }
                      >
                        {isSubmitting ? "PROCESSING INQUIRY..." : submitButtonLabel}
                      </Button>
                    </div>

                    {/* Quality Footnote */}
                    <div className="pt-2 text-center">
                      <span className="font-mono text-[11px] text-tertiary-text">
                        {formFootnote}
                      </span>
                    </div>
                  </form>
                )}
              </LiquidGlassPanel>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
};

