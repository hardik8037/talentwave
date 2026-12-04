"use client";

import * as React from "react";
import type { PortfolioProjectItem } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

interface ClientMarqueeProps {
  projects: PortfolioProjectItem[];
  onSelectProject: (project: PortfolioProjectItem) => void;
}

export function ClientMarquee({
  projects,
  onSelectProject,
}: ClientMarqueeProps) {
  if (projects.length === 0) return null;

  const renderGroup = (prefix: string, ariaHidden: boolean) => (
    <div
      className="flex shrink-0 items-center gap-6 px-3 sm:gap-8"
      aria-hidden={ariaHidden || undefined}
    >
      {projects.map((project) => {
        const isGold = project.growthTrack === "jewellery";
        return (
          <button
            key={`${prefix}-${project.id}`}
            type="button"
            tabIndex={ariaHidden ? -1 : undefined}
            onClick={() => onSelectProject(project)}
            className="inline-flex cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-lg px-2 py-1 text-sm font-semibold tracking-wide text-secondary-text transition hover:text-primary-text focus-visible:outline-2 focus-visible:outline-cyan focus-visible:outline-offset-2"
          >
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                isGold ? "bg-gold" : "bg-cyan"
              )}
              aria-hidden="true"
            />
            <span className="text-primary-text">{project.clientName}</span>
            <span className="text-xs font-normal text-tertiary-text">
              · {project.trackLabel}
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="w-full overflow-hidden bg-transparent py-3">
      <div className="portfolio-marquee-track">
        {renderGroup("primary", false)}
        {renderGroup("clone", true)}
      </div>
    </div>
  );
}
