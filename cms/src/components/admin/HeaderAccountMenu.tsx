"use client";

import { Link, useAuth, useConfig } from "@payloadcms/ui";
import { usePathname, useRouter } from "next/navigation";
import { formatAdminURL } from "payload/shared";
import React, { useCallback, useEffect, useId, useRef, useState } from "react";

interface AccountClientUser {
  id?: string | number;
  name?: string;
  email?: string;
  role?: "OWNER" | "TEAM_MEMBER" | string;
}

function getInitials(name?: string, email?: string): string {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

/**
 * Authenticated profile & account action menu rendered in Payload's admin header.
 */
export function HeaderAccountMenu() {
  const { user, logOut } = useAuth<AccountClientUser>();
  const {
    config: {
      routes: { admin: adminRoute },
    },
  } = useConfig();
  const pathname = usePathname();
  const router = useRouter();
  const menuId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const [openAtPathname, setOpenAtPathname] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const isOpen = openAtPathname === pathname;

  const closeMenu = useCallback(() => {
    setOpenAtPathname(null);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpenAtPathname(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenAtPathname(null);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (!user) {
    return null;
  }

  const accountHref = formatAdminURL({
    adminRoute,
    path: "/account",
  });
  const changePasswordHref = `${accountHref}#change-password`;
  const loginHref = formatAdminURL({
    adminRoute,
    path: "/login",
  });

  const displayName =
    typeof user.name === "string" && user.name.trim().length > 0
      ? user.name.trim()
      : user.email || "My Account";
  const roleLabel =
    user.role === "OWNER" ? "OWNER" : "TEAM MEMBER";
  const initials = getInitials(user.name, user.email);

  const handleSignOut = async () => {
    if (isSigningOut) {
      return;
    }
    setIsSigningOut(true);
    try {
      await logOut();
      setOpenAtPathname(null);
      router.push(loginHref);
      router.refresh();
    } catch {
      setIsSigningOut(false);
    }
  };

  return (
    <div className="tw-account-menu" ref={containerRef}>
      <button
        aria-controls={menuId}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label="Open account navigation menu"
        className="tw-account-menu__trigger"
        onClick={() =>
          setOpenAtPathname((prev) => (prev === pathname ? null : pathname))
        }
        ref={triggerRef}
        type="button"
      >
        <span aria-hidden="true" className="tw-account-menu__avatar">
          {initials}
        </span>
        <span className="tw-account-menu__identity">
          <span className="tw-account-menu__name">{displayName}</span>
          <span className="tw-account-menu__role">{roleLabel}</span>
        </span>
        <svg
          aria-hidden="true"
          className={`tw-account-menu__chevron${isOpen ? " is-open" : ""}`}
          fill="none"
          height="14"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          viewBox="0 0 24 24"
          width="14"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {isOpen ? (
        <div
          aria-label="Account options"
          className="tw-account-menu__dropdown"
          id={menuId}
          role="menu"
        >
          <div className="tw-account-menu__summary">
            <span className="tw-account-menu__summary-name">{displayName}</span>
            {user.email ? (
              <span className="tw-account-menu__summary-email">
                {user.email}
              </span>
            ) : null}
            <span className="tw-badge tw-badge--role tw-account-menu__badge">
              {roleLabel}
            </span>
          </div>

          <div className="tw-account-menu__divider" role="separator" />

          <Link
            className="tw-account-menu__item"
            href={accountHref}
            onClick={closeMenu}
            prefetch={false}
            role="menuitem"
          >
            <span>My Account</span>
          </Link>

          <Link
            className="tw-account-menu__item"
            href={changePasswordHref}
            onClick={closeMenu}
            prefetch={false}
            role="menuitem"
          >
            <span>Change Password</span>
          </Link>

          <div className="tw-account-menu__divider" role="separator" />

          <button
            className="tw-account-menu__item tw-account-menu__item--danger"
            disabled={isSigningOut}
            onClick={handleSignOut}
            role="menuitem"
            type="button"
          >
            <span>{isSigningOut ? "Signing out..." : "Sign Out"}</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}

export default HeaderAccountMenu;
