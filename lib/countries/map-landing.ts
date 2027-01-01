import type { Metadata } from "next";
import type { Lang } from "@/lib/countries/copy";
import { DEMO_MARK_CODE, DEMO_MARK_STATS } from "@/lib/countries/country-mark-types";
import { countryMarkImageUrl } from "@/lib/countries/country-mark-url";
import { pageUrl } from "@/lib/seo";
import { publicSiteUrl } from "@/lib/site-url";

export const COUNTRIES_BOT_HANDLE = "@emigro_ebot";

export type MapLandingUtm = {
  source: string;
  medium: string;
  campaign?: string;
  content?: string;
};

export function countriesMapLandingPath(lang: Lang): string {
  return `/${lang}/map`;
}

export function countriesMapLandingUrl(lang: Lang, utm?: MapLandingUtm): string {
  const base = `${publicSiteUrl()}${countriesMapLandingPath(lang)}`;
  if (!utm) return base;
  const q = new URLSearchParams({ utm_source: utm.source, utm_medium: utm.medium });
  if (utm.campaign) q.set("utm_campaign", utm.campaign);
  if (utm.content) q.set("utm_content", utm.content);
  return `${base}?${q.toString()}`;
}

/** QR on unlock cards → landing (explains the product before the bot). Converts better off-Telegram (IG/WhatsApp). */
export function countryMarkCardQrUrl(lang: Lang): string {
  return countriesMapLandingUrl(lang, {
    source: "country_card",
    medium: "qr",
    campaign: "unlock",
  });
}

export function mapLandingAlternates(lang: Lang): Metadata["alternates"] {
  const en = pageUrl("/en/map");
  const ru = pageUrl("/ru/map");
  return {
    canonical: lang === "ru" ? ru : en,
    languages: { en, ru, "x-default": en },
  };
}

/** Marketing OG + landing hero card (Morocco #51 demo). */
export function mapLandingOgImage(lang: Lang): string {
  return countryMarkImageUrl(DEMO_MARK_CODE, lang, "wide", DEMO_MARK_STATS);
}

export function mapLandingStoryPreview(lang: Lang): string {
  return countryMarkImageUrl(DEMO_MARK_CODE, lang, "story", DEMO_MARK_STATS);
}