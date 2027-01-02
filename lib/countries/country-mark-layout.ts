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

/** Font size / horizontal layout → % of card width (use with `cqw` inside a size container). */
export function markCqw(px: number): string {
  return `${(px / MARK_STORY.w) * 100}cqw`;
}

/** Vertical offsets, heights → % of card height (`cqh`). */
export function markCqh(px: number): string {
  return `${(px / MARK_STORY.h) * 100}cqh`;
}

/** Fixed pixel layout for Node/HTML fixtures at 1080×1920. */
export function markPx(px: number): string {
  return `${px}px`;
}

export function countryMarkNameSize(name: string, story = true): number {
  const len = name.length;
  if (!story) return len > 26 ? 32 : len > 18 ? 40 : 46;
  return len > 32 ? 44 : len > 22 ? 56 : len > 16 ? 64 : 72;
}

/** Width so story title (38cqw) is ≥11px on screen. */
export const MARK_STORY_MIN_PREVIEW_WIDTH_PX = Math.ceil((11 * MARK_STORY.w) / MARK_STORY.titleSize);

/** Unlock sheet: width-first story card (height follows 1080×1920 aspect). */
export const countryMarkSheetPreviewClassName =
  "mx-auto mt-3 w-full max-w-[min(100%,360px)] bg-azulejo-100 sm:max-w-[420px]";

/** Static story hero on CDN (`public/images/countries/<ISO>.story.webp`). */
export function countryStoryPhotoWebPath(code: string): string {
  return `/images/countries/${code.toUpperCase()}.story.webp`;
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