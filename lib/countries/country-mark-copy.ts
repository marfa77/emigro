import { COPIES, type Lang } from "@/lib/countries/copy";
import { countryName } from "@/lib/countries/list";

export function countryMarkShareText(code: string, lang: Lang): string {
  const copy = COPIES[lang];
  const lead =
    lang === "ru" ? `Новая страна на карте: ${countryName(code, lang)}.` : `New country on my map: ${countryName(code, lang)}.`;
  return `${lead} ${copy.mapAsk}`;
}