import type { CardFormat } from "@/lib/countries/card-image";
import type { Lang } from "@/lib/countries/copy";
import { publicSiteUrl } from "@/lib/site-url";

export function countryMarkImageUrl(code: string, lang: Lang, format: CardFormat): string {
  return `${publicSiteUrl()}/api/og/countries/mark/${code}.jpg?format=${format}&lang=${lang}`;
}