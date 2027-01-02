import type { Lang } from "@/lib/countries/copy";

export type CountryMarkFormat = "story" | "wide" | "square";

export type CountryMarkStats = {
  ordinal: number;
  total: number;
  continents: number;
};

const SIZE = {
  story: { w: 1080, h: 1920 },
  wide: { w: 1200, h: 630 },
  square: { w: 1080, h: 1080 },
} as const;

export function countryMarkDimensions(format: CountryMarkFormat, preview = false) {
  const base = SIZE[format];
  if (!preview) return base;
  const maxW = format === "wide" ? 720 : 640;
  const scale = maxW / base.w;
  return { w: Math.round(base.w * scale), h: Math.round(base.h * scale) };
}

export type CountryMarkVariant = "full" | "preview";

export function parseCountryMarkStats(searchParams: URLSearchParams): CountryMarkStats | null {
  const ordinal = Number(searchParams.get("n") ?? searchParams.get("ordinal"));
  const total = Number(searchParams.get("total") ?? ordinal);
  const continents = Number(searchParams.get("continents"));
  if (!Number.isFinite(ordinal) || ordinal < 1 || ordinal > 197) return null;
  if (!Number.isFinite(total) || total < ordinal) return null;
  if (!Number.isFinite(continents) || continents < 1 || continents > 5) return null;
  return { ordinal: Math.round(ordinal), total: Math.round(total), continents: Math.round(continents) };
}

export const DEFAULT_MARK_STATS: CountryMarkStats = { ordinal: 51, total: 51, continents: 4 };

/** Example card for OG / marketing (Morocco as #51). */
export const DEMO_MARK_STATS: CountryMarkStats = { ordinal: 51, total: 51, continents: 4 };
export const DEMO_MARK_CODE = "MA";

export function countryMarkStatsQuery(stats: CountryMarkStats): string {
  const q = new URLSearchParams({
    n: String(stats.ordinal),
    total: String(stats.total),
    continents: String(stats.continents),
  });
  return q.toString();
}