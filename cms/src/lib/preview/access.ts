import {
  createLocalReq,
  type Payload,
  type TypedUser,
} from "payload";

import {
  hasPermission,
  isActiveUser,
  type AuthUserLike,
} from "@/lib/auth/permissions";

import type { PreviewTokenClaims } from "./token";

const COLLECTION_PERMISSION = {
  pages: "pages",
  services: "services",
  "blog-posts": "blogs",
} as const;

type PreviewDocument = Record<string, unknown>;

interface AuthorizePreviewInput {
  payload: Payload;
  headers: Headers;
  claims: PreviewTokenClaims;
}

function getAuthUser(user: TypedUser): AuthUserLike {
  return user as unknown as AuthUserLike;
}

export async function authorizePreviewRequest({
  payload,
  headers,
  claims,
}: AuthorizePreviewInput): Promise<PreviewDocument | null> {
  try {
    // Build a valid Payload request before authenticating the session.
    const authReq = await createLocalReq(
      {
        req: { headers },
      },
      payload,
    );

    const authResult = await payload.auth({
      canSetHeaders: false,
      headers,
      req: authReq,
    });

    const user = authResult.user;

    if (!user || String(user.id) !== claims.sub) {
      return null;
    }

    const authUser = getAuthUser(user);

    if (!isActiveUser(authUser)) {
      return null;
    }

    const permissionModule = COLLECTION_PERMISSION[claims.collection];

    if (!hasPermission(authUser, permissionModule, "view")) {
      return null;
    }

    // Rebuild the Local API request with the authenticated user.
    const localReq = await createLocalReq(
      {
        req: { headers },
        user,
      },
      payload,
    );

    const document = await payload.findByID({
      collection: claims.collection,
      id: claims.doc,
      draft: true,
      depth: 2,
      disableErrors: true,
      overrideAccess: false,
      req: localReq,
    });

    if (!document) {
      return null;
    }

    const previewDocument = document as unknown as PreviewDocument;

    // Both draft and in_review use Payload's _status: "draft".
    // Archived content also uses that Payload status, so check both fields.
    if (
      previewDocument._status !== "draft" ||
      !["draft", "in_review"].includes(
        String(previewDocument.editorialStatus),
      )
    ) {
      return null;
    }

    return previewDocument;
  } catch {
    // Deny access on authentication, lookup, or authorization errors.
    return null;
  }
}
