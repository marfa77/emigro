/**
 * Hikes, concerts, races and matches for the Porto calendar. Logic: lib/events/local-import.ts.
 * Daily run: /api/cron/portugal-local-import. Never posts to Telegram.
 *
 *   npx tsx scripts/portugal-calendar-local.ts --dry-run [--only=running,liga]
 */
import { config } from "dotenv";

config({ path: ".env.local" });
const only = process.argv.find((arg) => arg.startsWith("--only="))?.slice(7).split(",");

import("../lib/events/local-import")
  .then(({ runLocalImport }) => runLocalImport({ dryRun: process.argv.includes("--dry-run"), only }))
  .then((summary) => console.log("[local-import]", JSON.stringify(summary)))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
