import "dotenv/config";
import { getPayload } from "payload";
import config from "../src/payload.config";
import { getEnv } from "../src/lib/env";
import { getR2ReadinessSummary } from "../src/lib/storage/r2";

async function main() {
  const env = getEnv();
  const r2 = getR2ReadinessSummary();
  const payload = await getPayload({ config });

  try {
    const result = await payload.db.pool.query<{
      ok: number;
      current_database: string;
      server_version: string;
    }>(
      "SELECT 1 AS ok, current_database() AS current_database, version() AS server_version"
    );

    const row = result.rows[0];
    if (!row || row.ok !== 1) {
      throw new Error("PostgreSQL health query failed.");
    }

    if (row.current_database !== "talentwave_payload") {
      throw new Error(
        `Safety check failed: expected 'talentwave_payload', connected to '${row.current_database}'.`
      );
    }

    console.log(
      JSON.stringify(
        {
          status: "ok",
          environment: env.NODE_ENV,
          cmsUrl: env.NEXT_PUBLIC_CMS_URL,
          dbPushEnabled: env.PAYLOAD_DB_PUSH,
          database: {
            name: row.current_database,
            connected: true,
            idType: payload.db.idType,
          },
          r2Readiness: r2,
          collectionsRegistered: payload.config.collections.map((c) => c.slug),
        },
        null,
        2
      )
    );
  } finally {
    await payload.destroy();
  }
}

main()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error("Phase 1 foundation verification failed:", error);
    process.exit(1);
  });
