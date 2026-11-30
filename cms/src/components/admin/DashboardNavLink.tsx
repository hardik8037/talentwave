"use client";

import { Link, useAuth, useConfig } from "@payloadcms/ui";
import { usePathname } from "next/navigation";
import { formatAdminURL } from "payload/shared";
import React from "react";

/**
 * Primary Dashboard link rendered at the top of Payload's left sidebar navigation.
 */
export function DashboardNavLink() {
  const pathname = usePathname();
  const { user } = useAuth();
  const {
    config: {
      routes: { admin: adminRoute },
    },
  } = useConfig();

  if (!user) {
    return null;
  }

  const rawDashboardHref = formatAdminURL({
    adminRoute,
    path: "/",
  });
  const dashboardHref =
    rawDashboardHref.length > 1
      ? rawDashboardHref.replace(/\/+$/, "")
      : rawDashboardHref || "/admin";

  const isActive =
    pathname === dashboardHref || pathname === `${dashboardHref}/`;

  return (
    <div className="tw-nav-top">
      <Link
        aria-current={isActive ? "page" : undefined}
        className={`nav__link tw-dashboard-nav-link${isActive ? " active" : ""}`}
        href={dashboardHref}
        id="nav-dashboard"
        prefetch={false}
      >
        {isActive ? <div className="nav__link-indicator" /> : null}
        <span className="nav__link-label tw-dashboard-nav-link__label">
          <svg
            aria-hidden="true"
            className="tw-dashboard-nav-link__icon"
            fill="none"
            height="15"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.75"
            viewBox="0 0 24 24"
            width="15"
          >
            <rect height="7" rx="1.5" width="7" x="3" y="3" />
            <rect height="7" rx="1.5" width="7" x="14" y="3" />
            <rect height="7" rx="1.5" width="7" x="14" y="14" />
            <rect height="7" rx="1.5" width="7" x="3" y="14" />
          </svg>
          <span>Dashboard</span>
        </span>
      </Link>
    </div>
  );
}

export default DashboardNavLink;
