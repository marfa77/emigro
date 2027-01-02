/**
 * Local render phase timings. Example: npx tsx scripts/profile-country-mark-card.ts PT GE TH JP MA
 */
import { renderCountryMarkCard } from "../lib/countries/country-mark-card";

const codes = (process.argv.slice(2).length ? process.argv.slice(2) : ["PT", "GE", "TH", "JP", "MA"]).map((c) =>
  c.toUpperCase()
);

async function main() {
  const stats = { ordinal: 3, total: 3, continents: 2 };
  const rows: Record<string, unknown>[] = [];
  for (const code of codes) {
    const { profile } = await renderCountryMarkCard(code, "en", "story", stats, "full", true);
    rows.push({ code, ...profile });
  }
  console.table(rows);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});