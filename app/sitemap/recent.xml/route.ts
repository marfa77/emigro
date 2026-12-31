import { buildWwwSitemap } from "@/app/sitemap";

export const revalidate = 3600;

const DAY_MS = 24 * 60 * 60 * 1000;
const RECENT_DAYS = 60;
const MAX_URLS = 200;
const FALLBACK_URLS = 50;

const EXCLUDED_RECENT_PATHS = new Set([
  "https://www.emigro.online/ru/guides/griby-severa-portugalii",
]);

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Freshness feed: recently modified indexable www URLs (never empty). */
export async function GET() {
  const origin = "https://www.emigro.online";
  const entries = (await buildWwwSitemap())
    .filter((e) => e.url.startsWith(`${origin}/`) && e.lastModified)
    .map((e) => ({ url: e.url, time: new Date(e.lastModified!).getTime() }))
    .filter(
      (e) =>
        Number.isFinite(e.time) &&
        !/\/ru\/news\/[^/]*-story-/.test(e.url) &&
        !EXCLUDED_RECENT_PATHS.has(e.url)
    )
    .sort((a, b) => b.time - a.time);

  const cutoff = Date.now() - RECENT_DAYS * DAY_MS;
  let selected = entries.filter((e) => e.time >= cutoff);
  if (selected.length === 0) {
    selected = entries.slice(0, FALLBACK_URLS);
  }
  selected = [...new Map(selected.map((e) => [e.url, e])).values()].slice(0, MAX_URLS);

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...selected.map(
      (e) =>
        `  <url><loc>${escapeXml(e.url)}</loc><lastmod>${new Date(e.time).toISOString()}</lastmod></url>`
    ),
    "</urlset>",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}