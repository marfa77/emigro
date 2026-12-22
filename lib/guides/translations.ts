import type { Metadata } from "next";
import { guidePath } from "@/lib/guides/paths";
import { pageUrl } from "@/lib/seo";

/** Bidirectional RU ↔ EN guide pairs (slug per locale). */
const GUIDE_TRANSLATION_PAIRS: Array<{ ru: string; en: string }> = [
  {
    ru: "put-santyago-porto-camino-portugues-2026",
    en: "camino-portugues-porto-to-santiago-2026",
  },
];

function pairForSlug(locale: "ru" | "en", slug: string): (typeof GUIDE_TRANSLATION_PAIRS)[number] | undefined {
  return GUIDE_TRANSLATION_PAIRS.find((pair) => pair[locale] === slug);
}

export function translatedGuideSlug(locale: "ru" | "en", slug: string): string | undefined {
  const pair = pairForSlug(locale, slug);
  if (!pair) return undefined;
  return locale === "ru" ? pair.en : pair.ru;
}

export function guideTranslationAlternates(locale: "ru" | "en", slug: string): Metadata["alternates"] | undefined {
  const pair = pairForSlug(locale, slug);
  if (!pair) return undefined;
  const ruUrl = pageUrl(guidePath(pair.ru, "ru"));
  const enUrl = pageUrl(guidePath(pair.en, "en"));
  const canonical = locale === "ru" ? ruUrl : enUrl;
  return {
    canonical,
    languages: {
      ru: ruUrl,
      "ru-RU": ruUrl,
      en: enUrl,
      "x-default": enUrl,
    },
  };
}