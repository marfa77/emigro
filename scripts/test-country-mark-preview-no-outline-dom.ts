/**
 * In-app preview fixture must not stack black Satori outline copies (regression).
 * npx tsx scripts/test-country-mark-preview-no-outline-dom.ts
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { countryMarkPreviewFixtureHtml } from "./lib/country-mark-preview-fixture-html";
import { countryMarkPhotoWebPath } from "../lib/countries/country-mark-layout";
import { DEFAULT_MARK_STATS } from "../lib/countries/country-mark-types";

async function main() {
  const code = "PT";
  const lang = "en";
  const web = countryMarkPhotoWebPath(code, "square");
  const photo = `data:image/webp;base64,${fs.readFileSync(path.join(process.cwd(), "public", web)).toString("base64")}`;
  const html = countryMarkPreviewFixtureHtml(code, lang, DEFAULT_MARK_STATS, photo, "square");
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1120, height: 1120 } });
    await page.setContent(html, { waitUntil: "networkidle" });
    const blackCopies = await page.locator(".heroText div").count();
    assert.equal(blackCopies, 0, `expected no nested outline divs, got ${blackCopies}`);
    const heroTexts = await page.locator(".heroText").count();
    assert.ok(heroTexts >= 5, "fixture should expose hero text lines");
  } finally {
    await browser.close();
  }
  console.log("country-mark-preview-no-outline-dom: ok");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});