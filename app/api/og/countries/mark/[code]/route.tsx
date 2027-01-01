import { renderCountryMarkCard } from "@/lib/countries/country-mark-card";
import { DEFAULT_MARK_STATS, parseCountryMarkStats, type CountryMarkFormat } from "@/lib/countries/country-mark-types";
import { COUNTRY_BY_CODE } from "@/lib/countries/list";
import { isLang } from "@/lib/countries/copy";
import { requestLang } from "@/lib/countries/share";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
/** Story cards fetch WebP + fonts + 1080×1920 satori; allow headroom on Vercel. */
export const maxDuration = 60;

function parseFormat(raw: string | null): CountryMarkFormat {
  if (raw === "square") return "square";
  if (raw === "wide") return "wide";
  return "story";
}

/** /api/og/countries/mark/MA.jpg?format=story|wide|square&n=51&total=51&continents=4 */
export async function GET(request: Request, { params }: { params: { code: string } }) {
  const code = params.code.replace(/\.jpg$/i, "").toUpperCase();
  const query = new URL(request.url).searchParams;
  const langParam = query.get("lang");
  const lang = isLang(langParam) ? langParam : requestLang(request);
  const missing = (status: number) => new Response(null, { status, headers: { "cache-control": "no-store" } });

  if (!COUNTRY_BY_CODE.has(code)) return missing(404);

  const stats = parseCountryMarkStats(query) ?? DEFAULT_MARK_STATS;
  const format = parseFormat(query.get("format"));

  try {
    const image = await renderCountryMarkCard(code, lang, format, stats);
    return new Response(new Uint8Array(image), {
      headers: {
        "content-type": "image/jpeg",
        "cache-control": stats ? "private, max-age=300" : "public, max-age=86400, s-maxage=86400",
        "x-robots-tag": "noindex",
        "access-control-allow-origin": "https://web.telegram.org",
        ...(query.get("download") ? { "content-disposition": `attachment; filename="country-${code}.jpg"` } : {}),
      },
    });
  } catch (err) {
    console.warn("[countries] mark card failed:", err instanceof Error ? err.message : "unknown");
    return missing(503);
  }
}