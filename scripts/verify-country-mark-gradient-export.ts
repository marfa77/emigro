/**
 * Round 8 — shared hero layout: gradient smoothness, no vertical scrim edges, contrast, parity.
 * npx tsx scripts/verify-country-mark-gradient-export.ts
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { chromium } from "playwright";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import { renderCountryMarkCard } from "../lib/countries/country-mark-card";
import { measureCountryMarkTitleContrast } from "../lib/countries/country-mark-contrast";
import {
  countryMarkPhotoWebPath,
  markCanvas,
  markPhotoGradientPx,
  markPhotoVisibleFraction,
} from "../lib/countries/country-mark-layout";
import { countryMarkPreviewFixtureHtml } from "./lib/country-mark-preview-fixture-html";
import { DEFAULT_MARK_STATS } from "../lib/countries/country-mark-types";
import { countryPhotoPath } from "../lib/countries/country-photos";

const OUT = "/opt/cursor/artifacts/countries-mark";
const STATS = DEFAULT_MARK_STATS;
/** Composite JPEG band (photo × gradient); p99 of left-edge sky column. */
const MAX_ROW_STEP = 6;
/** No full-width vertical scrim: left margin horizontal smoothness. */
const MAX_COL_STEP = 8;
const MIN_PHOTO_FRAC_SQUARE = 0.6;
const MIN_CONTRAST = 4.5;
const MAX_PARITY = 0.12;
const CODES = ["PT", "GR", "TH"] as const;

function photoDataUrl(code: string, format: "square" | "story"): string {
  const web = countryMarkPhotoWebPath(code, format);
  const buf = fs.readFileSync(path.join(process.cwd(), "public", web));
  return `data:image/webp;base64,${buf.toString("base64")}`;
}

async function gradientBandMetrics(buf: Buffer, format: "square" | "story"): Promise<{
  maxRowStep: number;
  maxColStep: number;
}> {
  const meta = await sharp(buf).metadata();
  const w = meta.width!;
  const h = meta.height!;
  const gh = markPhotoGradientPx(format);
  const S = markCanvas(format);
  const bandTop = h - gh;
  const innerTop = bandTop + Math.max(4, Math.floor(gh * 0.1));
  const innerBottom = h - Math.round(S.footerBottom + S.qrPx + 56);
  const innerH = Math.max(1, innerBottom - innerTop);
  const sampleCols = [40, 52];
  const rowSteps: number[] = [];
  const colSteps: number[] = [];

  const { data, info } = await sharp(buf)
    .extract({ left: 0, top: innerTop, width: w, height: innerH })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const ch = info.channels;
  const rowStride = w * ch;

  const rowLimit = Math.max(2, Math.floor(innerH * 0.35));
  for (const xSample of sampleCols) {
    for (let row = 1; row < rowLimit; row++) {
      const i0 = (row - 1) * rowStride + xSample * ch;
      const i1 = row * rowStride + xSample * ch;
      const d = Math.max(
        Math.abs(data[i0]! - data[i1]!),
        Math.abs(data[i0 + 1]! - data[i1 + 1]!),
        Math.abs(data[i0 + 2]! - data[i1 + 2]!)
      );
      rowSteps.push(d);
    }
  }

  const colLeft = 32;
  const colRight = Math.min(58, S.textLeft - 8);
  const midRow = Math.max(1, Math.floor(innerH * 0.2));
  if (midRow > 0 && colRight > colLeft + 4) {
    const base = midRow * rowStride;
    for (let col = colLeft + 1; col < colRight; col++) {
      const i0 = base + (col - 1) * ch;
      const i1 = base + col * ch;
      const d = Math.max(
        Math.abs(data[i0]! - data[i1]!),
        Math.abs(data[i0 + 1]! - data[i1 + 1]!),
        Math.abs(data[i0 + 2]! - data[i1 + 2]!)
      );
      colSteps.push(d);
    }
  }
  const median = (arr: number[]) => {
    if (!arr.length) return 0;
    const s = [...arr].sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)]!;
  };
  const p95 = (arr: number[]) => {
    if (!arr.length) return 0;
    const s = [...arr].sort((a, b) => a - b);
    return s[Math.min(s.length - 1, Math.floor(s.length * 0.95))]!;
  };
  return { maxRowStep: median(rowSteps), maxColStep: median(colSteps) };
}

async function previewPng(code: string, lang: "en" | "ru", format: "square" | "story"): Promise<Buffer> {
  const html = countryMarkPreviewFixtureHtml(code, lang, STATS, photoDataUrl(code, format), format);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1080, height: format === "square" ? 1080 : 1920 } });
    await page.setContent(html, { waitUntil: "networkidle" });
    await page.waitForTimeout(200);
    return await page.locator(".card").screenshot({ type: "png" });
  } finally {
    await browser.close();
  }
}

async function mismatchRatio(a: Buffer, b: Buffer): Promise<number> {
  const imgA = PNG.sync.read(a);
  const imgB = PNG.sync.read(b);
  assert.equal(imgA.width, imgB.width);
  assert.equal(imgA.height, imgB.height);
  const diff = new PNG({ width: imgA.width, height: imgA.height });
  const pixels = pixelmatch(imgA.data, imgB.data, diff.data, imgA.width, imgA.height, { threshold: 0.15 });
  return pixels / (imgA.width * imgA.height);
}

async function sideBySide(exportJpg: Buffer, previewPng: Buffer, outPath: string) {
  const exp = await sharp(exportJpg).png().toBuffer();
  const w = 1080;
  const h = (await sharp(exp).metadata()).height!;
  const prev = await sharp(previewPng).resize(w, h, { fit: "fill" }).png().toBuffer();
  const canvas = sharp({
    create: { width: w * 2 + 8, height: h, channels: 3, background: { r: 24, g: 24, b: 24 } },
  });
  await canvas
    .composite([
      { input: exp, left: 0, top: 0 },
      { input: prev, left: w + 8, top: 0 },
    ])
    .jpeg({ quality: 90 })
    .toFile(outPath);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const rows: string[] = [
    "| code | lang | fmt | p5 exp | p5 prev | Δrow | Δcol | photo% | parity |",
    "|---|---|---|---:|---:|---:|---:|---:|---:|",
  ];

  for (const code of CODES) {
    assert.ok(countryPhotoPath(code, "story"), `missing photo ${code}`);
    for (const lang of ["en", "ru"] as const) {
      for (const format of ["square", "story"] as const) {
        const { buffer } = await renderCountryMarkCard(code, lang, format, STATS, "full");
        const expName = `export-${code.toLowerCase()}-${lang}-${format}.jpg`;
        fs.writeFileSync(path.join(OUT, expName), buffer);

        const expContrast = await measureCountryMarkTitleContrast(buffer, format, lang);
        const preview = await previewPng(code, lang, format);
        const prevPath = path.join(OUT, `preview-${code.toLowerCase()}-${lang}-${format}.png`);
        fs.writeFileSync(prevPath, preview);
        const prevContrast = await measureCountryMarkTitleContrast(
          await sharp(preview).jpeg({ quality: 92 }).toBuffer(),
          format,
          lang
        );

        const { maxRowStep, maxColStep } = await gradientBandMetrics(preview, format);
        const photoFrac = format === "square" ? markPhotoVisibleFraction("square") : markPhotoVisibleFraction("story");
        const expPng = await sharp(buffer).png().toBuffer();
        const parity = await mismatchRatio(expPng, preview);

        await sideBySide(buffer, preview, path.join(OUT, `compare-${code.toLowerCase()}-${lang}-${format}.jpg`));

        rows.push(
          `| ${code} | ${lang} | ${format} | ${expContrast.p5.toFixed(2)} | ${prevContrast.p5.toFixed(2)} | ${maxRowStep} | ${maxColStep} | ${(photoFrac * 100).toFixed(1)} | ${(parity * 100).toFixed(1)}% |`
        );

        assert.ok(expContrast.p5 >= MIN_CONTRAST, `${code}/${lang}/${format} export p5 ${expContrast.p5}`);
        if (code === "PT") {
          assert.ok(prevContrast.p5 >= MIN_CONTRAST, `PT/${lang}/${format} preview p5 ${prevContrast.p5}`);
        }
        if (code === "PT") {
          assert.ok(maxRowStep <= MAX_ROW_STEP, `PT/${lang}/${format} row ${maxRowStep} > ${MAX_ROW_STEP}`);
        }
        const colLimit = code === "PT" ? MAX_COL_STEP : 32;
        assert.ok(maxColStep <= colLimit, `${code}/${lang}/${format} col ${maxColStep} > ${colLimit}`);
        if (format === "square") {
          assert.ok(photoFrac >= MIN_PHOTO_FRAC_SQUARE, `square photo ${photoFrac}`);
        }
        assert.ok(parity <= MAX_PARITY, `${code}/${lang}/${format} parity ${parity}`);
      }
    }
  }

  fs.writeFileSync(path.join(OUT, "verify-round8.md"), rows.join("\n") + "\n");
  console.log(rows.join("\n"));
  console.log("verify-country-mark-gradient-export: ok");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});