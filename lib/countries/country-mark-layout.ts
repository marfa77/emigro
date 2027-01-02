import type { CountryMarkFormat } from "@/lib/countries/country-mark-types";

export const MARK_INK = "#0F2A57";
export const MARK_SEA = "#1D4E9E";

export const MARK_STORY = {
  w: 1080,
  h: 1920,
  textLeft: 70,
  textWidth: 940,
  bottomBand: 620,
  footerBottom: 88,
  textBlockOffset: 168,
  titleSize: 38,
  ordinalSize: 112,
  flagSize: 68,
  statsSize: 34,
  ctaSize: 40,
  handleSize: 34,
  qrPx: 220,
  footerTextWidth: 720,
  padRight: 70,
} as const;

export const MARK_SQUARE = {
  w: 1080,
  h: 1080,
  textLeft: 70,
  textWidth: 940,
  bottomBand: 520,
  footerBottom: 52,
  textBlockOffset: 168,
  titleSize: 30,
  ordinalSize: 80,
  flagSize: 48,
  statsSize: 26,
  ctaSize: 32,
  handleSize: 28,
  qrPx: 180,
  footerTextWidth: 760,
  padRight: 70,
} as const;

export type MarkCanvas = typeof MARK_STORY | typeof MARK_SQUARE;

export function markCanvas(format: CountryMarkFormat): MarkCanvas {
  return format === "square" ? MARK_SQUARE : MARK_STORY;
}

/** Font size / horizontal layout → % of card width (use with `cqw` inside a size container). */
export function markCqw(px: number, canvasW: number): string {
  return `${(px / canvasW) * 100}cqw`;
}

/** Vertical offsets, heights → % of card height (`cqh`). */
export function markCqh(px: number, canvasH: number): string {
  return `${(px / canvasH) * 100}cqh`;
}

/** Fixed pixel layout for Node/HTML fixtures. */
export function markPx(px: number): string {
  return `${px}px`;
}

export function countryMarkNameSize(name: string, story = true): number {
  const len = name.length;
  if (!story) return len > 26 ? 32 : len > 18 ? 40 : 46;
  return len > 32 ? 44 : len > 22 ? 56 : len > 16 ? 64 : 72;
}

const MIN_SHEET_LABEL_PX = 11;

/** Story title (smallest story label) at rendered card width. */
export function countryMarkStoryTitlePx(cardWidthPx: number): number {
  return (MARK_STORY.titleSize / MARK_STORY.w) * cardWidthPx;
}

/** Pick in-sheet preview format: story unless 11px label impossible in the box. */
export function countryMarkSheetPreviewFormat(availableW: number, availableH: number): "story" | "square" {
  if (availableW <= 0 || availableH <= 0) return "story";
  let h = availableH;
  let w = (h * MARK_STORY.w) / MARK_STORY.h;
  if (w > availableW) {
    w = availableW;
    h = (w * MARK_STORY.h) / MARK_STORY.w;
  }
  if (countryMarkStoryTitlePx(w) >= MIN_SHEET_LABEL_PX) return "story";
  return "square";
}

/** Height-first card pixel size to fit `areaW`×`areaH` without cropping. */
export function countryMarkSheetPreviewSize(
  format: "story" | "square",
  areaW: number,
  areaH: number
): { width: number; height: number } {
  const canvas = markCanvas(format);
  let h = areaH;
  let w = (h * canvas.w) / canvas.h;
  if (w > areaW) {
    w = areaW;
    h = (w * canvas.h) / canvas.w;
  }
  return { width: Math.floor(w), height: Math.floor(h) };
}

/** Static hero on CDN (`public/images/countries/<ISO>.<variant>.webp`). */
export function countryMarkPhotoWebPath(code: string, variant: "story" | "square"): string {
  return `/images/countries/${code.toUpperCase()}.${variant}.webp`;
}

export function countryStoryPhotoWebPath(code: string): string {
  return countryMarkPhotoWebPath(code, "story");
}

export function countryMarkQrSvg(link: string, px: number, modules: boolean[][]): string {
  const n = modules.length + 8;
  const cells = modules.flatMap((row, r) => row.flatMap((dark, c) => (dark ? [`M${c + 4} ${r + 4}h1v1h-1z`] : []))).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${cells}" fill="${MARK_INK}"/></svg>`;
}

export type CountryMarkCardProfile = {
  photoMs: number;
  qrMs: number;
  mapMs: number;
  satoriMs: number;
  encodeMs: number;
  totalMs: number;
};