import sharp from "sharp";
import { markCanvas, markPhotoTitleSampleRegion } from "@/lib/countries/country-mark-layout";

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
  /** WCAG-style halo: darkest composite 10–14px from glyph edge (skips inner ≤9px shadow). */
  const HALO_MIN = 10;
  const HALO_MAX = 14;
  let darkest: [number, number, number] | null = null;
  let minL = 1;
  for (let dy = -HALO_MAX; dy <= HALO_MAX; dy++) {
    for (let dx = -HALO_MAX; dx <= HALO_MAX; dx++) {
      if (!dx && !dy) continue;
      const dist = Math.hypot(dx, dy);
      if (dist < HALO_MIN || dist > HALO_MAX) continue;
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

/** Title-adjacent edge contrast stats on exported raster (PNG/JPEG). */
export async function measureCountryMarkTitleContrast(
  buf: Buffer,
  format: "story" | "square",
  lang: "en" | "ru"
): Promise<{ p5: number; min: number; below: number; n: number }> {
  const base = markPhotoTitleSampleRegion(format, lang);
  const meta = await sharp(buf).metadata();
  const cw = meta.width ?? markCanvas(format).w;
  const ch = meta.height ?? markCanvas(format).h;
  const sx = cw / markCanvas(format).w;
  const sy = ch / markCanvas(format).h;
  const region = {
    left: Math.max(0, Math.floor(base.left * sx)),
    top: Math.max(0, Math.floor(base.top * sy)),
    width: Math.max(1, Math.floor(base.width * sx)),
    height: Math.max(1, Math.floor(base.height * sy)),
  };
  if (region.left + region.width > cw) region.width = cw - region.left;
  if (region.top + region.height > ch) region.height = ch - region.top;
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
  if (ratios.length < 50) return { p5: 0, min: 0, below: 1, n: ratios.length };
  ratios.sort((a, b) => a - b);
  const p5 = ratios[Math.floor(ratios.length * 0.05)]!;
  return {
    p5,
    min: ratios[0]!,
    below: ratios.filter((x) => x < 4.5).length / ratios.length,
    n: ratios.length,
  };
}

export const MARK_TITLE_CONTRAST_MIN = 4.5;
/** Max share of title-edge samples below MIN (bright island photos e.g. MU). */
export const MARK_TITLE_BELOW_MAX = 0.035;