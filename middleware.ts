import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  isPortoConsolidationHost,
  isPortoRescuedGuideSlug,
  wwwGuideUrl,
} from "@/lib/porto-consolidation/constants";
import { resolvePortoConsolidationAction } from "@/lib/porto-consolidation/redirect-map";
import { PORTUGAL_HUB_HOST, PORTUGAL_SATELLITE_HOST } from "@/lib/satellite/portugal";
import { SPAIN_SATELLITE_HOST } from "@/lib/satellite/spain";
import { ITALY_SATELLITE_HOST } from "@/lib/satellite/italy";
import { THAILAND_SATELLITE_HOST } from "@/lib/satellite/thailand";
import {
  portugalSatelliteSubdomainEnabled,
  spainSatelliteSubdomainEnabled,
  italySatelliteSubdomainEnabled,
  thailandSatelliteSubdomainEnabled,
} from "@/lib/site-url";
import { HTML_UI_LOCALE_HEADER, htmlUiLocaleFromPathname } from "@/lib/locale";

const CANONICAL_HOST = "www.emigro.online";

function requestHeadersWithUiLocale(request: NextRequest): Headers {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(HTML_UI_LOCALE_HEADER, htmlUiLocaleFromPathname(request.nextUrl.pathname));
  return requestHeaders;
}

function applyContentLanguage(response: NextResponse, pathname: string): void {
  const lang = htmlUiLocaleFromPathname(pathname);
  if (lang !== "ru") {
    response.headers.set("Content-Language", lang);
  }
}
const PORTUGAL_HUB_ORIGIN = `https://${PORTUGAL_HUB_HOST}`;
const SPAIN_SATELLITE_ORIGIN = `https://${SPAIN_SATELLITE_HOST}`;
const ITALY_SATELLITE_ORIGIN = `https://${ITALY_SATELLITE_HOST}`;
const THAILAND_SATELLITE_ORIGIN = `https://${THAILAND_SATELLITE_HOST}`;

function hostName(request: NextRequest): string {
  return request.headers.get("host")?.split(":")[0] ?? "";
}

function isLocalHost(host: string): boolean {
  return !host || host.includes("localhost") || host.includes("127.0.0.1");
}

function isPreviewHost(host: string): boolean {
  return host.endsWith(".vercel.app");
}

/** Canonical Portugal satellite (porto.emigro.online). */
function isPortugalCanonicalHost(host: string): boolean {
  return host === PORTUGAL_HUB_HOST;
}

/** Legacy portugal.emigro.online — same consolidation rules as porto (direct to www). */
function isPortugalLegacyHost(host: string): boolean {
  return host === PORTUGAL_SATELLITE_HOST;
}

function isPortugalSatelliteHost(host: string): boolean {
  return isPortugalCanonicalHost(host) || isPortugalLegacyHost(host);
}

function isSpainSatelliteHost(host: string): boolean {
  return host === SPAIN_SATELLITE_HOST;
}

function isItalySatelliteHost(host: string): boolean {
  return host === ITALY_SATELLITE_HOST;
}

function isThailandSatelliteHost(host: string): boolean {
  return host === THAILAND_SATELLITE_HOST;
}

function isSatelliteHost(host: string): boolean {
  return (
    isPortugalSatelliteHost(host) ||
    isSpainSatelliteHost(host) ||
    isItalySatelliteHost(host) ||
    isThailandSatelliteHost(host)
  );
}

/** App routes shared across hosts — must not rewrite to /satellite/{country}/…. */
function isSatelliteSharedPath(pathname: string): boolean {
  if (pathname === "/icon" || pathname === "/apple-icon") return true;
  if (pathname.startsWith("/api/")) return true;
  // Host-aware app/sitemap.ts + app/robots.ts. Since the matcher started sending these
  // through middleware (2026-11-01), rewriting them under /satellite/{country} 404'd
  // spain/italy/thailand robots.txt and sitemap.xml.
  if (pathname === "/sitemap.xml" || pathname === "/robots.txt") return true;
  return false;
}

/** /satellite/{country} on www → canonical subdomain (301). */
function redirectWwwSatelliteToSubdomain(request: NextRequest): NextResponse | null {
  const { pathname, search } = request.nextUrl;
  const host = hostName(request);
  if (host !== CANONICAL_HOST && host !== "emigro.online") return null;

  if (pathname.startsWith("/satellite/portugal") && portugalSatelliteSubdomainEnabled()) {
    const subpath = pathname.slice("/satellite/portugal".length) || "/";
    const destination = `${PORTUGAL_HUB_ORIGIN}${subpath === "/" ? "" : subpath}${search}`;
    return NextResponse.redirect(destination, 301);
  }

  if (pathname.startsWith("/satellite/spain") && spainSatelliteSubdomainEnabled()) {
    const subpath = pathname.slice("/satellite/spain".length) || "/";
    const destination = `${SPAIN_SATELLITE_ORIGIN}${subpath === "/" ? "" : subpath}${search}`;
    return NextResponse.redirect(destination, 301);
  }

  if (pathname.startsWith("/satellite/italy") && italySatelliteSubdomainEnabled()) {
    const subpath = pathname.slice("/satellite/italy".length) || "/";
    const destination = `${ITALY_SATELLITE_ORIGIN}${subpath === "/" ? "" : subpath}${search}`;
    return NextResponse.redirect(destination, 301);
  }

  if (pathname.startsWith("/satellite/thailand") && thailandSatelliteSubdomainEnabled()) {
    const subpath = pathname.slice("/satellite/thailand".length) || "/";
    const destination = `${THAILAND_SATELLITE_ORIGIN}${subpath === "/" ? "" : subpath}${search}`;
    return NextResponse.redirect(destination, 301);
  }

  return null;
}

/** /notes/* and /tag/* on apex/www → satellite (subdomain when enabled). */
function redirectMisplacedSatellitePaths(request: NextRequest): NextResponse | null {
  const host = hostName(request);
  if (host !== CANONICAL_HOST && host !== "emigro.online") return null;

  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith("/notes/")) {
    const slug = pathname.slice("/notes/".length).replace(/\/$/, "");
    if (isPortoRescuedGuideSlug(slug)) {
      return NextResponse.redirect(`${wwwGuideUrl(slug)}${search}`, 301);
    }
    const subpath = pathname;
    const destination = portugalSatelliteSubdomainEnabled()
      ? `${PORTUGAL_HUB_ORIGIN}${subpath}${search}`
      : `https://${CANONICAL_HOST}/satellite/portugal${subpath}${search}`;
    return NextResponse.redirect(destination, 301);
  }
  if (pathname.startsWith("/tag/")) {
    const subpath = pathname;
    const destination = portugalSatelliteSubdomainEnabled()
      ? `${PORTUGAL_HUB_ORIGIN}${subpath}${search}`
      : `https://${CANONICAL_HOST}/satellite/portugal${subpath}${search}`;
    return NextResponse.redirect(destination, 301);
  }
  return null;
}

/** Mirrors programPathLegacy in lib/corridor/paths.ts (kept inline for Edge middleware). */
function legacyProgramPath(programSlug: string): string {
  if (programSlug.startsWith("portugal-")) return `/ru/portugal/programs/${programSlug}`;
  if (programSlug.startsWith("spain-")) return `/ru/spain/programs/${programSlug}`;
  if (programSlug.startsWith("france-")) return `/ru/france/programs/${programSlug}`;
  if (programSlug.startsWith("italy-")) return `/ru/italy/programs/${programSlug}`;
  if (programSlug.startsWith("germany-")) return `/ru/germany/programs/${programSlug}`;
  if (programSlug.startsWith("netherlands-")) return `/ru/netherlands/programs/${programSlug}`;
  if (programSlug.startsWith("poland-")) return `/ru/poland/programs/${programSlug}`;
  if (programSlug.startsWith("czechia-")) return `/ru/czechia/programs/${programSlug}`;
  if (programSlug.startsWith("austria-")) return `/ru/austria/programs/${programSlug}`;
  if (programSlug.startsWith("greece-")) return `/ru/greece/programs/${programSlug}`;
  if (programSlug.startsWith("cyprus-")) return `/ru/cyprus/programs/${programSlug}`;
  if (programSlug.startsWith("hungary-")) return `/ru/hungary/programs/${programSlug}`;
  if (programSlug.startsWith("malta-")) return `/ru/malta/programs/${programSlug}`;
  if (programSlug.startsWith("bulgaria-")) return `/ru/bulgaria/programs/${programSlug}`;
  if (programSlug.startsWith("croatia-")) return `/ru/croatia/programs/${programSlug}`;
  if (programSlug.startsWith("slovenia-")) return `/ru/slovenia/programs/${programSlug}`;
  if (programSlug.startsWith("estonia-")) return `/ru/estonia/programs/${programSlug}`;
  if (programSlug.startsWith("sweden-")) return `/ru/sweden/programs/${programSlug}`;
  if (programSlug.startsWith("norway-")) return `/ru/norway/programs/${programSlug}`;
  if (programSlug.startsWith("finland-")) return `/ru/finland/programs/${programSlug}`;
  if (programSlug.startsWith("denmark-")) return `/ru/denmark/programs/${programSlug}`;
  if (programSlug.startsWith("nordic-")) {
    return `/ru/sweden/programs/sweden-family-reunification`;
  }
  return `/ru/programs/${programSlug}`;
}

/** Legacy /ru/scandinavia* → per-country Nordic corridors (301). */
function redirectScandinaviaPaths(request: NextRequest): NextResponse | null {
  const { pathname, search } = request.nextUrl;
  if (!pathname.startsWith("/ru/scandinavia")) return null;

  let destination: string | null = null;

  const programMatch = pathname.match(/^\/ru\/scandinavia\/programs\/([^/]+)\/?$/);
  if (programMatch) {
    const slug = decodeURIComponent(programMatch[1]);
    if (slug.startsWith("denmark-")) {
      destination = `/ru/denmark/programs/${slug}`;
    } else if (slug.startsWith("sweden-")) {
      destination = `/ru/sweden/programs/${slug}`;
    } else if (slug.startsWith("nordic-")) {
      destination = `/ru/sweden/programs/sweden-family-reunification`;
    } else if (slug.startsWith("norway-")) {
      destination = `/ru/norway/programs/${slug}`;
    } else if (slug.startsWith("finland-")) {
      destination = `/ru/finland/programs/${slug}`;
    } else {
      destination = `/ru/sweden/programs/${slug}`;
    }
  } else if (pathname === "/ru/scandinavia" || pathname === "/ru/scandinavia/") {
    destination = "/ru/sweden";
  } else if (pathname === "/ru/scandinavia/wizard" || pathname.startsWith("/ru/scandinavia/wizard/")) {
    destination = "/ru/sweden/wizard";
  } else if (pathname === "/ru/scandinavia/digest" || pathname.startsWith("/ru/scandinavia/digest/")) {
    destination = "/ru/sweden/digest";
  } else if (pathname === "/ru/scandinavia/results" || pathname.startsWith("/ru/scandinavia/results/")) {
    destination = "/ru/sweden/results";
  } else {
    destination = `/ru/sweden${pathname.slice("/ru/scandinavia".length)}`;
  }

  if (!destination || destination === pathname) return null;
  return NextResponse.redirect(new URL(`${destination}${search}`, request.url), 301);
}

/** Legacy flat /ru/programs/:slug → corridor-scoped program URL (301). */
function redirectLegacyProgramPaths(request: NextRequest): NextResponse | null {
  const { pathname, search } = request.nextUrl;
  const match = pathname.match(/^\/ru\/programs\/([^/]+)$/);
  if (!match) return null;

  const slug = decodeURIComponent(match[1]);
  const destination = legacyProgramPath(slug);
  if (destination === pathname) return null;

  return NextResponse.redirect(new URL(`${destination}${search}`, request.url), 301);
}

/** /ru/* and other main-site sections on satellite host → www (corridor lives on main domain). */
function redirectSatelliteCorridorPaths(request: NextRequest): NextResponse | null {
  const host = hostName(request);
  if (!isSatelliteHost(host)) return null;

  const { pathname, search } = request.nextUrl;
  const mainSitePrefixes = ["/ru", "/admin", "/llms-full.txt"];
  if (mainSitePrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))) {
    if (pathname === "/llms.txt") return null;
    return NextResponse.redirect(`https://${CANONICAL_HOST}${pathname}${search}`, 301);
  }
  return null;
}

/** porto.emigro.online + portugal.emigro.online → www (301/410 consolidation, Dec 2026). */
function handlePortoConsolidation(request: NextRequest): NextResponse | null {
  const host = hostName(request);
  if (!isPortoConsolidationHost(host)) return null;

  const { pathname, search } = request.nextUrl;
  const action = resolvePortoConsolidationAction(pathname);

  if (action.kind === "next") {
    if (pathname === "/llms.txt") {
      const url = request.nextUrl.clone();
      url.pathname = "/satellite/portugal/llms";
      return NextResponse.rewrite(url);
    }
    return NextResponse.next();
  }

  if (action.kind === "gone") {
    return new NextResponse("Gone", { status: 410 });
  }

  return NextResponse.redirect(`${action.destination}${search}`, action.status);
}

function rewriteSpainSatellite(request: NextRequest): NextResponse | null {
  const host = hostName(request);
  if (!isSpainSatelliteHost(host)) return null;

  const { pathname } = request.nextUrl;
  if (isSatelliteSharedPath(pathname)) return NextResponse.next();
  if (pathname.startsWith("/satellite/spain")) {
    return NextResponse.next();
  }

  if (pathname === "/llms.txt") {
    const url = request.nextUrl.clone();
    url.pathname = "/satellite/spain/llms";
    return NextResponse.rewrite(url);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/satellite/spain${pathname === "/" ? "" : pathname}`;
  const res = NextResponse.rewrite(url);
  if (pathname === "/") {
    res.headers.set("Link", `<https://${SPAIN_SATELLITE_HOST}>; rel="canonical"`);
  }
  return res;
}

function rewriteItalySatellite(request: NextRequest): NextResponse | null {
  const host = hostName(request);
  if (!isItalySatelliteHost(host)) return null;

  const { pathname } = request.nextUrl;
  if (isSatelliteSharedPath(pathname)) return NextResponse.next();
  if (pathname.startsWith("/satellite/italy")) {
    return NextResponse.next();
  }

  if (pathname === "/llms.txt") {
    const url = request.nextUrl.clone();
    url.pathname = "/satellite/italy/llms";
    return NextResponse.rewrite(url);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/satellite/italy${pathname === "/" ? "" : pathname}`;
  const res = NextResponse.rewrite(url, {
    request: { headers: requestHeadersWithUiLocale(request) },
  });
  applyContentLanguage(res, pathname);
  if (pathname === "/") {
    res.headers.set("Link", `<https://${ITALY_SATELLITE_HOST}>; rel="canonical"`);
  }
  return res;
}

function rewriteThailandSatellite(request: NextRequest): NextResponse | null {
  const host = hostName(request);
  if (!isThailandSatelliteHost(host)) return null;

  const { pathname } = request.nextUrl;
  if (isSatelliteSharedPath(pathname)) return NextResponse.next();
  if (pathname.startsWith("/satellite/thailand")) return NextResponse.next();

  if (pathname === "/llms.txt") {
    const url = request.nextUrl.clone();
    url.pathname = "/satellite/thailand/llms";
    return NextResponse.rewrite(url);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/satellite/thailand${pathname === "/" ? "" : pathname}`;
  const res = NextResponse.rewrite(url);
  if (pathname === "/") {
    res.headers.set("Link", `<https://${THAILAND_SATELLITE_HOST}>; rel="canonical"`);
  }
  return res;
}

function shouldRedirectToCanonical(request: NextRequest): URL | null {
  const host = hostName(request);
  if (isLocalHost(host) || isPreviewHost(host) || isSatelliteHost(host)) return null;

  const proto = request.headers.get("x-forwarded-proto");
  const needsHttps = proto === "http";
  const needsWww = host === "emigro.online";

  if (!needsHttps && !needsWww) return null;

  const url = request.nextUrl.clone();
  url.protocol = "https:";
  url.host = CANONICAL_HOST;
  return url;
}

export function middleware(request: NextRequest) {
  const wwwSatellite = redirectWwwSatelliteToSubdomain(request);
  if (wwwSatellite) return wwwSatellite;

  const misplaced = redirectMisplacedSatellitePaths(request);
  if (misplaced) return misplaced;

  const legacyProgram = redirectLegacyProgramPaths(request);
  if (legacyProgram) return legacyProgram;

  const scandinavia = redirectScandinaviaPaths(request);
  if (scandinavia) return scandinavia;

  const satelliteCorridor = redirectSatelliteCorridorPaths(request);
  if (satelliteCorridor) return satelliteCorridor;

  const portoConsolidation = handlePortoConsolidation(request);
  if (portoConsolidation) return portoConsolidation;

  const spainSatellite = rewriteSpainSatellite(request);
  if (spainSatellite) return spainSatellite;

  const italySatellite = rewriteItalySatellite(request);
  if (italySatellite) return italySatellite;

  const thailandSatellite = rewriteThailandSatellite(request);
  if (thailandSatellite) return thailandSatellite;

  const canonicalUrl = shouldRedirectToCanonical(request);
  if (canonicalUrl) {
    return NextResponse.redirect(canonicalUrl, 301);
  }

  const { pathname } = request.nextUrl;

  function nextWithLocaleHints(): NextResponse {
    const res = NextResponse.next({
      request: { headers: requestHeadersWithUiLocale(request) },
    });
    applyContentLanguage(res, pathname);
    return res;
  }

  if (!pathname.startsWith("/admin")) return nextWithLocaleHints();
  if (pathname === "/admin/login") return nextWithLocaleHints();

  const secret = process.env.EMIGRO_ADMIN_SECRET?.trim();
  if (!secret) return nextWithLocaleHints();

  const token = request.cookies.get("emigro_admin")?.value;
  if (token === secret) return nextWithLocaleHints();

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/admin/login";
  loginUrl.searchParams.set("from", pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    // Static extensions skipped — except /llms.txt (satellite rewrite) and
    // /sitemap.xml + /robots.txt (portugal.* → porto 301; host-scoped sitemap).
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|gif|ico|txt|xml)).*)",
    "/llms.txt",
    "/sitemap.xml",
    "/robots.txt",
  ],
};
