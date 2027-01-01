import { renderCountryMarkCard } from "@/lib/countries/country-mark-card";
import { COUNTRY_BY_CODE } from "@/lib/countries/list";
import { isLang } from "@/lib/countries/copy";
import { requestLang } from "@/lib/countries/share";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** /api/og/countries/mark/PT.jpg?format=story|wide&download=1 */
export async function GET(request: Request, { params }: { params: { code: string } }) {
  const code = params.code.replace(/\.jpg$/i, "").toUpperCase();
  const langParam = new URL(request.url).searchParams.get("lang");
  const lang = isLang(langParam) ? langParam : requestLang(request);
  const query = new URL(request.url).searchParams;
  const missing = (status: number) => new Response(null, { status, headers: { "cache-control": "no-store" } });

  if (!COUNTRY_BY_CODE.has(code)) return missing(404);

  try {
    const image = await renderCountryMarkCard(code, lang, query.get("format") === "story" ? "story" : "wide");
    return new Response(new Uint8Array(image), {
      headers: {
        "content-type": "image/jpeg",
        "cache-control": "public, max-age=86400, s-maxage=86400",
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