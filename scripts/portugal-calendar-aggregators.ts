/**
 * Porto event import from Luma, Meetup, Eventbrite and Gancio. Logic: lib/events/aggregators.ts.
 * Daily run: /api/cron/portugal-calendar-import.
 *
 *   npx tsx scripts/portugal-calendar-aggregators.ts --dry-run
 *   npx tsx scripts/portugal-calendar-aggregators.ts
 */
import { config } from "dotenv";

config({ path: ".env.local" });

import("../lib/events/aggregators")
  .then(({ runAggregatorImport }) =>
    runAggregatorImport({ dryRun: process.argv.includes("--dry-run"), withImages: process.argv.includes("--images") })
  )
  .then((summary) => console.log("[aggregators]", JSON.stringify(summary)))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
