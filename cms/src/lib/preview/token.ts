import {
  createHmac,
  randomUUID,
  timingSafeEqual,
} from "node:crypto";

import { getEnv } from "@/lib/env";

export const PREVIEW_TOKEN_TTL_SECONDS = 5 * 60;

export const PREVIEW_COLLECTIONS = [
  "pages",
  "services",
  "blog-posts",
] as const;

export type PreviewCollection =
  (typeof PREVIEW_COLLECTIONS)[number];

export interface PreviewTokenClaims {
  v: 1;
  sub: string;
  collection: PreviewCollection;
  doc: string;
  iat: number;
  exp: number;
  jti: string;
}

export interface CreatePreviewTokenInput {
  userId: string | number;
  collection: PreviewCollection;
  documentId: string | number;
}

function getSigningKey(): string {
  return getEnv().PAYLOAD_SECRET;
}

function sign(value: string): Buffer {
  return createHmac("sha256", getSigningKey())
    .update(value)
    .digest();
}

function isPreviewCollection(
  value: unknown,
): value is PreviewCollection {
  return (
    typeof value === "string" &&
    PREVIEW_COLLECTIONS.includes(value as PreviewCollection)
  );
}

function isValidClaims(
  value: unknown,
): value is PreviewTokenClaims {
  if (!value || typeof value !== "object") {
    return false;
  }

  const claims = value as Record<string, unknown>;

  return (
    claims.v === 1 &&
    typeof claims.sub === "string" &&
    claims.sub.length > 0 &&
    claims.sub.length <= 128 &&
    isPreviewCollection(claims.collection) &&
    typeof claims.doc === "string" &&
    claims.doc.length > 0 &&
    claims.doc.length <= 128 &&
    Number.isSafeInteger(claims.iat) &&
    Number.isSafeInteger(claims.exp) &&
    typeof claims.jti === "string" &&
    claims.jti.length > 0 &&
    claims.jti.length <= 64
  );
}

export function createPreviewToken(
  input: CreatePreviewTokenInput,
): string {
  const userId = String(input.userId);
  const documentId = String(input.documentId);

  if (!userId || userId.length > 128) {
    throw new Error("Invalid preview token user ID.");
  }

  if (!documentId || documentId.length > 128) {
    throw new Error("Invalid preview token document ID.");
  }

  if (!isPreviewCollection(input.collection)) {
    throw new Error("Invalid preview token collection.");
  }

  const now = Math.floor(Date.now() / 1000);

  const claims: PreviewTokenClaims = {
    v: 1,
    sub: userId,
    collection: input.collection,
    doc: documentId,
    iat: now,
    exp: now + PREVIEW_TOKEN_TTL_SECONDS,
    jti: randomUUID(),
  };

  const encodedPayload = Buffer
    .from(JSON.stringify(claims))
    .toString("base64url");

  const signature = sign(encodedPayload).toString("base64url");

  return `${encodedPayload}.${signature}`;
}

export function verifyPreviewToken(
  token: string,
): PreviewTokenClaims | null {
  if (
    typeof token !== "string" ||
    token.length === 0 ||
    token.length > 2048
  ) {
    return null;
  }

  const parts = token.split(".");

  if (parts.length !== 2) {
    return null;
  }

  const [encodedPayload, encodedSignature] = parts;

  if (
    !/^[A-Za-z0-9_-]+$/.test(encodedPayload) ||
    !/^[A-Za-z0-9_-]+$/.test(encodedSignature)
  ) {
    return null;
  }

  try {
    const suppliedSignature = Buffer.from(
      encodedSignature,
      "base64url",
    );

    const expectedSignature = sign(encodedPayload);

    if (
      suppliedSignature.length !== expectedSignature.length ||
      !timingSafeEqual(suppliedSignature, expectedSignature)
    ) {
      return null;
    }

    const decodedPayload = Buffer.from(
      encodedPayload,
      "base64url",
    ).toString("utf8");

    const claims: unknown = JSON.parse(decodedPayload);

    if (!isValidClaims(claims)) {
      return null;
    }

    const now = Math.floor(Date.now() / 1000);

    if (
      claims.iat > now + 30 ||
      claims.exp <= now ||
      claims.exp <= claims.iat ||
      claims.exp - claims.iat > PREVIEW_TOKEN_TTL_SECONDS
    ) {
      return null;
    }

    return claims;
  } catch {
    return null;
  }
}
