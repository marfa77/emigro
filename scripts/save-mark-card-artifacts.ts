import fs from "node:fs";
import path from "node:path";
import { renderCountryMarkCard } from "../lib/countries/country-mark-card";

const outDir = process.env.CARD_ARTIFACT_DIR ?? "/opt/cursor/artifacts";

type Row = {
  file: string;
  code: string;
  lang: "en" | "ru";
  format: "story" | "square";
  stats: { ordinal: number; total: number; continents: number };
};

const rows: Row[] = [
  { file: "country-unlock-ma-51-story-en.jpg", code: "MA", lang: "en", format: "story", stats: { ordinal: 51, total: 51, continents: 4 } },
  { file: "country-unlock-ma-51-square-en.jpg", code: "MA", lang: "en", format: "square", stats: { ordinal: 51, total: 51, continents: 4 } },
  { file: "country-unlock-th-12-story-en.jpg", code: "TH", lang: "en", format: "story", stats: { ordinal: 12, total: 12, continents: 3 } },
  { file: "country-unlock-ge-7-story-en.jpg", code: "GE", lang: "en", format: "story", stats: { ordinal: 7, total: 7, continents: 2 } },
  { file: "country-unlock-ba-long-name-story-en.jpg", code: "BA", lang: "en", format: "story", stats: { ordinal: 12, total: 12, continents: 3 } },
  { file: "country-unlock-ma-51-story-ru.jpg", code: "MA", lang: "ru", format: "story", stats: { ordinal: 51, total: 51, continents: 4 } },
];

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  for (const row of rows) {
    const { buffer: buf } = await renderCountryMarkCard(row.code, row.lang, row.format, row.stats);
    const dest = path.join(outDir, row.file);
    fs.writeFileSync(dest, buf);
    console.log(dest, buf.length);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});