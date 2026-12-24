/** Emigro eSIM — travel data; shop in Telegram @EsimItbot */

export const EMIGRO_ESIM_LANDING_URL = "https://esim.emigro.online/";
export const EMIGRO_ESIM_TELEGRAM_BOT_HANDLE = "EsimItbot";

export function withEmigroEsimUtm(content: string): string {
  const params = new URLSearchParams({
    utm_source: "emigro",
    utm_medium: "internal",
    utm_campaign: "esimit",
    utm_content: content,
  });
  return `${EMIGRO_ESIM_LANDING_URL}?${params.toString()}`;
}

/** First-30 and travel-adjacent RU pillar slugs. */
export const EMIGRO_ESIM_GUIDE_SLUGS = new Set([
  "pervye-30-dnej-v-portugalii-2026",
  "pervye-30-dnej-v-ispanii-2026",
  "pervye-30-dnej-v-frantsii-2026",
  "pervye-30-dnej-v-gretsii-2026",
  "pervye-30-dnej-v-polsche-2026",
  "tailand-dlya-rossiyan-2026",
]);

export function shouldMentionEmigroEsimOnGuide(slug: string): boolean {
  return EMIGRO_ESIM_GUIDE_SLUGS.has(slug);
}

export const EMIGRO_ESIM_CORRIDOR_TOPIC_KEYS = new Set([
  "portugal",
  "spain",
  "france",
  "greece",
  "poland",
  "italy",
  "germany",
  "thailand",
  "georgia",
  "turkey",
  "uae",
]);

export function shouldShowEmigroEsimOnCorridor(topicKey: string): boolean {
  return EMIGRO_ESIM_CORRIDOR_TOPIC_KEYS.has(topicKey);
}