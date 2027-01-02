import type { Lang } from "@/lib/countries/copy";
import { countryMarkStatsQuery, type CountryMarkFormat, type CountryMarkStats } from "@/lib/countries/country-mark-types";
import { publicSiteUrl } from "@/lib/site-url";

function countryMarkQuery(
  lang: Lang,
  format: CountryMarkFormat,
  stats: CountryMarkStats | null | undefined,
  extra?: Record<string, string>
): URLSearchParams {
  const q = new URLSearchParams({ format, lang, ...extra });
  if (stats) {
    const statsQ = new URLSearchParams(countryMarkStatsQuery(stats));
    for (const [k, v] of statsQ) q.set(k, v);
  }
  return q;
}

/** Full-resolution JPEG for Telegram / Instagram / download. */
export function countryMarkImageUrl(
  code: string,
  lang: Lang,
  format: CountryMarkFormat,
  stats?: CountryMarkStats | null
): string {
  return `${publicSiteUrl()}/api/og/countries/mark/${code}.jpg?${countryMarkQuery(lang, format, stats).toString()}`;
}

/** Lightweight WebP for in-app preview (same stats, CDN-cacheable). */
export function countryMarkPreviewUrl(
  code: string,
  lang: Lang,
  format: CountryMarkFormat,
  stats?: CountryMarkStats | null
): string {
  return `${publicSiteUrl()}/api/og/countries/mark/${code}.webp?${countryMarkQuery(lang, format, stats, { preview: "1" }).toString()}`;
}