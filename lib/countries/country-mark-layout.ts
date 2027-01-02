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

export type MarkPhotoGradientProfile = "default" | "strong" | "max";

/** Satori/OG: rasterized SVG linearGradient stops [offset 0–1, alpha 0–1]. */
export const MARK_PHOTO_GRADIENT_STOPS: Record<MarkPhotoGradientProfile, readonly (readonly [number, number])[]> = {
  default: [
    [0, 0],
    [0.08, 0.03],
    [0.18, 0.08],
    [0.3, 0.16],
    [0.42, 0.28],
    [0.55, 0.42],
    [0.68, 0.56],
    [0.8, 0.68],
    [0.9, 0.78],
    [1, 0.84],
  ],
  strong: [
    [0, 0],
    [0.06, 0.05],
    [0.16, 0.12],
    [0.28, 0.22],
    [0.4, 0.36],
    [0.52, 0.5],
    [0.65, 0.62],
    [0.78, 0.74],
    [0.9, 0.82],
    [1, 0.88],
  ],
  max: [
    [0, 0],
    [0.05, 0.08],
    [0.14, 0.16],
    [0.26, 0.28],
    [0.38, 0.44],
    [0.5, 0.58],
    [0.63, 0.68],
    [0.76, 0.78],
    [0.88, 0.84],
    [1, 0.9],
  ],
};

/** CSS linear gradient for preview + Satori overlays (matches {@link MARK_PHOTO_GRADIENT_STOPS}). */
export function markPhotoHeroGradientCss(profile: MarkPhotoGradientProfile = "default"): string {
  const stops = MARK_PHOTO_GRADIENT_STOPS[profile]
    .map(([offset, alpha]) => `rgba(0,0,0,${alpha}) ${Math.round(offset * 1000) / 10}%`)
    .join(", ");
  return `linear-gradient(180deg, ${stops})`;
}

/** In-app preview default — same as {@link markPhotoHeroGradientCss}(`default`). */
export const markPhotoHeroGradient = markPhotoHeroGradientCss("default");

export function markPhotoGradientSvg(width: number, height: number, profile: MarkPhotoGradientProfile): string {
  const stops = MARK_PHOTO_GRADIENT_STOPS[profile]
    .map(([offset, alpha]) => `<stop offset="${Math.round(offset * 1000) / 10}%" stop-color="#000" stop-opacity="${alpha}"/>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><defs><linearGradient id="g" gradientUnits="objectBoundingBox" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient></defs><rect width="${width}" height="${height}" fill="url(#g)"/></svg>`;
}

/** Bottom band height — photo unobscured above (~65% square / ~72% story). */
export function markPhotoGradientPx(format: "story" | "square"): number {
  const canvasH = format === "story" ? MARK_STORY.h : MARK_SQUARE.h;
  const ratio = format === "square" ? 0.35 : 0.28;
  return Math.round(canvasH * ratio);
}

/** Soft local scrim behind hero copy + footer (narrow — not a second full-width band). */
export function markPhotoTextBlockScrimBox(format: "story" | "square", namePx: number) {
  const S = markCanvas(format);
  const canvasH = format === "square" ? MARK_SQUARE.h : MARK_STORY.h;
  const padX = 28;
  const textStack =
    Math.round(S.ordinalSize * 0.95) + 8 + S.flagSize + namePx + 10 + S.statsSize;
  const footerBand = S.footerBottom + S.qrPx + 12;
  const height = Math.min(canvasH, S.textBlockOffset + textStack + footerBand + 20);
  return {
    left: Math.max(0, S.textLeft - padX),
    width: Math.min(S.w, S.textWidth + padX * 2),
    height,
  };
}

/** Local scrim uses the same smooth vertical curve as the hero band. */
export function markPhotoTextBlockScrimSvg(
  width: number,
  height: number,
  profile: MarkPhotoGradientProfile
): string {
  return markPhotoGradientSvg(width, height, profile);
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

export const markCardTextShadow = "0 2px 14px rgba(0,0,0,0.62), 0 0 3px rgba(0,0,0,0.85)";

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