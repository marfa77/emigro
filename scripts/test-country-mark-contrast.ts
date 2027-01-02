/**
 * WCAG contrast beside white title glyphs on PT hero (exported JPEGs).
 * npx tsx scripts/test-country-mark-contrast.ts
 */
import assert from "node:assert/strict";
import sharp from "sharp";
import { renderCountryMarkCard } from "../lib/countries/country-mark-card";
import { markPhotoTitleSampleRegion } from "../lib/countries/country-mark-layout";
import { DEFAULT_MARK_STATS } from "../lib/countries/country-mark-types";

const WHITE = [255, 255, 255] as const;

function channelLin(c: number) {
  const x = c / 255;
  return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
}

function lum(rgb: readonly [number, number, number]) {
  return 0.2126 * channelLin(rgb[0]) + 0.7152 * channelLin(rgb[1]) + 0.0722 * channelLin(rgb[2]);
}

function contrastRatio(fg: readonly [number, number, number], bg: readonly [number, number, number]) {
  const L1 = lum(fg) + 0.05;
  const L2 = lum(bg) + 0.05;
  return L1 > L2 ? L1 / L2 : L2 / L1;
}

function glyphEdgeContrast(
  data: Buffer,
  w: number,
  h: number,
  channels: number,
  x: number,
  y: number
): number | null {
  const idx = (y * w + x) * channels;
  const Lc = lum([data[idx]!, data[idx + 1]!, data[idx + 2]!]);
  if (Lc < 0.82) return null;
  let darkest: [number, number, number] | null = null;
  let minL = 1;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const j = (ny * w + nx) * channels;
      const nr = data[j]!;
      const ng = data[j + 1]!;
      const nb = data[j + 2]!;
      const Ln = lum([nr, ng, nb]);
      if (Ln < minL) {
        minL = Ln;
        darkest = [nr, ng, nb];
      }
    }
  }
  if (!darkest || minL > 0.22) return null;
  return contrastRatio(WHITE, darkest);
}

async function measure(label: string, buf: Buffer, format: "story" | "square", lang: "en" | "ru") {
  const region = markPhotoTitleSampleRegion(format, lang);
  const { data, info } = await sharp(buf)
    .extract({ left: region.left, top: region.top, width: region.width, height: region.height })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const ratios: number[] = [];
  const w = info.width;
  const h = info.height;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const edge = glyphEdgeContrast(data, w, h, info.channels, x, y);
      if (edge != null) ratios.push(edge);
    }
  }
  assert.ok(ratios.length > 100, `${label} too few samples (${ratios.length})`);
  ratios.sort((a, b) => a - b);
  const p5 = ratios[Math.floor(ratios.length * 0.05)]!;
  const min = ratios[0]!;
  const below = ratios.filter((x) => x < 4.5).length / ratios.length;
  console.log(
    `${label}: min=${min.toFixed(2)}:1 p5=${p5.toFixed(2)}:1 below4.5=${(below * 100).toFixed(1)}% (n=${ratios.length})`
  );
  assert.ok(p5 >= 4.5, `${label} p5 contrast ${p5.toFixed(2)}`);
  assert.ok(below <= 0.001, `${label} ${(below * 100).toFixed(1)}% pixels <4.5:1`);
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