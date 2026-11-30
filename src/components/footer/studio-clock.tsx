"use client";

import * as React from "react";
import { siteConfig } from "@/config/site";

export const StudioClock: React.FC = () => {
  const [time, setTime] = React.useState<string | null>(null);

  React.useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("en-US", {
          hour12: false,
          timeZone: siteConfig.studio.timezone,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="font-mono text-xs text-secondary-text inline-flex items-center gap-2"
      aria-label={`Studio live local time in ${siteConfig.studio.timezoneLabel}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-cyan animate-pulse" aria-hidden="true" />
      <span suppressHydrationWarning>
        STUDIO {siteConfig.studio.timezoneLabel}: {time ?? `--:--:--`}
      </span>
    </div>
  );
};
