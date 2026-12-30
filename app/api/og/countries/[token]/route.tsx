import { renderCard } from "@/lib/countries/card-image";
import { loadCard, requestLang, shareLinks, supabaseShareRepo } from "@/lib/countries/share";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** /api/og/countries/<token>.jpg?format=story|wide&download=1 */
export async function GET(request: Request, { params }: { params: { token: string } }) {
  const token = params.token.replace(/\.jpg$/, "");
  const lang = requestLang(request);
  const query = new URL(request.url).searchParams;
  const missing = (status: number) => new Response(null, { status, headers: { "cache-control": "no-store" } });
  try {
    const card = await loadCard(token, supabaseShareRepo());
    if (!card || !card.countries.length) return missing(404);
    const image = await renderCard(card, shareLinks(token, lang).page, query.get("format") === "story" ? "story" : "wide", lang);
    return new Response(new Uint8Array(image), {
      headers: {
        "content-type": "image/jpeg",
        // Short, so a link that was turned off stops showing the map soon.
        "cache-control": "public, max-age=60, s-maxage=60",
        "x-robots-tag": "noindex",
        "access-control-allow-origin": "https://web.telegram.org",
        ...(query.get("download") ? { "content-disposition": `attachment; filename="my-${card.kind}.jpg"` } : {}),
      },
    });
  } catch (err) {
    console.warn("[countries] card failed:", err instanceof Error ? err.message : "unknown");
    return missing(503);
  }
}
