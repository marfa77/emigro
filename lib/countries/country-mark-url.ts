import type { Lang } from "@/lib/countries/copy";
import { countryMarkStatsQuery, type CountryMarkFormat, type CountryMarkStats } from "@/lib/countries/country-mark-types";
import { publicSiteUrl } from "@/lib/site-url";

export function countryMarkImageUrl(
  code: string,
  lang: Lang,
  format: CountryMarkFormat,
  stats?: CountryMarkStats | null
): string {
  const q = new URLSearchParams({ format, lang });
  if (stats) {
    const extra = new URLSearchParams(countryMarkStatsQuery(stats));
    for (const [k, v] of extra) q.set(k, v);
  }
  return `${publicSiteUrl()}/api/og/countries/mark/${code}.jpg?${q.toString()}`;
}