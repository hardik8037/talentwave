import Link from "next/link";
import React from "react";
import { AccountPasswordForm } from "@/components/admin/AccountPasswordForm";
import {
  isOwner,
  PERMISSION_MODULES,
  type AuthUserLike,
  type PermissionModule,
} from "@/lib/auth/permissions";

interface AccountDocLike extends AuthUserLike {
  name?: string | null;
  email?: string | null;
  lastLoginAt?: string | null;
}

interface AccountViewProps {
  doc?: AccountDocLike | null;
  user?: AccountDocLike | null;
}

const MODULE_DISPLAY_NAMES: Record<PermissionModule, string> = {
  dashboard: "Dashboard",
  services: "Services",
  blogs: "Blog Posts",
  categories: "Blog Categories",
  pages: "Website Pages",
  portfolioProjects: "Portfolio Projects",
  media: "Media Library",
  inquiries: "Contact Inquiries",
  seo: "SEO Metadata",
  websiteSettings: "Website Settings",
  teamManagement: "Team Management",
  auditLogs: "Audit Logs",
  publishing: "Publishing",
};

function formatDateTime(value?: string | null): string {
  if (!value) {
    return "Current session";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Current session";
  }
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date);
}

function summarizeGrantedModules(user: AccountDocLike): string[] {
  if (isOwner(user)) {
    return ["Full Workspace Control (All Modules & Publishing)"];
  }

  const granted: string[] = [];
  const permissions = user.permissions;
  if (!permissions) {
    return ["Standard Authenticated Access"];
  }

  const modules = Object.keys(PERMISSION_MODULES) as PermissionModule[];
  for (const mod of modules) {
    const modPerms = permissions[mod];
    if (!modPerms || typeof modPerms !== "object") {
      continue;
    }

    const actions = Object.entries(modPerms)
      .filter(([, allowed]) => allowed === true)
      .map(([action]) => action);

    if (actions.length > 0) {
      granted.push(`${MODULE_DISPLAY_NAMES[mod]} (${actions.join(", ")})`);
    }
  }

  return granted.length > 0 ? granted : ["My Account (Self-Service)"];
}

/**
 * Custom Payload Account Settings view rendered at /admin/account.
 */
export function AccountView({ doc, user }: AccountViewProps) {
  const account = {
    ...(user || {}),
    ...(doc || {}),
  } as AccountDocLike;

  const displayName =
    typeof account.name === "string" && account.name.trim().length > 0
      ? account.name.trim()
      : "CMS Team Member";
  const email =
    typeof account.email === "string" ? account.email : "Not available";
  const roleLabel = isOwner(account)
    ? "Owner (Full Control)"
    : "Team Member (Scoped Permissions)";
  const roleBadge = isOwner(account) ? "OWNER" : "TEAM MEMBER";
  const statusLabel = account.isActive === false ? "Inactive" : "Active";
  const moduleSummary = summarizeGrantedModules(account);

  return (
    <div className="gutter--left gutter--right tw-account-page">
      <div className="tw-account-header">
        <div>
          <span className="tw-dashboard__eyebrow">Account Settings</span>
          <h1 className="tw-account-header__title">My Account</h1>
          <p className="tw-account-header__subtitle">
            Review your workspace identity, role permissions, and manage your
            sign-in credentials.
          </p>
        </div>
        <div className="tw-account-header__actions">
          <Link className="tw-account-back-link" href="/admin">
            Back to Dashboard
          </Link>
        </div>
      </div>

      <div className="tw-account-grid">
        <section
          aria-labelledby="account-profile-heading"
          className="tw-account-card"
        >
          <div className="tw-account-card__header">
            <div>
              <h2
                className="tw-account-card__title"
                id="account-profile-heading"
              >
                Profile &amp; Access
              </h2>
              <p className="tw-account-card__subtitle">
                Account role assignments and governance flags are managed by the
                workspace owner.
              </p>
            </div>
            <span className="tw-badge tw-badge--role">{roleBadge}</span>
          </div>

          <dl className="tw-account-meta">
            <div className="tw-account-meta__row">
              <dt>Full Name</dt>
              <dd>{displayName}</dd>
            </div>
            <div className="tw-account-meta__row">
              <dt>Email Address</dt>
              <dd>{email}</dd>
            </div>
            <div className="tw-account-meta__row">
              <dt>Workspace Role</dt>
              <dd>{roleLabel}</dd>
            </div>
            <div className="tw-account-meta__row">
              <dt>Account Status</dt>
              <dd>{statusLabel}</dd>
            </div>
            <div className="tw-account-meta__row">
              <dt>Last Signed In (UTC)</dt>
              <dd>{formatDateTime(account.lastLoginAt)}</dd>
            </div>
          </dl>

          <div className="tw-account-permissions">
            <span className="tw-account-permissions__label">
              Authorized Scope
            </span>
            <ul className="tw-account-permissions__list">
              {moduleSummary.map((item) => (
                <li className="tw-account-permissions__item" key={item}>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <AccountPasswordForm />
      </div>
    </div>
  );
}

export default AccountView;
