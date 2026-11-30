import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { getPayload } from "payload";
import config from "../src/payload.config";
import { runLegacyMigration } from "../src/lib/migration/legacyMigrator";

async function main() {
  const args = new Set(process.argv.slice(2));
  const wantExecute =
    args.has("--execute") && args.has("--confirm-execute");

  if (args.has("--execute") && !args.has("--confirm-execute")) {
    throw new Error(
      "Execution requires both '--execute' and '--confirm-execute'. Defaulting is strictly read-only dry-run."
    );
  }

  const prisma = new PrismaClient();
  const payload = await getPayload({ config });

  try {
    const report = await runLegacyMigration(prisma, payload, {
      execute: wantExecute,
      confirmExecute: wantExecute,
    });
    console.log(JSON.stringify(report, null, 2));

    if (!report.schemaCompatible) {
      process.exitCode = 1;
    }
  } finally {
    await prisma.$disconnect();
    await payload.destroy();
    process.exit(process.exitCode ?? 0);
  }
}

main().catch((err) => {
  console.error("Migration CLI failed:", err);
  process.exit(1);
});
