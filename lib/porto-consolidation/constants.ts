import { PORTUGAL_HUB_HOST, PORTUGAL_SATELLITE_HOST } from "@/lib/satellite/portugal";

export const WWW_CANONICAL_ORIGIN = "https://www.emigro.online";

/** Practical guides rescued to www (same slug under /ru/guides/). */
export const PORTO_RESCUED_GUIDE_SLUGS = [
  "kak-otkryt-bankovskiy-schet-portugalia-2026",
  "mezhdunarodnye-shkoly-portugaliya-2026",
  "zapis-v-konsulstvo-portugaliya-2026",
  "lost-passport-portugal-what-to-do-2026",
  "zamena-voditelskih-prav-portugaliya-2026",
  "sns-utente-family-doctor-portugal",
  "nif-porto-kak-poluchit-2026",
  "arenda-dolgosrok-porto-braga-2026",
  "termo-responsabilidade-podtverzhdenie-zhilya-2026",
  "tax-debt-portugal-what-to-know-2026",
  "polet-bez-karty-vnzh-aima-portugalia",
  "arenda-recibos-irs-portugal-2026",
  "put-santyago-porto-camino-portugues-2026",
  "griby-severa-portugalii",
] as const;

export type PortoRescuedGuideSlug = (typeof PORTO_RESCUED_GUIDE_SLUGS)[number];

export function isPortoRescuedGuideSlug(slug: string): slug is PortoRescuedGuideSlug {
  return (PORTO_RESCUED_GUIDE_SLUGS as readonly string[]).includes(slug);
}

export function wwwGuideUrl(slug: string): string {
  return `${WWW_CANONICAL_ORIGIN}/ru/guides/${slug}`;
}

/** Hosts that enter porto consolidation middleware (no satellite rewrite). */
export function isPortoConsolidationHost(host: string): boolean {
  return host === PORTUGAL_HUB_HOST || host === PORTUGAL_SATELLITE_HOST;
}