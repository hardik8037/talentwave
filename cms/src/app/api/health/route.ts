import config from "@payload-config";
import { NextResponse } from "next/server";
import { getPayload } from "payload";
import { getEnv } from "@/lib/env";
import { getR2ReadinessSummary } from "@/lib/storage/r2";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const env = getEnv();
    const payload = await getPayload({ config });

    const dbResult = await payload.db.pool.query<{
      current_database: string;
      ok: number;
    }>("SELECT 1 AS ok, current_database() AS current_database");

    const row = dbResult.rows[0];
    const r2 = getR2ReadinessSummary();

    return NextResponse.json({
      status: "ok",
      service: "talentwave-cms",
      phase: "phase-2-core-cms",
      environment: env.NODE_ENV,
      database: {
        connected: row?.ok === 1,
        name: row?.current_database ?? "unknown",
        idType: "uuid",
      },
      storage: {
        provider: "cloudflare-r2",
        ...r2,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown CMS foundation error";
    return NextResponse.json(
      {
        status: "error",
        message,
      },
      { status: 500 }
    );
  }
}
