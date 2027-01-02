import { renderCountryMarkCard } from "@/lib/countries/country-mark-card";
import { DEFAULT_MARK_STATS, parseCountryMarkStats, type CountryMarkFormat } from "@/lib/countries/country-mark-types";
import { COUNTRY_BY_CODE } from "@/lib/countries/list";
import { isLang } from "@/lib/countries/copy";
import { requestLang } from "@/lib/countries/share";

export const runtime = "nodejs";
export const maxDuration = 60;

const MARK_CACHE = "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400";

function parseFormat(raw: string | null): CountryMarkFormat {
  if (raw === "square") return "square";
  if (raw === "wide") return "wide";
  return "story";
}

/** /api/og/countries/mark/MA.jpg?format=story|wide|square&n=51&total=51&continents=4 — or .webp with preview=1 */
export async function GET(request: Request, { params }: { params: { code: string } }) {
  const code = params.code.replace(/\.(jpe?g|webp)$/i, "").toUpperCase();
  const wantsWebp = /\.webp$/i.test(params.code);
  const query = new URL(request.url).searchParams;
  const langParam = query.get("lang");
  const lang = isLang(langParam) ? langParam : requestLang(request);
  const missing = (status: number) => new Response(null, { status, headers: { "cache-control": "no-store" } });

  if (!COUNTRY_BY_CODE.has(code)) return missing(404);

  const stats = parseCountryMarkStats(query) ?? DEFAULT_MARK_STATS;
  const format = parseFormat(query.get("format"));
  const preview = wantsWebp || query.get("preview") === "1";
  const variant = preview ? "preview" : "full";
  const wantProfile = query.get("profile") === "1";

  try {
    const { buffer, contentType, profile } = await renderCountryMarkCard(code, lang, format, stats, variant, wantProfile);
    const vercelId = request.headers.get("x-vercel-id");
    return new Response(new Uint8Array(buffer), {
      headers: {
        "content-type": contentType,
        "cache-control": wantProfile ? "no-store" : MARK_CACHE,
        "x-robots-tag": "noindex",
        "access-control-allow-origin": "https://web.telegram.org",
        ...(profile ? { "x-mark-card-profile": JSON.stringify(profile) } : {}),
        ...(vercelId ? { "x-mark-card-vercel-id": vercelId } : {}),
        ...(query.get("download") ? { "content-disposition": `attachment; filename="country-${code}.${preview ? "webp" : "jpg"}"` } : {}),
      },
    });
  } catch (err) {
    console.warn("[countries] mark card failed:", err instanceof Error ? err.message : "unknown");
    return missing(503);
  }
}