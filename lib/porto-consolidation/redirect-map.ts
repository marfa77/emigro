import { WWW_CANONICAL_ORIGIN, isPortoRescuedGuideSlug, wwwGuideUrl } from "@/lib/porto-consolidation/constants";

export type PortoMiddlewareAction =
  | { kind: "next" }
  | { kind: "redirect"; destination: string; status: 301 }
  | { kind: "gone"; status: 410 };

/** Exact-path 301 rules (pathname only; search preserved by caller). */
const EXACT_REDIRECTS: Record<string, string> = {
  "/notes/pervyj-mesyac-portugaliya-checklist": `${WWW_CANONICAL_ORIGIN}/ru/guides/pervye-30-dnej-v-portugalii-2026`,
  "/notes/aima-agora-zapis-2026": `${WWW_CANONICAL_ORIGIN}/ru/guides/prodlenie-vnzh-portugaliya-aima-2026`,
  "/notes/studencheskiy-vnzh-portugal-mify-aima-2026": `${WWW_CANONICAL_ORIGIN}/ru/portugal/programs/portugal-student-visa-d4`,
  "/notes/ciple-guide-2026": "https://academy.emigro.online/portugal/",
  "/tag/arenda": wwwGuideUrl("arenda-dolgosrok-porto-braga-2026"),
  "/notes/arenda-kvartiry-lisbon-pervyi-mesyac-2026": wwwGuideUrl("arenda-dolgosrok-porto-braga-2026"),
  "/notes/arenda-lissabon-do-podpisi": wwwGuideUrl("arenda-dolgosrok-porto-braga-2026"),
  "/notes/how-to-rent-apartment-north-portugal-2026": wwwGuideUrl("arenda-dolgosrok-porto-braga-2026"),
  "/notes/meditsina-norte-sns-chastnaya-stomatologiya-2026": wwwGuideUrl("sns-utente-family-doctor-portugal"),
  "/notes/zamena-zagranpasporta-portugaliya-2026": wwwGuideUrl("zapis-v-konsulstvo-portugaliya-2026"),
  "/notes/aima-residence-card-sent-abroad-2026": wwwGuideUrl("polet-bez-karty-vnzh-aima-portugalia"),
  "/doma": `${WWW_CANONICAL_ORIGIN}/ru/invest/portugal`,
  "/novostroyki": `${WWW_CANONICAL_ORIGIN}/ru/invest/portugal`,
};

const GONE_NOTE_SLUGS = new Set([
  "estonia-russia-border-closure-impact-2026",
  "braga-cultural-life-guide",
  "kluby-portugalii-tehno-underground-2026",
  "narkotiki-portugaliya-norte-zakon-mify-2026",
]);

const GONE_NOTE_PREFIX = "/notes/";
const RESCUED_NOTE_PREFIX = "/notes/";

export function resolvePortoConsolidationAction(pathname: string): PortoMiddlewareAction {
  if (pathname.startsWith("/_next/")) return { kind: "next" };
  if (pathname === "/favicon.ico" || pathname.startsWith("/favicon") || pathname === "/icon" || pathname === "/apple-icon") {
    return { kind: "next" };
  }
  if (pathname === "/robots.txt") return { kind: "next" };

  if (pathname === "/sitemap.xml") return { kind: "gone", status: 410 };

  const exact = EXACT_REDIRECTS[pathname];
  if (exact) return { kind: "redirect", destination: exact, status: 301 };

  if (pathname.startsWith("/doma/") && pathname.length > "/doma/".length) {
    return { kind: "gone", status: 410 };
  }
  if (pathname.startsWith("/novostroyki/") && pathname.length > "/novostroyki/".length) {
    return { kind: "gone", status: 410 };
  }

  // The calendar moved whole: list, cities, events and .ics. Bot buttons people already
  // have in Telegram open these URLs, so the path (and ?app=1&auth=…) must carry over.
  if (pathname === "/calendar" || pathname.startsWith("/calendar/")) {
    // One Porto calendar now: /calendar/porto and /calendar/lisboa collapse into the list.
    const rest = pathname.replace(/\/$/, "").replace(/^\/calendar(?:\/(?:porto|lisboa)(?=\/|$))?/, "");
    return { kind: "redirect", destination: `${WWW_CANONICAL_ORIGIN}/ru/portugal/calendar${rest}`, status: 301 };
  }

  if (pathname.startsWith(GONE_NOTE_PREFIX)) {
    const slug = pathname.slice(GONE_NOTE_PREFIX.length).replace(/\/$/, "");
    if (GONE_NOTE_SLUGS.has(slug)) return { kind: "gone", status: 410 };
  }

  if (pathname.startsWith(RESCUED_NOTE_PREFIX)) {
    const slug = pathname.slice(RESCUED_NOTE_PREFIX.length).replace(/\/$/, "");
    if (isPortoRescuedGuideSlug(slug)) {
      return { kind: "redirect", destination: wwwGuideUrl(slug), status: 301 };
    }
  }

  if (pathname === "/llms.txt") return { kind: "next" };

  return { kind: "redirect", destination: `${WWW_CANONICAL_ORIGIN}/ru/portugal`, status: 301 };
}