import config from "@payload-config";
import type { Metadata } from "next";
import { unstable_noStore as noStore } from "next/cache";
import { headers } from "next/headers";
import { getPayload } from "payload";
import React from "react";

import { LivePreviewDocument } from "@/components/preview/LivePreviewDocument";
import { PreviewUnavailable } from "@/components/preview/PreviewChrome";
import { authorizePreviewRequest } from "@/lib/preview/access";
import { loadPreviewShellContext } from "@/lib/preview/data";
import { verifyPreviewToken } from "@/lib/preview/token";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

export const metadata: Metadata = {
  title: "Draft Preview — Talentwave Digital",
  robots: {
    index: false,
    follow: false,
  },
};

interface PreviewPageProps {
  searchParams: Promise<{
    token?: string | string[];
    live?: string | string[];
  }>;
}

export default async function CmsDraftPreviewPage({
  searchParams,
}: PreviewPageProps) {
  noStore();

  const resolvedSearchParams = await searchParams;
  const rawToken =
    typeof resolvedSearchParams.token === "string"
      ? resolvedSearchParams.token.trim()
      : "";
  const initialIsLiveMode = resolvedSearchParams.live === "1";

  const claims = verifyPreviewToken(rawToken);
  if (!claims) {
    return (
      <PreviewUnavailable reason="Your preview token is missing, invalid, or expired. Re-open Preview from the document in Payload CMS to generate a fresh 5-minute link." />
    );
  }

  const requestHeaders = await headers();
  const payload = await getPayload({ config });

  const document = await authorizePreviewRequest({
    payload,
    headers: requestHeaders,
    claims,
  });

  if (!document) {
    return (
      <PreviewUnavailable reason="Preview is unavailable because your CMS session is invalid, lacks view permission, or this document is published, archived, or deleted." />
    );
  }

  const rawTemplate =
    claims.collection === "pages" && typeof document.pageTemplate === "string"
      ? document.pageTemplate
      : null;

  const shell = await loadPreviewShellContext({
    payload,
    headers: requestHeaders,
    collection: claims.collection,
    pageTemplate: rawTemplate,
  });

  return (
    <LivePreviewDocument
      collection={claims.collection}
      documentId={claims.doc}
      initialDocument={document}
      shell={shell}
      initialIsLiveMode={initialIsLiveMode}
    />
  );
}
