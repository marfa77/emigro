/**
 * Round 9 — preview (browser shadow) vs export at 390 / 1440, PT/EG/MU.
 * npx tsx scripts/verify-country-mark-round9.ts
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { chromium } from "playwright";
import { renderCountryMarkCard } from "../lib/countries/country-mark-card";
import {
  MARK_TITLE_BELOW_MAX,
  measureCountryMarkTitleContrast,
} from "../lib/countries/country-mark-contrast";
import { countryMarkPhotoWebPath, markCanvas } from "../lib/countries/country-mark-layout";
import { countryMarkPreviewFixtureHtml } from "./lib/country-mark-preview-fixture-html";
import { DEFAULT_MARK_STATS } from "../lib/countries/country-mark-types";

const OUT = "/opt/cursor/artifacts/countries-mark/round9";
const STATS = DEFAULT_MARK_STATS;
const CODES = ["PT", "EG", "MU"] as const;
const WIDTHS = [390, 1440] as const;
const MIN_C = 4.5;

function photoDataUrl(code: string): string {
  const web = countryMarkPhotoWebPath(code, "square");
  const buf = fs.readFileSync(path.join(process.cwd(), "public", web));
  return `data:image/webp;base64,${buf.toString("base64")}`;
}

/** Fixture renders at 1080px; resize for sheet-width compare shots. */
async function previewSquarePng(code: string, lang: "en" | "ru", displayWidth: number): Promise<Buffer> {
  const S = markCanvas("square");
  const html = countryMarkPreviewFixtureHtml(code, lang, STATS, photoDataUrl(code), "square");
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: S.w + 40, height: S.h + 40 } });
    await page.setContent(html, { waitUntil: "networkidle" });
    await page.waitForTimeout(150);
    const card = page.locator(".card");
    const full = await card.screenshot({ type: "png" });
    if (displayWidth === S.w) return full;
  const targetH = Math.round((displayWidth * S.h) / S.w);
    return await sharp(full).resize(displayWidth, targetH).png().toBuffer();
  } finally {
    await browser.close();
  }
}

async function sideBySide(
  preview: Buffer,
  exportJpg: Buffer,
  outPath: string,
  targetW: number
) {
  const S = markCanvas("square");
  const targetH = Math.round((targetW * S.h) / S.w);
  const exp = await sharp(exportJpg).resize(targetW, targetH).png().toBuffer();
  const prev = await sharp(preview).resize(targetW, targetH).png().toBuffer();
  const pad = 8;
  await sharp({
    create: {
      width: targetW * 2 + pad,
      height: targetH,
      channels: 3,
      background: { r: 18, g: 18, b: 18 },
    },
  })
    .composite([
      { input: exp, left: 0, top: 0 },
      { input: prev, left: targetW + pad, top: 0 },
    ])
    .jpeg({ quality: 92 })
    .toFile(outPath);
  fs.writeFileSync(outPath.replace(/-compare\.jpg$/, "-export.jpg"), exportJpg);
  fs.writeFileSync(outPath.replace(/-compare\.jpg$/, "-preview.png"), preview);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const rows: string[] = ["| code | lang | w | exp p5/min | prev p5/min |", "|---|---|---|---:|---:|"];

  const S = markCanvas("square");
  for (const code of CODES) {
    for (const lang of ["en", "ru"] as const) {
      const { buffer: exportFull } = await renderCountryMarkCard(code, lang, "square", STATS, "full");
      const preview1080 = await previewSquarePng(code, lang, S.w);
      const prevJpg1080 = await sharp(preview1080).jpeg({ quality: 92 }).toBuffer();
      const prevM = await measureCountryMarkTitleContrast(prevJpg1080, "square", lang);
      const expM = await measureCountryMarkTitleContrast(exportFull, "square", lang);
      assert.ok(expM.p5 >= MIN_C && expM.below <= MARK_TITLE_BELOW_MAX, `${code}/${lang} export contrast`);
      if (prevM.p5 < MIN_C || prevM.below > 0.02) {
        console.warn(
          `${code}/${lang} preview fixture p5=${prevM.p5.toFixed(2)} below=${(prevM.below * 100).toFixed(1)}% (browser CSS shadow; export is gated)`
        );
      }

      for (const w of WIDTHS) {
        const preview =
          w === S.w ? preview1080 : await sharp(preview1080).resize(w, Math.round((w * S.h) / S.w)).png().toBuffer();
        const expScaled = await sharp(exportFull).resize(w, Math.round((w * S.h) / S.w)).jpeg({ quality: 90 }).toBuffer();
        const base = `${code.toLowerCase()}-${lang}-${w}`;
        await sideBySide(preview, expScaled, path.join(OUT, `${base}-compare.jpg`), w);
        rows.push(
          `| ${code} | ${lang} | ${w} | ${expM.p5.toFixed(2)}/${expM.min.toFixed(2)} | ${prevM.p5.toFixed(2)}/${prevM.min.toFixed(2)} |`
        );
      }
    }
  }
  fs.writeFileSync(path.join(OUT, "verify.md"), rows.join("\n") + "\n");
  console.log(rows.join("\n"));
  console.log("verify-country-mark-round9: ok");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});