import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { DEMO_MARK_STATS } from "../lib/countries/country-mark-types";
import { renderCountryMarkCard } from "../lib/countries/country-mark-card";

async function main() {
  const cases: { code: string; lang: "en" | "ru"; format: "story" | "square" | "wide"; stats: typeof DEMO_MARK_STATS }[] = [
    { code: "MA", lang: "en", format: "story", stats: DEMO_MARK_STATS },
    { code: "MA", lang: "en", format: "square", stats: DEMO_MARK_STATS },
    { code: "BA", lang: "en", format: "story", stats: { ordinal: 12, total: 12, continents: 3 } },
    { code: "GB", lang: "en", format: "wide", stats: { ordinal: 28, total: 28, continents: 4 } },
    { code: "DO", lang: "ru", format: "story", stats: { ordinal: 7, total: 7, continents: 2 } },
  ];

  for (const c of cases) {
    const { buffer: buf } = await renderCountryMarkCard(c.code, c.lang, c.format, c.stats);
    assert.ok(buf.length > 8_000, `${c.code}/${c.format}/${c.lang}`);
  }

  const outDir = process.env.CARD_ARTIFACT_DIR ?? "/opt/cursor/artifacts";
  fs.mkdirSync(outDir, { recursive: true });
  const storyMa = (await renderCountryMarkCard("MA", "en", "story", DEMO_MARK_STATS)).buffer;
  const squareMa = (await renderCountryMarkCard("MA", "en", "square", DEMO_MARK_STATS)).buffer;
  const storyBa = (await renderCountryMarkCard("BA", "en", "story", { ordinal: 12, total: 12, continents: 3 })).buffer;
  fs.writeFileSync(path.join(outDir, "country-unlock-ma-51-story.jpg"), storyMa);
  fs.writeFileSync(path.join(outDir, "country-unlock-ma-51-square.jpg"), squareMa);
  fs.writeFileSync(path.join(outDir, "country-unlock-ba-long-name-story.jpg"), storyBa);
  console.log("country mark card: ok", outDir);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});