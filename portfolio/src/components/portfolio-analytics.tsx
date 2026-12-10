"use client";

import * as React from "react";
import { Chart, type ChartConfiguration } from "chart.js/auto";
import { CORE_SERVICES_META } from "@/data/portfolio-meta";
import type { PortfolioGrowthTrack, PortfolioProjectItem } from "@/lib/cms/types";
import { ScrollReveal } from "@/components/scroll-reveal";
import { cn } from "@/lib/utils";

interface PortfolioAnalyticsProps {
  projects: PortfolioProjectItem[];
  trackCounts: Record<PortfolioGrowthTrack, number>;
  serviceCounts: Record<string, number>;
  totalEngagements: number;
  onSelectTrack: (track: PortfolioGrowthTrack) => void;
  onSelectService: (service: string) => void;
}

function PortfolioAnalyticsComponent({
  projects,
  trackCounts,
  serviceCounts,
  totalEngagements,
  onSelectTrack,
  onSelectService,
}: PortfolioAnalyticsProps) {
  const sectionRef = React.useRef<HTMLElement | null>(null);
  const doughnutCanvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const serviceCanvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const doughnutChartRef = React.useRef<Chart | null>(null);
  const serviceChartRef = React.useRef<Chart | null>(null);

  const [hasEnteredView, setHasEnteredView] = React.useState(false);
  const [serviceChartMode, setServiceChartMode] = React.useState<
    "bar" | "polarArea"
  >("bar");

  const engagementByTrack = React.useMemo(() => {
    const counts: Record<PortfolioGrowthTrack, number> = {
      india: 0,
      australia: 0,
      jewellery: 0,
    };
    for (const project of projects) {
      counts[project.growthTrack] += project.servicesDelivered.length;
    }
    return counts;
  }, [projects]);

  const maxTrackEngagements = Math.max(
    1,
    engagementByTrack.australia,
    engagementByTrack.jewellery,
    engagementByTrack.india
  );

  // Trigger chart & progress bar animations cleanly when user scrolls to Analytics
  React.useEffect(() => {
    const targetEl = sectionRef.current;
    if (!targetEl) return;

    if (typeof window !== "undefined") {
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReduced) {
        setHasEnteredView(true);
        return;
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setHasEnteredView(true);
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.18,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(targetEl);
    return () => observer.disconnect();
  }, []);

  // Build Doughnut chart strictly once section enters viewport
  React.useEffect(() => {
    if (!hasEnteredView) return;
    const canvas = doughnutCanvasRef.current;
    if (!canvas) return;
    doughnutChartRef.current?.destroy();

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const trackKeys: PortfolioGrowthTrack[] = [
      "australia",
      "jewellery",
      "india",
    ];
    const config: ChartConfiguration<"doughnut"> = {
      type: "doughnut",
      data: {
        labels: [
          "Australia · Full-Stack",
          "AI Jewellery Creative",
          "India · Local Growth",
        ],
        datasets: [
          {
            data: trackKeys.map((key) => trackCounts[key] ?? 0),
            backgroundColor: ["#0CC0FD", "#F59E0B", "#38BDF8"],
            borderColor: "#15171C",
            borderWidth: 4,
            hoverOffset: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        devicePixelRatio:
          typeof window !== "undefined"
            ? Math.min(window.devicePixelRatio || 1, 2)
            : 1,
        cutout: "66%",
        animation: {
          animateRotate: !prefersReducedMotion,
          animateScale: !prefersReducedMotion,
          duration: prefersReducedMotion ? 0 : 650,
        },
        onClick: (_, elements) => {
          if (!elements.length) return;
          const idx = elements[0].index;
          const chosenTrack = trackKeys[idx];
          if (chosenTrack) {
            onSelectTrack(chosenTrack);
          }
        },
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              color: "#CBD5E1",
              padding: 16,
              usePointStyle: true,
              pointStyle: "circle",
              font: { family: "Inter", size: 12, weight: 600 },
            },
          },
          tooltip: {
            backgroundColor: "#15171C",
            titleColor: "#FFFFFF",
            bodyColor: "#CBD5E1",
            borderColor: "rgba(12,192,253,0.4)",
            borderWidth: 1,
            padding: 10,
          },
        },
      },
    };

    doughnutChartRef.current = new Chart(canvas, config);
    return () => {
      doughnutChartRef.current?.destroy();
      doughnutChartRef.current = null;
    };
  }, [hasEnteredView, trackCounts, onSelectTrack]);

  // Build Bar / Polar chart once section enters viewport or mode toggles
  React.useEffect(() => {
    if (!hasEnteredView) return;
    const canvas = serviceCanvasRef.current;
    if (!canvas) return;
    serviceChartRef.current?.destroy();

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const labels = CORE_SERVICES_META.map((s) => s.name);
    const counts = labels.map((label) => serviceCounts[label] ?? 0);
    const maxCount = Math.max(6, ...counts) + 1;
    const colors = [
      "rgba(12, 192, 253, 0.88)",
      "rgba(56, 189, 248, 0.88)",
      "rgba(14, 165, 233, 0.88)",
      "rgba(56, 189, 248, 0.72)",
      "rgba(2, 132, 199, 0.88)",
      "rgba(12, 192, 253, 0.72)",
      "rgba(14, 165, 233, 0.72)",
      "rgba(245, 158, 11, 0.90)",
      "rgba(251, 191, 36, 0.88)",
    ];

    const isPolar = serviceChartMode === "polarArea";

    const config: ChartConfiguration<"bar" | "polarArea"> = {
      type: isPolar ? "polarArea" : "bar",
      data: {
        labels,
        datasets: [
          {
            label: "Active Clients",
            data: counts,
            backgroundColor: colors,
            borderColor: isPolar ? "#15171C" : "transparent",
            borderWidth: isPolar ? 2 : 0,
            borderRadius: isPolar ? 0 : 8,
            maxBarThickness: 32,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        devicePixelRatio:
          typeof window !== "undefined"
            ? Math.min(window.devicePixelRatio || 1, 2)
            : 1,
        indexAxis: isPolar ? "x" : "y",
        animation: {
          duration: prefersReducedMotion ? 0 : 620,
          easing: "easeOutQuart",
        },
        onClick: (_, elements) => {
          if (!elements.length) return;
          const svc = labels[elements[0].index];
          if (svc) {
            onSelectService(svc);
          }
        },
        scales: isPolar
          ? {
              r: {
                grid: { color: "rgba(255, 255, 255, 0.10)" },
                ticks: { display: false, stepSize: 2 },
                suggestedMax: maxCount,
              },
            }
          : {
              x: {
                beginAtZero: true,
                suggestedMax: maxCount,
                grid: { color: "rgba(255, 255, 255, 0.08)" },
                ticks: {
                  color: "#A5ABB4",
                  stepSize: 1,
                  font: { family: "Inter", size: 11 },
                },
              },
              y: {
                grid: { display: false },
                ticks: {
                  color: "#FFFFFF",
                  font: { family: "Inter", size: 12, weight: 600 },
                },
              },
            },
        plugins: {
          legend: {
            display: isPolar,
            position: "right",
            labels: {
              color: "#CBD5E1",
              usePointStyle: true,
              font: { family: "Inter", size: 11 },
            },
          },
          tooltip: {
            backgroundColor: "#15171C",
            titleColor: "#FFFFFF",
            bodyColor: "#CBD5E1",
            borderColor: "rgba(12,192,253,0.4)",
            borderWidth: 1,
            padding: 10,
          },
        },
      },
    };

    serviceChartRef.current = new Chart(canvas, config);
    return () => {
      serviceChartRef.current?.destroy();
      serviceChartRef.current = null;
    };
  }, [hasEnteredView, serviceCounts, serviceChartMode, onSelectService]);

  const depthBars = [
    {
      label: "Australia · Full-Stack",
      sub:
        trackCounts.australia === 4 && engagementByTrack.australia === 16
          ? "16 Engagements (4 × 4)"
          : `${engagementByTrack.australia} Engagements`,
      pct: Math.round((engagementByTrack.australia / maxTrackEngagements) * 100),
      barCls: "from-cyan to-sky-400",
      textCls: "text-cyan",
    },
    {
      label: "AI Jewellery Creative",
      sub:
        trackCounts.jewellery === 5 && engagementByTrack.jewellery === 10
          ? "10 Engagements (5 × 2)"
          : `${engagementByTrack.jewellery} Engagements`,
      pct: Math.round((engagementByTrack.jewellery / maxTrackEngagements) * 100),
      barCls: "from-gold to-amber-300",
      textCls: "text-gold",
    },
    {
      label: "India · Local Growth",
      sub: `${engagementByTrack.india} Engagements`,
      pct: Math.max(
        10,
        Math.round((engagementByTrack.india / maxTrackEngagements) * 100)
      ),
      barCls: "from-sky-500 to-cyan",
      textCls: "text-sky-300",
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="analytics"
      className="portfolio-section-opt relative z-20 w-full bg-[#08090B] py-16 sm:py-20 lg:py-24 overflow-hidden"
    >
      <div className="container-fluid relative z-10">
        <ScrollReveal>
          <div className="flex flex-wrap items-center justify-between gap-4 pb-3 sm:pb-4">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-cyan shadow-[0_0_8px_#0CC0FD]" />
              <span className="font-mono text-xs uppercase tracking-[0.28em] text-cyan font-semibold">
                LIVE PORTFOLIO BREAKDOWN
              </span>
            </div>

            <span className="font-mono text-xs text-tertiary-text tracking-widest">
              02 / ANALYTICS
            </span>
          </div>

          <div className="max-w-2xl pt-2">
            <h2 className="font-display text-3xl font-bold tracking-tight text-primary-text sm:text-4xl lg:text-5xl">
              Agency Footprint &amp;{" "}
              <span className="font-editorial italic font-normal text-cyan">
                Service Analytics
              </span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-secondary-text sm:text-base">
              Interactive breakdown of all {projects.length} featured brands
              across tracks and active service lines. Click any chart bar or
              slice to filter the portfolio above.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Chart 1: Doughnut */}
          <ScrollReveal delay={60} className="lg:col-span-4">
            <div className="liquid-glass-3d h-full rounded-3xl p-6 sm:p-7 flex flex-col justify-between overflow-hidden">
              <div
                className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <div>
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
                  <span className="font-mono text-2xl sm:text-3xl font-bold text-cyan">
                    01
                  </span>
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-secondary-text font-medium">
                      TRACK SHARE
                    </span>
                    <span className="rounded-full border border-white/[0.12] liquid-glass-subtle px-2.5 py-0.5 font-mono text-[11px] font-semibold text-cyan shrink-0">
                      {projects.length} Total
                    </span>
                  </div>
                </div>
                <h3 className="mt-4 font-display text-xl sm:text-2xl font-bold text-primary-text">
                  Brands by Growth Track
                </h3>
              </div>
              <div className="relative mt-5 h-80 w-full">
                <canvas
                  ref={doughnutCanvasRef}
                  aria-label="Brands by Growth Track doughnut chart"
                />
              </div>
              <p className="mt-4 pt-3 border-t border-white/[0.06] text-center font-mono text-[11px] text-secondary-text">
                Click any slice to filter brands by growth track
              </p>
            </div>
          </ScrollReveal>

          {/* Chart 2: Bar / Polar Toggle */}
          <ScrollReveal delay={140} className="lg:col-span-5">
            <div className="liquid-glass-3d h-full rounded-3xl p-6 sm:p-7 flex flex-col justify-between overflow-hidden">
              <div
                className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <div>
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
                  <span className="font-mono text-2xl sm:text-3xl font-bold text-cyan">
                    02
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="hidden sm:inline font-mono text-[10px] sm:text-xs uppercase tracking-wider text-secondary-text font-medium">
                      CAPABILITY REACH
                    </span>
                    <div className="inline-flex rounded-full border border-white/[0.12] liquid-glass-subtle p-1">
                      <button
                        type="button"
                        onClick={() => setServiceChartMode("bar")}
                        aria-pressed={serviceChartMode === "bar"}
                        className={cn(
                          "cursor-pointer rounded-full px-3 py-1 text-[11px] font-mono font-semibold transition",
                          serviceChartMode === "bar"
                            ? "bg-cyan font-bold text-canvas"
                            : "text-secondary-text hover:text-primary-text"
                        )}
                      >
                        Bar
                      </button>
                      <button
                        type="button"
                        onClick={() => setServiceChartMode("polarArea")}
                        aria-pressed={serviceChartMode === "polarArea"}
                        className={cn(
                          "cursor-pointer rounded-full px-3 py-1 text-[11px] font-mono font-semibold transition",
                          serviceChartMode === "polarArea"
                            ? "bg-cyan font-bold text-canvas"
                            : "text-secondary-text hover:text-primary-text"
                        )}
                      >
                        Polar
                      </button>
                    </div>
                  </div>
                </div>
                <h3 className="mt-4 font-display text-xl sm:text-2xl font-bold text-primary-text">
                  Active Clients per Service
                </h3>
              </div>
              <div className="relative mt-5 h-80 w-full">
                <canvas
                  ref={serviceCanvasRef}
                  aria-label="Active Clients per Service chart"
                />
              </div>
              <p className="mt-4 pt-3 border-t border-white/[0.06] text-center font-mono text-[11px] text-secondary-text">
                Click any bar to filter matching brands above
              </p>
            </div>
          </ScrollReveal>

          {/* Chart 3: Engagement Depth */}
          <ScrollReveal delay={220} className="lg:col-span-3">
            <div className="liquid-glass-3d portfolio-card-gold flex h-full flex-col justify-between rounded-3xl p-6 sm:p-7 overflow-hidden">
              <div
                className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/35 to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <div>
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
                  <span className="font-mono text-2xl sm:text-3xl font-bold text-gold">
                    03
                  </span>
                  <span className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-secondary-text font-medium">
                    STACK DEPTH
                  </span>
                </div>
                <h3 className="mt-4 font-display text-xl sm:text-2xl font-bold text-primary-text">
                  Deliverables per Track
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-secondary-text">
                  Total active service engagements delivered across each client
                  group.
                </p>

                <div className="mt-6 space-y-5">
                  {depthBars.map((bar) => (
                    <div key={bar.label}>
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-primary-text">{bar.label}</span>
                        <span className={bar.textCls}>{bar.sub}</span>
                      </div>
                      <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-surface-elevated border border-white/[0.06]">
                        <div
                          className={cn(
                            "h-full rounded-full bg-gradient-to-r transition-all duration-1000 ease-out motion-reduce:transition-none",
                            bar.barCls
                          )}
                          style={{
                            width: hasEnteredView ? `${bar.pct}%` : "0%",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 rounded-2xl liquid-glass-subtle p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-secondary-text">
                    Total Active Engagements
                  </span>
                  <span className="font-display text-xl font-bold text-primary-text">
                    {totalEngagements}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-tertiary-text">
                  Across {projects.length} brands &amp; {CORE_SERVICES_META.length}{" "}
                  service lines
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}

export const PortfolioAnalytics = React.memo(PortfolioAnalyticsComponent);
