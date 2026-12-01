import { syncCmsMediaToPublic } from "../src/lib/cms/media-mirror";

async function main() {
  const result = await syncCmsMediaToPublic();
  console.log(
    JSON.stringify(
      {
        status: "ok",
        syncedCount: result.syncedCount,
        reusedCount: result.reusedCount,
        skippedCount: result.skippedCount,
        manifestPath: result.manifestPath,
        outputDir: result.outputDir,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error("CMS media mirror failed:", err);
  process.exit(1);
});
