import { COPIES, type Lang } from "@/lib/countries/copy";
import { countryName } from "@/lib/countries/list";
import type { CountryMarkStats } from "@/lib/countries/country-mark-types";
import { countriesMapLandingUrl } from "@/lib/countries/map-landing";

export function countryMarkShareText(code: string, lang: Lang, stats?: CountryMarkStats): string {
  const copy = COPIES[lang];
  const name = countryName(code, lang);
  const landing = countriesMapLandingUrl(lang, { source: "country_card", medium: "share_text", campaign: "unlock" });
  const statsBit = stats
    ? lang === "ru"
      ? `${copy.countryOrdinal(stats.ordinal)} — ${name}. ${copy.countryMarkTotals(stats.total, stats.continents)}.`
      : `${copy.countryOrdinal(stats.ordinal)}: ${name}. ${copy.countryMarkTotals(stats.total, stats.continents)}.`
    : lang === "ru"
      ? `Новая страна: ${name}.`
      : `New country: ${name}.`;
  return `${statsBit} ${copy.countryMarkCta} ${landing}`;
}