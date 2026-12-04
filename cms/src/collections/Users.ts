import type { Access, CollectionConfig, Field, FieldAccess } from "payload";
import { APIError, Forbidden } from "payload";
import {
  buildDefaultTeamMemberPermissions,
  hasPermission,
  isActiveUser,
  isOwner,
  PERMISSION_MODULES,
  USER_ROLES,
  type AuthUserLike,
  type PermissionModule,
} from "@/lib/auth/permissions";
import {
  computeSafeChangedFields,
  recordAuditLog,
} from "@/lib/audit/logger";
import { validateStrongPassword } from "@/lib/auth/passwordPolicy";
import { getEnv } from "@/lib/env";

const MODULE_LABELS: Record<PermissionModule, { label: string; actions: Record<string, string> }> = {
  dashboard: {
    label: "Dashboard",
    actions: { view: "View Operational Dashboard" },
  },
  services: {
    label: "Services",
    actions: {
      view: "View Services",
      create: "Create Draft Services",
      edit: "Edit Services",
      delete: "Delete Services",
    },
  },
  blogs: {
    label: "Blog Posts",
    actions: {
      view: "View Blog Posts",
      create: "Create Draft Blog Posts",
      edit: "Edit Blog Posts",
      delete: "Delete Blog Posts",
    },
  },
  categories: {
    label: "Blog Categories",
    actions: {
      view: "View Categories",
      create: "Create Categories",
      edit: "Edit Categories",
      delete: "Delete Categories",
    },
  },
  pages: {
    label: "Pages",
    actions: {
      view: "View Pages",
      create: "Create Draft Pages",
      edit: "Edit Pages",
      delete: "Delete Pages",
    },
  },
  portfolioProjects: {
    label: "Portfolio Projects",
    actions: {
      view: "View Portfolio Projects",
      create: "Create Draft Portfolio Projects",
      edit: "Edit Portfolio Projects",
      delete: "Delete Portfolio Projects",
    },
  },
  media: {
    label: "Media Library",
    actions: {
      view: "View Media",
      upload: "Upload Media",
      edit: "Edit Media Metadata",
      delete: "Delete Media",
    },
  },
  inquiries: {
    label: "Contact Inquiries",
    actions: {
      view: "View Inquiries",
      update: "Update Inquiry Status & Notes",
      delete: "Delete Inquiries",
    },
  },
  seo: {
    label: "SEO Metadata",
    actions: {
      view: "View SEO Fields",
      edit: "Edit SEO Fields",
    },
  },
  websiteSettings: {
    label: "Website Settings",
    actions: {
      view: "View Website Settings",
      edit: "Update Website Settings",
    },
  },
  teamManagement: {
    label: "Team Management",
    actions: {
      view: "View Team Members",
      create: "Create Team Members",
      edit: "Edit Team Members & Permissions",
      deactivate: "Deactivate / Reactivate Team Members",
    },
  },
  auditLogs: {
    label: "Audit Logs",
    actions: {
      view: "View Audit Logs",
    },
  },
  publishing: {
    label: "Publishing Authority",
    actions: {
      publish: "Publish Content Live",
      unpublish: "Unpublish Live Content",
      archive: "Archive Content",
    },
  },
};

function canReadSelfOrManageTeam({
  req,
  id,
}: {
  req: { user?: unknown };
  id?: string | number;
}): boolean {
  const user = req.user as AuthUserLike | null | undefined;
  if (!isActiveUser(user)) {
    return false;
  }
  if (isOwner(user) || hasPermission(user, "teamManagement", "view")) {
    return true;
  }
  return id !== undefined && String(id) === String(user.id);
}

const teamGovernanceFieldWriteAccess: FieldAccess = ({ req, id }) => {
  const user = req.user as AuthUserLike | null | undefined;
  if (!isActiveUser(user)) {
    return false;
  }
  if (isOwner(user)) {
    return true;
  }
  // Team managers can never modify their own governance fields or an existing owner
  if (id !== undefined && String(id) === String(user.id)) {
    return false;
  }
  return hasPermission(user, "teamManagement", "edit");
};

const teamGovernanceFieldCreateAccess: FieldAccess = ({ req }) => {
  const user = req.user as AuthUserLike | null | undefined;
  if (!isActiveUser(user)) {
    return false;
  }
  return isOwner(user) || hasPermission(user, "teamManagement", "create");
};

const canManageActivation: FieldAccess = ({ req, id }) => {
  const user = req.user as AuthUserLike | null | undefined;
  if (!isActiveUser(user)) {
    return false;
  }
  if (id !== undefined && String(id) === String(user.id)) {
    return false;
  }
  return isOwner(user) || hasPermission(user, "teamManagement", "deactivate");
};

const readUsersAccess: Access = ({ req }) => {
  const user = req.user as AuthUserLike | null | undefined;
  if (!isActiveUser(user)) {
    return false;
  }
  if (isOwner(user) || hasPermission(user, "teamManagement", "view")) {
    return true;
  }
  return {
    id: {
      equals: user.id,
    },
  };
};

function buildPermissionFieldGroups(): Field[] {
  return (Object.keys(PERMISSION_MODULES) as PermissionModule[]).map((mod) => {
    const actions = PERMISSION_MODULES[mod];
    const meta = MODULE_LABELS[mod];

    return {
      name: mod,
      label: meta.label,
      type: "group",
      fields: actions.map((action) => ({
        name: action,
        label: meta.actions[action] || action,
        type: "checkbox",
        defaultValue: false,
      })),
    };
  });
}

function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function normalizePermissionsObject(
  input: unknown
): Record<string, Record<string, boolean>> {
  const base = buildDefaultTeamMemberPermissions() as Record<
    string,
    Record<string, boolean>
  >;
  if (!input || typeof input !== "object") {
    return base;
  }
  const source = input as Record<string, unknown>;
  for (const [mod, actions] of Object.entries(PERMISSION_MODULES)) {
    const srcMod = source[mod];
    if (srcMod && typeof srcMod === "object") {
      const modRecord = srcMod as Record<string, unknown>;
      for (const action of actions) {
        base[mod][action] = modRecord[action] === true;
      }
    }
  }
  return base;
}

export const Users: CollectionConfig = {
  slug: "users",
  labels: {
    singular: "Team Member",
    plural: "Team Management",
  },
  // Never expose email, role, permissions, or sessions when populated via relationships (e.g. publishedBy)
  defaultPopulate: {
    name: true,
  },
  admin: {
    group: "Administration",
    useAsTitle: "name",
    defaultColumns: ["name", "email", "role", "isActive", "lastLoginAt"],
    description:
      "Owner and owner-provisioned internal team accounts. Public registration and client accounts are permanently disabled.",
    hidden: ({ user }) =>
      !(
        isOwner(user as AuthUserLike) ||
        hasPermission(user as AuthUserLike, "teamManagement", "view")
      ),
  },
  auth: {
    tokenExpiration: 60 * 60 * 8,
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
    useSessions: true,
    cookies: {
      sameSite: "Lax",
      secure: Boolean(process.env.NEXT_PUBLIC_CMS_URL?.trim().startsWith("https://")),
    },
    forgotPassword: {
      generateEmailSubject: () => "Talentwave Digital CMS — Password Reset Instructions",
      generateEmailHTML: (args) => {
        const env = getEnv();
        const resetUrl = `${env.NEXT_PUBLIC_CMS_URL}/admin/reset/${encodeURIComponent(args?.token || "")}`;
        const displayName = escapeHtml(
          typeof args?.user?.name === "string" ? args.user.name : "Team Member"
        );
        return `
          <div style="font-family: Inter, Arial, sans-serif; line-height: 1.6; color: #08090B;">
            <h2>Password Reset Requested</h2>
            <p>Hello ${displayName},</p>
            <p>A password reset was requested for your Talentwave Digital CMS account.</p>
            <p><a href="${escapeHtml(resetUrl)}">Reset your password</a></p>
            <p>If you did not request this change, you can safely ignore this message.</p>
          </div>
        `;
      },
    },
  },
  access: {
    admin: ({ req }) => isActiveUser(req.user as AuthUserLike | null | undefined),
    read: readUsersAccess,
    create: ({ req, data }) => {
      const user = req.user as AuthUserLike | null | undefined;
      if (!isActiveUser(user)) {
        return false;
      }
      if (data?.role === "OWNER" && !isOwner(user)) {
        return false;
      }
      return isOwner(user) || hasPermission(user, "teamManagement", "create");
    },
    update: ({ req, id, data }) => {
      const user = req.user as AuthUserLike | null | undefined;
      if (!isActiveUser(user)) {
        return false;
      }
      if (data?.role === "OWNER" && !isOwner(user)) {
        return false;
      }
      if (isOwner(user)) {
        return true;
      }
      if (id !== undefined && String(id) === String(user.id)) {
        if (
          data &&
          ("role" in data || "permissions" in data || "isActive" in data)
        ) {
          return false;
        }
        return true;
      }
      return hasPermission(user, "teamManagement", "edit");
    },
    delete: ({ req, id }) => {
      const user = req.user as AuthUserLike | null | undefined;
      if (!user || !isOwner(user)) {
        return false;
      }
      if (id !== undefined && String(id) === String(user.id)) {
        return false;
      }
      return true;
    },
    unlock: ({ req }) => isOwner(req.user as AuthUserLike | null | undefined),
  },
  hooks: {
    beforeLogin: [
      async ({ user }) => {
        if (user?.isActive === false) {
          throw new APIError(
            "This account has been deactivated. Contact the workspace owner.",
            403,
            null,
            true
          );
        }
        return user;
      },
    ],
    afterLogin: [
      async ({ user, req }) => {
        if (!user?.id || req.context?.skipLoginAudit === true) {
          return user;
        }
        const now = new Date().toISOString();
        await req.payload.update({
          collection: "users",
          id: user.id,
          data: {
            lastLoginAt: now,
          },
          overrideAccess: true,
          req,
          context: {
            skipUserAudit: true,
            allowSystemUserMutation: true,
          },
        });

        await recordAuditLog({
          req,
          action: "LOGIN",
          resource: "users",
          recordId: String(user.id),
          actorId: String(user.id),
          actorEmail: typeof user.email === "string" ? user.email : "unknown",
          summary: `User signed in (${typeof user.email === "string" ? user.email : user.id})`,
          changedFields: [],
        });
        return user;
      },
    ],
    afterLogout: [
      async ({ req }) => {
        if (req.user?.id) {
          await recordAuditLog({
            req,
            action: "LOGOUT",
            resource: "users",
            recordId: String(req.user.id),
            actorId: String(req.user.id),
            actorEmail:
              typeof req.user.email === "string" ? req.user.email : "unknown",
            summary: `User signed out (${typeof req.user.email === "string" ? req.user.email : req.user.id})`,
            changedFields: [],
          });
        }
      },
    ],
    beforeChange: [
      async ({ data, originalDoc, operation, req }) => {
        if (req.context?.allowSystemUserMutation === true) {
          return data;
        }

        const totalUsers = await req.payload.count({
          collection: "users",
          overrideAccess: true,
          req,
        });

        // Initial workspace owner bootstrap ONLY when database has zero users
        if (operation === "create" && totalUsers.totalDocs === 0) {
          return {
            ...data,
            role: "OWNER",
            isActive: true,
          };
        }

        const actor = req.user as AuthUserLike | null | undefined;
        if (!actor && operation === "create" && req.context?.allowProvisionScript !== true) {
          throw new Forbidden(req.t);
        }

        const nextData: Record<string, unknown> = { ...data };

        if (actor) {
          const actorIsOwner = isOwner(actor);

          if (!actorIsOwner) {
            if (nextData.role === "OWNER" || originalDoc?.role === "OWNER") {
              throw new Forbidden(req.t);
            }

            if (originalDoc?.id && String(originalDoc.id) === String(actor.id)) {
              if (
                "role" in nextData &&
                nextData.role !== originalDoc.role
              ) {
                throw new Forbidden(req.t);
              }
              if (
                "isActive" in nextData &&
                nextData.isActive !== originalDoc.isActive
              ) {
                throw new Forbidden(req.t);
              }
              if (
                "permissions" in nextData &&
                JSON.stringify(nextData.permissions) !==
                JSON.stringify(originalDoc.permissions)
              ) {
                throw new Forbidden(req.t);
              }
            }

            if (
              operation === "update" &&
              "isActive" in nextData &&
              nextData.isActive !== originalDoc?.isActive &&
              !hasPermission(actor, "teamManagement", "deactivate")
            ) {
              throw new Forbidden(req.t);
            }
          } else {
            // Prevent the sole active owner from accidentally self-deactivating or demoting self
            if (
              originalDoc?.id &&
              String(originalDoc.id) === String(actor.id) &&
              (nextData.isActive === false ||
                ("role" in nextData && nextData.role !== "OWNER"))
            ) {
              throw new APIError(
                "Owner cannot deactivate or demote their own active owner account.",
                400,
                null,
                true
              );
            }
          }
        }

        const resolvedRole =
          (typeof nextData.role === "string" ? nextData.role : undefined) ||
          (typeof originalDoc?.role === "string" ? originalDoc.role : undefined) ||
          "TEAM_MEMBER";

        if (resolvedRole !== "OWNER" && resolvedRole !== "TEAM_MEMBER") {
          throw new APIError(
            "Invalid role. Only OWNER and TEAM_MEMBER roles are permitted.",
            400,
            null,
            true
          );
        }

        if (resolvedRole === "TEAM_MEMBER") {
          const mergedPermissions = normalizePermissionsObject(
            nextData.permissions ?? originalDoc?.permissions
          );
          if (operation === "create" || "permissions" in nextData) {
            nextData.permissions = mergedPermissions;
          }
        }

        return nextData;
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        if (req.context?.skipUserAudit === true) {
          return doc;
        }

        // Revoke active sessions immediately upon deactivation
        if (
          operation === "update" &&
          doc.isActive === false &&
          previousDoc?.isActive !== false
        ) {
          await req.payload.update({
            collection: "users",
            id: doc.id,
            data: {
              sessions: [],
            },
            overrideAccess: true,
            req,
            context: {
              skipUserAudit: true,
              allowSystemUserMutation: true,
            },
          });

          await recordAuditLog({
            req,
            action: "USER_DEACTIVATE",
            resource: "users",
            recordId: String(doc.id),
            summary: `Deactivated account ${doc.email}`,
            changedFields: ["isActive"],
          });
          return doc;
        }

        if (operation === "create") {
          await recordAuditLog({
            req,
            action: "USER_CREATE",
            resource: "users",
            recordId: String(doc.id),
            summary: `Created ${doc.role} account (${doc.email})`,
            changedFields: ["name", "email", "role", "isActive", "permissions"],
          });
          return doc;
        }

        const changed = computeSafeChangedFields(
          previousDoc as Record<string, unknown> | undefined,
          doc as unknown as Record<string, unknown>
        );
        if (changed.length === 0) {
          return doc;
        }

        const isPermissionMutation =
          changed.includes("permissions") || changed.includes("role");

        await recordAuditLog({
          req,
          action: isPermissionMutation ? "PERMISSION_CHANGE" : "USER_UPDATE",
          resource: "users",
          recordId: String(doc.id),
          summary: `${isPermissionMutation ? "Updated permissions/role" : "Updated account"
            } for ${doc.email}`,
          changedFields: changed,
        });

        return doc;
      },
    ],
    beforeDelete: [
      async ({ id, req }) => {
        const target = await req.payload.findByID({
          collection: "users",
          id,
          overrideAccess: true,
          req,
        });
        if (target?.role === "OWNER") {
          const owners = await req.payload.count({
            collection: "users",
            where: { role: { equals: "OWNER" } },
            overrideAccess: true,
            req,
          });
          if (owners.totalDocs <= 1) {
            throw new APIError(
              "Cannot delete the sole workspace owner.",
              400,
              null,
              true
            );
          }
        }
      },
    ],
  },
  endpoints: [
    {
      path: "/change-password",
      method: "post",
      handler: async (req) => {
        const actor = req.user as
          | (AuthUserLike & { _sid?: string; email?: string })
          | null
          | undefined;

        if (!isActiveUser(actor)) {
          return Response.json(
            { error: "Authentication is required to change your password." },
            { status: 401 }
          );
        }

        let body: unknown;
        try {
          body = typeof req.json === "function" ? await req.json() : req.data;
        } catch {
          return Response.json(
            { error: "Invalid request payload. Expected JSON." },
            { status: 400 }
          );
        }

        if (!body || typeof body !== "object" || Array.isArray(body)) {
          return Response.json(
            { error: "Invalid request payload." },
            { status: 400 }
          );
        }

        const payloadBody = body as Record<string, unknown>;
        const currentPassword =
          typeof payloadBody.currentPassword === "string"
            ? payloadBody.currentPassword
            : "";
        const newPassword =
          typeof payloadBody.newPassword === "string"
            ? payloadBody.newPassword
            : "";
        const confirmPassword =
          typeof payloadBody.confirmPassword === "string"
            ? payloadBody.confirmPassword
            : "";

        if (!currentPassword) {
          return Response.json(
            { error: "Current password is required." },
            { status: 400 }
          );
        }

        if (!newPassword) {
          return Response.json(
            { error: "New password is required." },
            { status: 400 }
          );
        }

        if (!confirmPassword) {
          return Response.json(
            { error: "Password confirmation is required." },
            { status: 400 }
          );
        }

        if (newPassword !== confirmPassword) {
          return Response.json(
            { error: "New password and confirmation do not match." },
            { status: 400 }
          );
        }

        if (newPassword === currentPassword) {
          return Response.json(
            { error: "New password must be different from your current password." },
            { status: 400 }
          );
        }

        const policyResult = validateStrongPassword(newPassword);
        if (!policyResult.valid) {
          return Response.json(
            { error: policyResult.message },
            { status: 400 }
          );
        }

        const targetUser = await req.payload.findByID({
          collection: "users",
          id: actor.id,
          overrideAccess: true,
          depth: 0,
          showHiddenFields: true,
          req,
        });

        if (
          !targetUser ||
          targetUser.isActive === false ||
          typeof targetUser.email !== "string"
        ) {
          return Response.json(
            { error: "Active user account could not be verified." },
            { status: 403 }
          );
        }

        const currentSid = typeof actor._sid === "string" ? actor._sid : null;
        const priorSessions = Array.isArray(targetUser.sessions)
          ? targetUser.sessions
          : [];
        const otherSessionCount = currentSid
          ? priorSessions.filter(
              (session) =>
                Boolean(session) &&
                typeof session === "object" &&
                "id" in session &&
                session.id !== currentSid
            ).length
          : priorSessions.length;

        try {
          const verifiedLogin = await req.payload.login({
            collection: "users",
            data: {
              email: targetUser.email,
              password: currentPassword,
            },
            depth: 0,
            context: {
              skipLoginAudit: true,
            },
          });

          if (
            !verifiedLogin?.user?.id ||
            String(verifiedLogin.user.id) !== String(targetUser.id)
          ) {
            return Response.json(
              { error: "Current password is incorrect." },
              { status: 401 }
            );
          }
        } catch (err) {
          const maybeStatus =
            err && typeof err === "object" && "status" in err
              ? (err as { status?: unknown }).status
              : undefined;
          const maybeName =
            err && typeof err === "object" && "name" in err
              ? (err as { name?: unknown }).name
              : undefined;

          if (maybeStatus === 423 || maybeName === "LockedAuth") {
            return Response.json(
              {
                error:
                  "Account is temporarily locked due to too many failed attempts. Please try again later.",
              },
              { status: 423 }
            );
          }

          return Response.json(
            { error: "Current password is incorrect." },
            { status: 401 }
          );
        }

        await req.payload.update({
          collection: "users",
          id: targetUser.id,
          data: {
            password: newPassword,
          },
          overrideAccess: false,
          user: req.user,
          req,
          context: {
            skipUserAudit: true,
          },
        });

        const refreshedUser = await req.payload.findByID({
          collection: "users",
          id: targetUser.id,
          overrideAccess: true,
          depth: 0,
          showHiddenFields: true,
          req,
        });

        const updatedSessions = Array.isArray(refreshedUser?.sessions)
          ? refreshedUser.sessions
          : [];
        const preservedSessions = currentSid
          ? updatedSessions.filter(
              (session) =>
                Boolean(session) &&
                typeof session === "object" &&
                "id" in session &&
                session.id === currentSid
            )
          : [];

        await req.payload.update({
          collection: "users",
          id: targetUser.id,
          data: {
            sessions: preservedSessions,
          },
          overrideAccess: true,
          req,
          context: {
            allowSystemUserMutation: true,
            skipUserAudit: true,
          },
        });

        await recordAuditLog({
          req,
          action: "USER_UPDATE",
          resource: "users",
          recordId: String(targetUser.id),
          actorId: String(targetUser.id),
          actorEmail: targetUser.email,
          summary: `Updated account password (${targetUser.email})`,
          changedFields: ["passwordUpdated"],
        });

        return Response.json(
          {
            message:
              otherSessionCount > 0
                ? "Password updated successfully. All other active sessions have been signed out."
                : "Password updated successfully.",
            invalidatedOtherSessions: otherSessionCount,
          },
          { status: 200 }
        );
      },
    },
  ],
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
      maxLength: 100,
    },
    {
      name: "role",
      type: "select",
      required: true,
      defaultValue: "TEAM_MEMBER",
      options: USER_ROLES.map((r) => ({
        label: r === "OWNER" ? "Owner (Full Control)" : "Team Member (Scoped Permissions)",
        value: r,
      })),
      access: {
        read: canReadSelfOrManageTeam,
        create: ({ req }) => {
          const user = req.user as AuthUserLike | null | undefined;
          return isOwner(user);
        },
        update: ({ req }) => {
          const user = req.user as AuthUserLike | null | undefined;
          return isOwner(user);
        },
      },
      admin: {
        position: "sidebar",
        description:
          "Only OWNER can assign roles. There are no client accounts in this CMS.",
      },
    },
    {
      name: "isActive",
      label: "Active Account",
      type: "checkbox",
      required: true,
      defaultValue: true,
      access: {
        read: canReadSelfOrManageTeam,
        create: teamGovernanceFieldCreateAccess,
        update: canManageActivation,
      },
      admin: {
        position: "sidebar",
        description:
          "Inactive users cannot log in and have existing sessions revoked.",
      },
    },
    {
      name: "lastLoginAt",
      label: "Last Signed In",
      type: "date",
      admin: {
        position: "sidebar",
        readOnly: true,
        date: {
          pickerAppearance: "dayAndTime",
        },
      },
    },
    {
      name: "notes",
      label: "Internal Team Notes",
      type: "textarea",
      maxLength: 500,
      access: {
        read: ({ req }) =>
          isOwner(req.user as AuthUserLike) ||
          hasPermission(req.user as AuthUserLike, "teamManagement", "view"),
        create: teamGovernanceFieldCreateAccess,
        update: teamGovernanceFieldWriteAccess,
      },
    },
    {
      name: "permissions",
      label: "Module & Publishing Permissions",
      type: "group",
      access: {
        read: canReadSelfOrManageTeam,
        create: teamGovernanceFieldCreateAccess,
        update: teamGovernanceFieldWriteAccess,
      },
      admin: {
        condition: (data) => data?.role !== "OWNER",
        description:
          "Granular per-module permissions for TEAM_MEMBER accounts. Publishing authority is configured separately.",
      },
      fields: buildPermissionFieldGroups(),
    },
  ],
};
