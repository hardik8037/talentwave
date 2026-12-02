import "dotenv/config";
import { getPayload } from "payload";
import config from "../src/payload.config";
import { runCorePagesMigration } from "../src/lib/migration/corePagesMigrator";

async function main() {
  const args = new Set(process.argv.slice(2));
  const wantExecute = args.has("--execute") && args.has("--confirm-execute");
  const overwriteExisting = args.has("--overwrite-existing");

  if (args.has("--execute") && !args.has("--confirm-execute")) {
    throw new Error(
      "Execution requires both '--execute' and '--confirm-execute'. Defaulting is strictly read-only dry-run."
    );
  }

  const payload = await getPayload({ config });

  try {
    const report = await runCorePagesMigration(payload, {
      execute: wantExecute,
      confirmExecute: wantExecute,
      overwriteExisting,
    });
    console.log(JSON.stringify(report, null, 2));
  } finally {
    await payload.destroy();
    process.exit(process.exitCode ?? 0);
  }
}

main().catch((err) => {
  console.error(
    "Core pages migration failed:",
    err instanceof Error ? err.message : err
  );
  process.exit(1);
});