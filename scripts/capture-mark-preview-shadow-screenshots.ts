/**
 * Before/after mobile preview + export for PR review.
 * npx tsx scripts/capture-mark-preview-shadow-screenshots.ts
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { chromium } from "playwright";
import { renderCountryMarkCard } from "../lib/countries/country-mark-card";
import { countryMarkPhotoWebPath, markCanvas, markHeroTextShadowBrowser } from "../lib/countries/country-mark-layout";
import { countryMarkPreviewFixtureHtml } from "./lib/country-mark-preview-fixture-html";
import { DEFAULT_MARK_STATS } from "../lib/countries/country-mark-types";
import { COPIES } from "../lib/countries/copy";
import { countryFlag, countryName } from "../lib/countries/list";

const OUT = "/opt/cursor/artifacts/countries-mark/preview-shadow-fix";
const MOBILE_W = 390;
const CODES = ["PT", "EG", "MU"] as const;

function photoDataUrl(code: string): string {
  const web = countryMarkPhotoWebPath(code, "square");
  const buf = fs.readFileSync(path.join(process.cwd(), "public", web));
  return `data:image/webp;base64,${buf.toString("base64")}`;
}

/** Legacy 48-copy OG outline (pre round-9 browser fix). */
function legacyOutlinePreviewHtml(code: string, lang: "en" | "ru"): string {
  const base = countryMarkPreviewFixtureHtml(code, lang, DEFAULT_MARK_STATS, photoDataUrl(code), "square");
  const offsets: string[] = [];
  for (const r of [1, 2, 3, 4, 5, 6]) {
    for (const [dx, dy] of [
      [0, r],
      [0, -r],
      [r, 0],
      [-r, 0],
      [r, r],
      [r, -r],
      [-r, r],
      [-r, -r],
    ]) {
      offsets.push(`[${dx}px,${dy}px]`);
    }
  }
  const copy = COPIES[lang];
  const name = countryName(code, lang);
  const ord = copy.countryOrdinal(DEFAULT_MARK_STATS.ordinal);
  const inject = `
  <style>
  .legacyOutline { position:relative; display:flex; color:#fff; text-shadow:${markHeroTextShadowBrowser}; }
  .legacyOutline::before {
    content: attr(data-text);
    position:absolute; inset:0; color:#000; text-shadow:none;
    -webkit-text-stroke: 0;
  }
  </style>`;
  // Simpler: duplicate visually by wrapping — use fixture as base; inject script after load to add copies
  const script = `
<script>
document.querySelectorAll('.heroText').forEach(el => {
  const t = el.textContent || '';
  const offsets = ${JSON.stringify(offsets)};
  offsets.forEach((o, i) => {
    const [dx,dy] = o.match(/-?\\d+/g).map(Number);
    const d = document.createElement('div');
    d.textContent = t;
    d.style.cssText = 'position:absolute;left:'+dx+'px;top:'+dy+'px;color:#000;font:inherit;font-weight:inherit;font-size:inherit;line-height:inherit;letter-spacing:inherit;';
    el.style.position = 'relative';
    el.appendChild(d);
  });
  el.style.color = '#fff';
  el.style.zIndex = '1';
});
</script>`;
  return base.replace("</body>", `${inject}${script}</body>`);
}

async function screenshotHtml(html: string, width: number): Promise<Buffer> {
  const S = markCanvas("square");
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: S.w + 40, height: S.h + 40 } });
    await page.setContent(html, { waitUntil: "networkidle" });
    await page.waitForTimeout(200);
    const card = page.locator(".card");
    const full = await card.screenshot({ type: "png" });
    const targetH = Math.round((width * S.h) / S.w);
    return sharp(full).resize(width, targetH).png().toBuffer();
  } finally {
    await browser.close();
  }
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  for (const code of CODES) {
    const lang = "en";
    const beforeHtml = legacyOutlinePreviewHtml(code, lang);
    const afterHtml = countryMarkPreviewFixtureHtml(code, lang, DEFAULT_MARK_STATS, photoDataUrl(code), "square");
    const before = await screenshotHtml(beforeHtml, MOBILE_W);
    const after = await screenshotHtml(afterHtml, MOBILE_W);
    const { buffer: exportJpg } = await renderCountryMarkCard(code, lang, "square", DEFAULT_MARK_STATS, "full");
    const exportMobile = await sharp(exportJpg)
      .resize(MOBILE_W, MOBILE_W)
      .jpeg({ quality: 90 })
      .toBuffer();

    const slug = code.toLowerCase();
    fs.writeFileSync(path.join(OUT, `${slug}-preview-before-mobile.png`), before);
    fs.writeFileSync(path.join(OUT, `${slug}-preview-after-mobile.png`), after);
    fs.writeFileSync(path.join(OUT, `${slug}-export-mobile.jpg`), exportMobile);
    const compare = await sharp({
      create: {
        width: MOBILE_W * 3 + 16,
        height: MOBILE_W,
        channels: 3,
        background: { r: 24, g: 24, b: 24 },
      },
    })
      .composite([
        { input: before, left: 0, top: 0 },
        { input: after, left: MOBILE_W + 8, top: 0 },
        { input: exportMobile, left: MOBILE_W * 2 + 16, top: 0 },
      ])
      .jpeg({ quality: 92 })
      .toBuffer();
    fs.writeFileSync(path.join(OUT, `${slug}-triple-mobile.jpg`), compare);
    console.log(`${code}: ${OUT}/${slug}-triple-mobile.jpg (before | after | export)`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});