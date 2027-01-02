/**
 * Side-by-side server JPEG vs client fixture for PT, GE, JP (en + ru).
 * CARD_ARTIFACT_DIR=/opt/cursor/artifacts npx tsx scripts/save-country-mark-parity-screenshots.ts
 */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { renderCountryMarkCard } from "../lib/countries/country-mark-card";
import { countryMarkPreviewFixtureHtml } from "./lib/country-mark-preview-fixture-html";
import { countryStoryPhotoWebPath } from "../lib/countries/country-mark-layout";

const outDir = process.env.CARD_ARTIFACT_DIR ?? "/opt/cursor/artifacts";
const STATS = { ordinal: 7, total: 7, continents: 3 };
const CASES = [
  ["PT", "en"],
  ["PT", "ru"],
  ["GE", "en"],
  ["GE", "ru"],
  ["JP", "en"],
  ["JP", "ru"],
] as const;

function storyPhotoDataUrl(code: string): string {
  const photo = path.join(process.cwd(), "public", countryStoryPhotoWebPath(code));
  const buf = fs.readFileSync(photo);
  return `data:image/webp;base64,${buf.toString("base64")}`;
}

async function clientShot(code: string, lang: "en" | "ru"): Promise<Buffer> {
  const html = countryMarkPreviewFixtureHtml(code, lang, STATS, storyPhotoDataUrl(code));
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    await page.setContent(html, { waitUntil: "networkidle" });
    await page.waitForTimeout(150);
    return await page.locator(".card").screenshot({ type: "png" });
  } finally {
    await browser.close();
  }
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const { default: sharp } = await import("sharp");
  for (const [code, lang] of CASES) {
    const { buffer: jpg } = await renderCountryMarkCard(code, lang, "story", STATS, "full");
    const client = await clientShot(code, lang);
    const server = await sharp(jpg).png().toBuffer();
    const w = 1080;
    const h = 1920;
    const side = await sharp({
      create: {
        width: w * 2 + 24,
        height: h + 48,
        channels: 3,
        background: { r: 24, g: 36, b: 56 },
      },
    })
      .composite([
        { input: server, left: 12, top: 24 },
        { input: client, left: w + 12, top: 24 },
      ])
      .jpeg({ quality: 90 })
      .toBuffer();
    const file = path.join(outDir, `country-mark-parity-${code}-${lang}.jpg`);
    fs.writeFileSync(file, side);
    console.log(file);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});