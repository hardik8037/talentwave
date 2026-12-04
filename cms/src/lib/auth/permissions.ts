import type { Access, FieldAccess, Where } from "payload";

export const USER_ROLES = ["OWNER", "TEAM_MEMBER"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const PERMISSION_MODULES = {
  dashboard: ["view"],
  services: ["view", "create", "edit", "delete"],
  blogs: ["view", "create", "edit", "delete"],
  categories: ["view", "create", "edit", "delete"],
  pages: ["view", "create", "edit", "delete"],
  portfolioProjects: ["view", "create", "edit", "delete"],
  media: ["view", "upload", "edit", "delete"],
  inquiries: ["view", "update", "delete"],
  seo: ["view", "edit"],
  websiteSettings: ["view", "edit"],
  teamManagement: ["view", "create", "edit", "deactivate"],
  auditLogs: ["view"],
  publishing: ["publish", "unpublish", "archive"],
} as const;

export type PermissionModule = keyof typeof PERMISSION_MODULES;
export type ModuleAction<M extends PermissionModule> =
  (typeof PERMISSION_MODULES)[M][number];

export type UserPermissions = {
  [M in PermissionModule]?: {
    [A in ModuleAction<M>]?: boolean;
  };
};

export interface AuthUserLike {
  id: string;
  email?: string | null;
  name?: string | null;
  role?: UserRole | string | null;
  isActive?: boolean | null;
  permissions?: UserPermissions | null;
}

export function isActiveUser(user: AuthUserLike | null | undefined): user is AuthUserLike {
  return Boolean(user && user.id && user.isActive !== false);
}

export function isOwner(user: AuthUserLike | null | undefined): boolean {
  return isActiveUser(user) && user.role === "OWNER";
}

export function hasPermission<M extends PermissionModule>(
  user: AuthUserLike | null | undefined,
  module: M,
  action: ModuleAction<M>
): boolean {
  if (!isActiveUser(user)) {
    return false;
  }
  if (user.role === "OWNER") {
    return true;
  }
  const modulePerms = user.permissions?.[module] as
    | Record<string, boolean | undefined>
    | undefined;
  return modulePerms?.[action] === true;
}

export function hasAnyMediaConsumerPermission(
  user: AuthUserLike | null | undefined
): boolean {
  return (
    hasPermission(user, "media", "view") ||
    hasPermission(user, "services", "view") ||
    hasPermission(user, "blogs", "view") ||
    hasPermission(user, "categories", "view") ||
    hasPermission(user, "pages", "view") ||
    hasPermission(user, "portfolioProjects", "view") ||
    hasPermission(user, "websiteSettings", "view")
  );
}

/**
 * Checks if incoming payload data requests a publishing/unpublishing/archiving state change.
 */
export function hasPublishAuthorityForMutation(
  user: AuthUserLike | null | undefined,
  data: Record<string, unknown> | undefined
): boolean {
  if (!isActiveUser(user)) {
    return false;
  }
  if (isOwner(user)) {
    return true;
  }
  if (!data) {
    return true;
  }

  const requestedPayloadStatus = data._status;
  const requestedEditorialStatus = data.editorialStatus;

  if (
    requestedPayloadStatus === "published" ||
    requestedEditorialStatus === "published"
  ) {
    return hasPermission(user, "publishing", "publish");
  }

  if (requestedEditorialStatus === "archived") {
    return hasPermission(user, "publishing", "archive");
  }

  return true;
}

export function publishedOnlyWhere(): Where {
  return {
    and: [
      { editorialStatus: { equals: "published" } },
      { _status: { equals: "published" } },
    ],
  };
}

export function buildEditorialCollectionAccess(
  module: "services" | "blogs" | "pages" | "portfolioProjects"
): {
  read: Access;
  create: Access;
  update: Access;
  delete: Access;
  readVersions: Access;
} {
  return {
    read: ({ req }) => {
      const user = req.user as AuthUserLike | null | undefined;
      if (!user) {
        return publishedOnlyWhere();
      }
      return hasPermission(user, module, "view");
    },
    create: ({ req, data }) => {
      const user = req.user as AuthUserLike | null | undefined;
      if (!hasPermission(user, module, "create")) {
        return false;
      }
      return hasPublishAuthorityForMutation(
        user,
        data as Record<string, unknown> | undefined
      );
    },
    update: ({ req, data }) => {
      const user = req.user as AuthUserLike | null | undefined;
      if (!hasPermission(user, module, "edit")) {
        return false;
      }
      return hasPublishAuthorityForMutation(
        user,
        data as Record<string, unknown> | undefined
      );
    },
    delete: ({ req }) =>
      hasPermission(req.user as AuthUserLike | null | undefined, module, "delete"),
    readVersions: ({ req }) =>
      hasPermission(req.user as AuthUserLike | null | undefined, module, "view"),
  };
}

export const ownerOnlyFieldAccess: FieldAccess = ({ req }) =>
  isOwner(req.user as AuthUserLike | null | undefined);

export const seoReadFieldAccess: FieldAccess = ({ req }) => {
  const user = req.user as AuthUserLike | null | undefined;
  if (!user) {
    // Public read queries are already constrained by collection-level read access
    return true;
  }
  return hasPermission(user, "seo", "view");
};

export const seoEditFieldAccess: FieldAccess = ({ req }) =>
  hasPermission(req.user as AuthUserLike | null | undefined, "seo", "edit");

export function buildDefaultTeamMemberPermissions(): Required<{
  [M in PermissionModule]: Record<ModuleAction<M>, boolean>;
}> {
  const result = {} as Record<string, Record<string, boolean>>;
  for (const [mod, actions] of Object.entries(PERMISSION_MODULES)) {
    result[mod] = {};
    for (const action of actions) {
      result[mod][action] = false;
    }
  }
  return result as Required<{
    [M in PermissionModule]: Record<ModuleAction<M>, boolean>;
  }>;
}
