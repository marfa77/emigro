/**
 * WCAG contrast beside white title glyphs on PT hero (exported JPEGs).
 * npx tsx scripts/test-country-mark-contrast.ts
 */
import assert from "node:assert/strict";
import { renderCountryMarkCard } from "../lib/countries/country-mark-card";
import {
  MARK_TITLE_BELOW_MAX,
  measureCountryMarkTitleContrast,
} from "../lib/countries/country-mark-contrast";
import { DEFAULT_MARK_STATS } from "../lib/countries/country-mark-types";

async function measure(label: string, buf: Buffer, format: "story" | "square", lang: "en" | "ru") {
  const { min, p5, below, n } = await measureCountryMarkTitleContrast(buf, format, lang);
  assert.ok(n > 100, `${label} too few samples (${n})`);
  const p1 = p5; // p5 gate; `min` is diagnostic (single-pixel annulus outliers).
  console.log(
    `${label}: min=${min.toFixed(2)}:1 p5=${p5.toFixed(2)}:1 below4.5=${(below * 100).toFixed(1)}% (n=${n})`
  );
  assert.ok(p1 >= 4.5, `${label} p5 contrast ${p5.toFixed(2)}`);
  assert.ok(below <= MARK_TITLE_BELOW_MAX, `${label} ${(below * 100).toFixed(1)}% pixels <4.5:1`);
  return { p5, min, below };
}

async function main() {
  const stats = DEFAULT_MARK_STATS;
  for (const lang of ["en", "ru"] as const) {
    for (const format of ["square", "story"] as const) {
      const { buffer } = await renderCountryMarkCard("PT", lang, format, stats, "full");
      await measure(`PT/${lang}/${format}`, buffer, format, lang);
    }
  }
  console.log("country-mark-contrast: ok");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});