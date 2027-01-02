/**
 * Client preview layout vs server JPEG (PT en/ru). Requires: playwright chromium, pixelmatch.
 * npx tsx scripts/test-country-mark-client-parity.ts
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import { chromium } from "playwright";
import { renderCountryMarkCard } from "../lib/countries/country-mark-card";
import { countryMarkPreviewFixtureHtml } from "./lib/country-mark-preview-fixture-html";
import { countryStoryPhotoWebPath } from "../lib/countries/country-mark-layout";

/** Server JPEG may differ slightly (Satori text + band fringe pass); allow modest drift. */
const MAX_MISMATCH_RATIO = 0.15;
const STATS = { ordinal: 3, total: 3, continents: 2 };

async function serverPng(code: string, lang: "en" | "ru"): Promise<Buffer> {
  const { buffer } = await renderCountryMarkCard(code, lang, "story", STATS, "full");
  const { default: sharp } = await import("sharp");
  return sharp(buffer).png().toBuffer();
}

function storyPhotoDataUrl(code: string): string {
  const photo = path.join(process.cwd(), "public", countryStoryPhotoWebPath(code));
  const buf = fs.readFileSync(photo);
  return `data:image/webp;base64,${buf.toString("base64")}`;
}

async function clientPng(code: string, lang: "en" | "ru"): Promise<Buffer> {
  const html = countryMarkPreviewFixtureHtml(code, lang, STATS, storyPhotoDataUrl(code));
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    await page.setContent(html, { waitUntil: "networkidle" });
    await page.waitForTimeout(200);
    return await page.locator(".card").screenshot({ type: "png" });
  } finally {
    await browser.close();
  }
}

function mismatchRatio(a: Buffer, b: Buffer): number {
  const imgA = PNG.sync.read(a);
  const imgB = PNG.sync.read(b);
  assert.equal(imgA.width, imgB.width);
  assert.equal(imgA.height, imgB.height);
  const diff = new PNG({ width: imgA.width, height: imgA.height });
  const pixels = pixelmatch(imgA.data, imgB.data, diff.data, imgA.width, imgA.height, { threshold: 0.15 });
  return pixels / (imgA.width * imgA.height);
}

async function main() {
  for (const lang of ["en", "ru"] as const) {
    const code = "PT";
    const [server, client] = await Promise.all([serverPng(code, lang), clientPng(code, lang)]);
    const ratio = mismatchRatio(server, client);
    console.log(`PT/${lang} mismatch ratio: ${(ratio * 100).toFixed(2)}%`);
    assert.ok(ratio <= MAX_MISMATCH_RATIO, `PT ${lang} visual drift ${ratio} > ${MAX_MISMATCH_RATIO}`);
  }
  console.log("country-mark-client-parity: ok");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});