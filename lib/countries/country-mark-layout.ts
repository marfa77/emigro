import type { CountryMarkFormat } from "@/lib/countries/country-mark-types";

export const MARK_INK = "#0F2A57";
export const MARK_SEA = "#1D4E9E";

/** Min font size on 1080px-wide card → ≥11px on narrow sheet previews (~300px wide). */
export const MARK_MIN_TEXT_PX = 40;

export const MARK_STORY = {
  w: 1080,
  h: 1920,
  textLeft: 70,
  textWidth: 940,
  bottomBand: 660,
  footerBottom: 88,
  textBlockOffset: 148,
  titleSize: MARK_MIN_TEXT_PX,
  ordinalSize: 108,
  flagSize: 64,
  statsSize: MARK_MIN_TEXT_PX,
  ctaSize: MARK_MIN_TEXT_PX,
  handleSize: MARK_MIN_TEXT_PX,
  qrPx: 212,
  footerTextWidth: 720,
  padRight: 70,
} as const;

export const MARK_SQUARE = {
  w: 1080,
  h: 1080,
  textLeft: 70,
  textWidth: 940,
  bottomBand: 560,
  footerBottom: 48,
  textBlockOffset: 132,
  titleSize: MARK_MIN_TEXT_PX,
  ordinalSize: 76,
  flagSize: 52,
  statsSize: MARK_MIN_TEXT_PX,
  ctaSize: MARK_MIN_TEXT_PX,
  handleSize: MARK_MIN_TEXT_PX,
  qrPx: 172,
  footerTextWidth: 740,
  padRight: 70,
} as const;

export type MarkCanvas = typeof MARK_STORY | typeof MARK_SQUARE;

export function markCanvas(format: CountryMarkFormat): MarkCanvas {
  return format === "square" ? MARK_SQUARE : MARK_STORY;
}

/**
 * Single full-width bottom band — transparent by 60% of band height (bottom-up).
 * Shared by preview and export ({@link CountryMarkPhotoHeroCard}).
 */
export const markPhotoHeroGradient =
  "linear-gradient(to top, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.55) 20%, rgba(0,0,0,0.25) 40%, rgba(0,0,0,0) 60%)";

/** Stronger smooth band when soft shadow alone misses 4.5:1 on export. */
export const markPhotoHeroGradientStrong =
  "linear-gradient(to top, rgba(0,0,0,0.90) 0%, rgba(0,0,0,0.68) 20%, rgba(0,0,0,0.38) 40%, rgba(0,0,0,0) 60%)";

/** Export fallback when story min contrast still < 4.5:1. */
export const markPhotoHeroGradientMax =
  "linear-gradient(to top, rgba(0,0,0,0.94) 0%, rgba(0,0,0,0.74) 20%, rgba(0,0,0,0.44) 40%, rgba(0,0,0,0) 60%)";

/** Story export last resort — keeps band height, lifts floor under tall ordinal. */
export const markPhotoHeroGradientStoryMax =
  "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.92) 12%, rgba(0,0,0,0.58) 34%, rgba(0,0,0,0) 58%)";

/** Bright-photo export fallback (e.g. MU) — same band height, higher floor. */
export const markPhotoHeroGradientUltra =
  "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0.98) 8%, rgba(0,0,0,0.78) 28%, rgba(0,0,0,0.32) 48%, rgba(0,0,0,0) 58%)";

/** Gradient overlay height — clear photo above the band top edge (~66% square / ~70% story). */
export function markPhotoGradientPx(format: "story" | "square"): number {
  const canvasH = format === "story" ? MARK_STORY.h : MARK_SQUARE.h;
  const ratio = format === "square" ? 0.34 : 0.3;
  return Math.round(canvasH * ratio);
}

/** Fraction of canvas height with no gradient overlay (0–1). */
export function markPhotoVisibleFraction(format: "story" | "square"): number {
  const canvasH = format === "square" ? MARK_SQUARE.h : MARK_STORY.h;
  return (canvasH - markPhotoGradientPx(format)) / canvasH;
}

/** Jpeg export region: country name glyphs only (PT / Португалия). */
export function markPhotoTitleSampleRegion(format: "story" | "square", lang: "en" | "ru"): {
  left: number;
  top: number;
  width: number;
  height: number;
} {
  const S = markCanvas(format);
  const canvasH = format === "story" ? MARK_STORY.h : MARK_SQUARE.h;
  const namePx = countryMarkNameSize(lang === "ru" ? "Португалия" : "Portugal", format === "story");
  const height = namePx + 20;
  const top =
    canvasH -
    S.footerBottom -
    S.textBlockOffset -
    Math.round(S.ordinalSize * 0.95) -
    8 -
    S.flagSize -
    height +
    4;
  return { left: S.textLeft + S.flagSize + 16, top, width: S.textWidth - S.flagSize - 32, height };
}

/** In-app preview only (OG uses soft offset layers in {@link CountryMarkPhotoHeroCard}). */
export const markHeroTextShadowBrowser =
  "0 1px 2px rgba(0,0,0,0.45), 0 2px 12px rgba(0,0,0,0.35)";

/** @deprecated Alias for fixtures — prefer {@link markHeroTextShadowBrowser}. */
export const markCardTextShadow = markHeroTextShadowBrowser;

/** Font size / horizontal layout → % of card width (use with `cqw` inside a size container). */
export function markCqw(px: number, canvasW: number): string {
  return `${(px / canvasW) * 100}cqw`;
}

/** Vertical offsets, heights → % of card height (`cqh`). */
export function markCqh(px: number, canvasH: number): string {
  return `${(px / canvasH) * 100}cqh`;
}

export function markPx(px: number): string {
  return `${px}px`;
}

export function countryMarkNameSize(name: string, story = true): number {
  const len = name.length;
  if (!story) return len > 22 ? MARK_MIN_TEXT_PX : len > 14 ? 44 : 52;
  return len > 32 ? MARK_MIN_TEXT_PX : len > 22 ? 52 : len > 16 ? 60 : 68;
}

/** Smallest text token on canvas (all formats). */
export function countryMarkMinTextPx(format: "story" | "square"): number {
  const S = markCanvas(format);
  return Math.min(S.statsSize, S.handleSize, S.ctaSize, countryMarkNameSize("X", format === "story"));
}

export function countryMarkOnScreenMinPx(cardWidthPx: number, format: "story" | "square"): number {
  const minCanvas = countryMarkMinTextPx(format);
  return (minCanvas / 1080) * cardWidthPx;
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