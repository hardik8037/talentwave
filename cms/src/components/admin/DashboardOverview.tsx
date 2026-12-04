import Link from "next/link";
import type { Payload } from "payload";
import React from "react";
import {
  hasPermission,
  isActiveUser,
  isOwner,
  type AuthUserLike,
  type PermissionModule,
} from "@/lib/auth/permissions";
import { getR2ReadinessSummary } from "@/lib/storage/r2";

interface DashboardOverviewProps {
  payload: Payload;
  user?: AuthUserLike | null;
}

interface ContentBreakdown {
  slug: "services" | "blog-posts" | "pages";
  label: string;
  href: string;
  published: number;
  draftAndReview: number;
  archived: number;
}

interface QuickNavLink {
  label: string;
  description: string;
  href: string;
  module: PermissionModule;
}

const QUICK_NAV_LINKS: QuickNavLink[] = [
  {
    label: "Services",
    description: "Manage service offerings and structured deliverables",
    href: "/admin/collections/services",
    module: "services",
  },
  {
    label: "Blog Posts",
    description: "Author, review, and schedule editorial insights",
    href: "/admin/collections/blog-posts",
    module: "blogs",
  },
  {
    label: "Blog Categories",
    description: "Organize editorial taxonomy and category SEO",
    href: "/admin/collections/blog-categories",
    module: "categories",
  },
  {
    label: "Website Pages",
    description: "Maintain modular marketing and legal pages",
    href: "/admin/collections/pages",
    module: "pages",
  },
  {
    label: "Portfolio Projects",
    description: "Manage standalone client showcase cases and tracks",
    href: "/admin/collections/portfolio-projects",
    module: "portfolioProjects",
  },
  {
    label: "Media Library",
    description: "Upload validated images and brand documents",
    href: "/admin/collections/media",
    module: "media",
  },
  {
    label: "Contact Inquiries",
    description: "Review and qualify inbound leads",
    href: "/admin/collections/inquiries",
    module: "inquiries",
  },
  {
    label: "Team Management",
    description: "Provision team accounts and module permissions",
    href: "/admin/collections/users",
    module: "teamManagement",
  },
  {
    label: "Audit Logs",
    description: "Inspect security, auth, and publishing events",
    href: "/admin/collections/audit-logs",
    module: "auditLogs",
  },
  {
    label: "Website Settings",
    description: "Configure brand details, contact links, and default SEO",
    href: "/admin/globals/website-settings",
    module: "websiteSettings",
  },
];

async function countEditorialCollection(
  payload: Payload,
  collection: "services" | "blog-posts" | "pages",
  label: string,
  href: string
): Promise<ContentBreakdown> {
  const [publishedRes, draftRes, archivedRes] = await Promise.all([
    payload.count({
      collection,
      where: { editorialStatus: { equals: "published" } },
      overrideAccess: true,
    }),
    payload.count({
      collection,
      where: { editorialStatus: { in: ["draft", "in_review"] } },
      overrideAccess: true,
    }),
    payload.count({
      collection,
      where: { editorialStatus: { equals: "archived" } },
      overrideAccess: true,
    }),
  ]);

  return {
    slug: collection,
    label,
    href,
    published: publishedRes.totalDocs,
    draftAndReview: draftRes.totalDocs,
    archived: archivedRes.totalDocs,
  };
}

export async function DashboardOverview({
  payload,
  user,
}: DashboardOverviewProps) {
  if (!isActiveUser(user)) {
    return null;
  }

  const permittedNav = QUICK_NAV_LINKS.filter((item) =>
    item.module === "teamManagement"
      ? isOwner(user) || hasPermission(user, "teamManagement", "view")
      : hasPermission(user, item.module, "view")
  );

  const canViewDashboard = hasPermission(user, "dashboard", "view");
  const canViewServices = hasPermission(user, "services", "view");
  const canViewBlogs = hasPermission(user, "blogs", "view");
  const canViewPages = hasPermission(user, "pages", "view");
  const canViewMedia = hasPermission(user, "media", "view");
  const canViewInquiries = hasPermission(user, "inquiries", "view");
  const canViewAuditLogs = hasPermission(user, "auditLogs", "view");
  const canPublish = hasPermission(user, "publishing", "publish");

  const r2Summary = getR2ReadinessSummary();

  if (!canViewDashboard) {
    return (
      <section className="tw-dashboard" aria-label="Workspace overview">
        <div className="tw-dashboard__header">
          <div>
            <p className="tw-dashboard__eyebrow">Talentwave Digital Workspace</p>
            <h1 className="tw-dashboard__title">
              Welcome, {user.name || user.email}
            </h1>
            <p className="tw-dashboard__subtitle">
              Operational overview metrics are hidden for your current permission
              profile. Use your authorized modules below.
            </p>
          </div>
          <span className="tw-badge tw-badge--role">
            {isOwner(user) ? "OWNER" : "TEAM MEMBER"}
          </span>
        </div>

        {permittedNav.length > 0 && (
          <div className="tw-dashboard__grid">
            {permittedNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="tw-nav-card"
              >
                <span className="tw-nav-card__title">{item.label}</span>
                <span className="tw-nav-card__desc">{item.description}</span>
              </Link>
            ))}
          </div>
        )}
      </section>
    );
  }

  const contentPromises: Array<Promise<ContentBreakdown>> = [];
  if (canViewServices) {
    contentPromises.push(
      countEditorialCollection(
        payload,
        "services",
        "Services",
        "/admin/collections/services"
      )
    );
  }
  if (canViewBlogs) {
    contentPromises.push(
      countEditorialCollection(
        payload,
        "blog-posts",
        "Blog Posts",
        "/admin/collections/blog-posts"
      )
    );
  }
  if (canViewPages) {
    contentPromises.push(
      countEditorialCollection(
        payload,
        "pages",
        "Website Pages",
        "/admin/collections/pages"
      )
    );
  }

  const [
    contentStats,
    mediaCount,
    inquiryStats,
    recentLogs,
  ] = await Promise.all([
    Promise.all(contentPromises),
    canViewMedia
      ? payload.count({ collection: "media", overrideAccess: true })
      : Promise.resolve(null),
    canViewInquiries
      ? Promise.all([
          payload.count({
            collection: "inquiries",
            where: { status: { equals: "new" } },
            overrideAccess: true,
          }),
          payload.count({
            collection: "inquiries",
            where: { status: { equals: "contacted" } },
            overrideAccess: true,
          }),
          payload.count({
            collection: "inquiries",
            where: { status: { equals: "qualified" } },
            overrideAccess: true,
          }),
          payload.count({
            collection: "inquiries",
            where: { status: { equals: "closed" } },
            overrideAccess: true,
          }),
          payload.count({
            collection: "inquiries",
            where: { status: { equals: "spam" } },
            overrideAccess: true,
          }),
        ])
      : Promise.resolve(null),
    canViewAuditLogs
      ? payload.find({
          collection: "audit-logs",
          limit: 8,
          sort: "-timestamp",
          overrideAccess: true,
        })
      : Promise.resolve(null),
  ]);

  const inquiryBreakdown = inquiryStats
    ? {
        newCount: inquiryStats[0].totalDocs,
        contactedCount: inquiryStats[1].totalDocs,
        qualifiedCount: inquiryStats[2].totalDocs,
        closedCount: inquiryStats[3].totalDocs,
        spamCount: inquiryStats[4].totalDocs,
        total:
          inquiryStats[0].totalDocs +
          inquiryStats[1].totalDocs +
          inquiryStats[2].totalDocs +
          inquiryStats[3].totalDocs +
          inquiryStats[4].totalDocs,
      }
    : null;

  return (
    <section className="tw-dashboard" aria-label="Operational CMS Dashboard">
      <div className="tw-dashboard__header">
        <div>
          <p className="tw-dashboard__eyebrow">Talentwave Digital CMS</p>
          <h1 className="tw-dashboard__title">
            Operational Overview
          </h1>
          <p className="tw-dashboard__subtitle">
            Signed in as <strong>{user.name || user.email}</strong> &middot;{" "}
            {canPublish ? "Publishing enabled" : "Draft & Review access only"} &middot;{" "}
            Storage:{" "}
            {r2Summary.enabled
              ? "Cloudflare R2 Active"
              : "Local Vault (R2 Standby)"}
          </p>
        </div>
        <span className="tw-badge tw-badge--role">
          {isOwner(user) ? "OWNER" : "TEAM MEMBER"}
        </span>
      </div>

      {contentStats.length > 0 && (
        <div className="tw-dashboard__section">
          <h2 className="tw-dashboard__section-title">Content Pipeline</h2>
          <div className="tw-dashboard__grid">
            {contentStats.map((stat) => (
              <Link key={stat.slug} href={stat.href} className="tw-stat-card">
                <span className="tw-stat-card__label">{stat.label}</span>
                <div className="tw-stat-card__metrics">
                  <div>
                    <span className="tw-stat-card__num">{stat.published}</span>
                    <span className="tw-stat-card__caption">Published</span>
                  </div>
                  <div>
                    <span className="tw-stat-card__num">{stat.draftAndReview}</span>
                    <span className="tw-stat-card__caption">Draft / Review</span>
                  </div>
                  <div>
                    <span className="tw-stat-card__num">{stat.archived}</span>
                    <span className="tw-stat-card__caption">Archived</span>
                  </div>
                </div>
              </Link>
            ))}

            {mediaCount !== null && (
              <Link href="/admin/collections/media" className="tw-stat-card">
                <span className="tw-stat-card__label">Media Library</span>
                <div className="tw-stat-card__metrics">
                  <div>
                    <span className="tw-stat-card__num">
                      {mediaCount.totalDocs}
                    </span>
                    <span className="tw-stat-card__caption">Validated Assets</span>
                  </div>
                </div>
              </Link>
            )}
          </div>
        </div>
      )}

      {inquiryBreakdown && (
        <div className="tw-dashboard__section">
          <h2 className="tw-dashboard__section-title">
            Contact Inquiries ({inquiryBreakdown.total} total)
          </h2>
          <div className="tw-inquiry-strip">
            <Link href="/admin/collections/inquiries" className="tw-inquiry-pill">
              <strong>{inquiryBreakdown.newCount}</strong>
              <span>New</span>
            </Link>
            <Link href="/admin/collections/inquiries" className="tw-inquiry-pill">
              <strong>{inquiryBreakdown.contactedCount}</strong>
              <span>Contacted</span>
            </Link>
            <Link href="/admin/collections/inquiries" className="tw-inquiry-pill">
              <strong>{inquiryBreakdown.qualifiedCount}</strong>
              <span>Qualified</span>
            </Link>
            <Link href="/admin/collections/inquiries" className="tw-inquiry-pill">
              <strong>{inquiryBreakdown.closedCount}</strong>
              <span>Closed</span>
            </Link>
            <Link href="/admin/collections/inquiries" className="tw-inquiry-pill">
              <strong>{inquiryBreakdown.spamCount}</strong>
              <span>Spam</span>
            </Link>
          </div>
        </div>
      )}

      {permittedNav.length > 0 && (
        <div className="tw-dashboard__section">
          <h2 className="tw-dashboard__section-title">Quick Navigation</h2>
          <div className="tw-dashboard__grid">
            {permittedNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="tw-nav-card"
              >
                <span className="tw-nav-card__title">{item.label}</span>
                <span className="tw-nav-card__desc">{item.description}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {recentLogs && (
        <div className="tw-dashboard__section">
          <div className="tw-dashboard__section-head">
            <h2 className="tw-dashboard__section-title">Recent Activity</h2>
            <Link href="/admin/collections/audit-logs" className="tw-text-link">
              View full audit log &rarr;
            </Link>
          </div>
          {recentLogs.docs.length === 0 ? (
            <p className="tw-dashboard__empty">No audit events recorded yet.</p>
          ) : (
            <ul className="tw-audit-list">
              {recentLogs.docs.map((entry) => (
                <li key={String(entry.id)} className="tw-audit-item">
                  <span className="tw-badge tw-badge--action">
                    {String(entry.action)}
                  </span>
                  <span className="tw-audit-item__summary">
                    {String(entry.summary)}
                  </span>
                  <span className="tw-audit-item__meta">
                    {String(entry.actorEmail)} &middot;{" "}
                    {entry.timestamp
                      ? new Date(String(entry.timestamp)).toLocaleString("en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })
                      : "—"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

export default DashboardOverview;
