"use client";

import * as React from "react";
import { siteConfig } from "@/config/site";

interface StudioClockProps {
  timezone?: string;
  timezoneLabel?: string;
}

export const StudioClock: React.FC<StudioClockProps> = ({
  timezone = siteConfig.studio.timezone,
  timezoneLabel = siteConfig.studio.timezoneLabel,
}) => {
  const [time, setTime] = React.useState<string | null>(null);

  React.useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("en-US", {
          hour12: false,
          timeZone: timezone,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [timezone]);

  return (
    <div
      className="font-mono text-xs text-secondary-text inline-flex items-center gap-2"
      aria-label={`Studio live local time in ${timezoneLabel}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-cyan animate-pulse" aria-hidden="true" />
      <span suppressHydrationWarning>
        STUDIO {timezoneLabel}: {time ?? `--:--:--`}
      </span>
    </div>
  );
};
