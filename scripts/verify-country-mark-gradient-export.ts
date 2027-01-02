/**
 * Gradient smoothness + export vs preview (390×844 sheet viewport).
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
  countryStoryPhotoWebPath,
  markCanvas,
  markPhotoGradientPx,
} from "../lib/countries/country-mark-layout";
import { countryMarkPreviewFixtureHtml } from "./lib/country-mark-preview-fixture-html";
import { DEFAULT_MARK_STATS } from "../lib/countries/country-mark-types";

const OUT = "/opt/cursor/artifacts/countries-mark";
const STATS = DEFAULT_MARK_STATS;
const MAX_ROW_LUM_STEP = 0.06;
const VIEW_W = 390;
const VIEW_H = 844;

function channelLin(c: number) {
  const x = c / 255;
  return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
}

function relLum(r: number, g: number, b: number) {
  return 0.2126 * channelLin(r) + 0.7152 * channelLin(g) + 0.0722 * channelLin(b);
}

async function rowLuminanceSteps(buf: Buffer, format: "square" | "story"): Promise<number> {
  const meta = await sharp(buf).metadata();
  const w = meta.width!;
  const h = meta.height!;
  const gh = markPhotoGradientPx(format);
  const x = Math.max(0, w - 120);
  const S = markCanvas(format);
  const bandTop = h - gh;
  const innerTop = bandTop + Math.max(2, Math.floor(gh * 0.06));
  const innerBottom = h - Math.round(S.footerBottom + S.qrPx + 36);
  const innerH = Math.max(1, innerBottom - innerTop);
  const { data, info } = await sharp(buf)
    .extract({ left: x, top: innerTop, width: 1, height: Math.max(1, innerH) })
    .raw()
    .toBuffer({ resolveWithObject: true });

  let prev = -1;
  let maxStep = 0;
  for (let row = 0; row < info.height; row++) {
    const i = row * info.channels;
    const L = relLum(data[i]!, data[i + 1]!, data[i + 2]!);
    if (prev >= 0) maxStep = Math.max(maxStep, Math.abs(L - prev));
    prev = L;
  }
  return maxStep;
}

function storyPhotoDataUrl(code: string): string {
  const photo = path.join(process.cwd(), "public", countryStoryPhotoWebPath(code));
  const buf = fs.readFileSync(photo);
  return `data:image/webp;base64,${buf.toString("base64")}`;
}

async function previewCardPng(lang: "en" | "ru", format: "square" | "story"): Promise<Buffer> {
  const html = countryMarkPreviewFixtureHtml("PT", lang, STATS, storyPhotoDataUrl("PT"), format);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: VIEW_W, height: VIEW_H } });
    const inner = html.replace("<body>", `<body style="margin:0;background:#111"><div style="width:${VIEW_W}px;margin:0 auto">`).replace(
      "</body>",
      "</div></body>"
    );
    await page.setContent(inner, { waitUntil: "networkidle" });
    await page.waitForTimeout(200);
    const card = page.locator(".card");
    return await card.screenshot({ type: "png" });
  } finally {
    await browser.close();
  }
}

async function mismatchRatio(a: Buffer, b: Buffer): Promise<number> {
  const imgA = PNG.sync.read(a);
  const imgB = PNG.sync.read(b);
  const width = Math.min(imgA.width, imgB.width);
  const height = Math.min(imgA.height, imgB.height);
  if (imgA.width !== width) {
    const cropped = PNG.sync.read(await sharp(PNG.sync.write(imgA)).resize(width, height).png().toBuffer());
    const croppedB = PNG.sync.read(await sharp(PNG.sync.write(imgB)).resize(width, height).png().toBuffer());
    const diff = new PNG({ width, height });
    const pixels = pixelmatch(cropped.data, croppedB.data, diff.data, width, height, { threshold: 0.18 });
    return pixels / (width * height);
  }
  const diff = new PNG({ width, height });
  const pixels = pixelmatch(imgA.data, imgB.data, diff.data, width, height, { threshold: 0.18 });
  return pixels / (width * height);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const rows: string[] = ["| export | title p5 | max ΔL row |", "|---|---:|---:|"];

  for (const lang of ["en", "ru"] as const) {
    for (const format of ["square", "story"] as const) {
      const { buffer } = await renderCountryMarkCard("PT", lang, format, STATS, "full");
      const name = `export-pt-${lang}-${format}.jpg`;
      fs.writeFileSync(path.join(OUT, name), buffer);
      const m = await measureCountryMarkTitleContrast(buffer, format, lang);
      const maxStep = await rowLuminanceSteps(buffer, format);
      rows.push(`| ${lang}/${format} | ${m.p5.toFixed(2)}:1 | ${(maxStep * 100).toFixed(2)}% |`);
      assert.ok(m.p5 >= 4.5, `${lang}/${format} p5 ${m.p5}`);
      assert.ok(maxStep <= MAX_ROW_LUM_STEP, `${lang}/${format} row step ${maxStep} > ${MAX_ROW_LUM_STEP}`);
    }
  }

  for (const lang of ["en", "ru"] as const) {
    for (const format of ["square", "story"] as const) {
      const { buffer } = await renderCountryMarkCard("PT", lang, format, STATS, "full");
      const preview = await previewCardPng(lang, format);
      const targetW = format === "square" ? VIEW_W : VIEW_W;
      const targetH = format === "square" ? VIEW_W : Math.round((1920 / 1080) * VIEW_W);
      const expPng = await sharp(buffer).resize(targetW, targetH, { fit: "fill" }).png().toBuffer();
      const prevPng = await sharp(preview).resize(targetW, targetH, { fit: "fill" }).png().toBuffer();
      const ratio = await mismatchRatio(expPng, prevPng);
      console.log(`${format} ${lang} preview mismatch @${VIEW_W}px: ${(ratio * 100).toFixed(2)}%`);
      assert.ok(ratio <= 0.24, `${format} ${lang} drift ${ratio}`);
    }
  }

  fs.writeFileSync(path.join(OUT, "verify-gradient.md"), rows.join("\n") + "\n");
  console.log(rows.join("\n"));
  console.log("verify-country-mark-gradient-export: ok");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});