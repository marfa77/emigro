import { portugalCalendarPath } from "@/lib/satellite/paths";

export type EventCardTarget = { href: string; external: boolean };

/** Internal detail page when we have a slug; otherwise organiser URL. */
export function resolveEventCardTarget(
  slug: string | null | undefined,
  sourceUrl: string | null | undefined,
  basePath: string,
  query = ""
): EventCardTarget | null {
  const cleanSlug = slug?.trim();
  if (cleanSlug) return { href: `${basePath}/${cleanSlug}${query}`, external: false };
  const src = sourceUrl?.trim();
  if (src && /^https?:\/\//i.test(src)) return { href: src, external: true };
  return null;
}

export function resolvePortugalEventCardTarget(
  slug: string | null | undefined,
  sourceUrl: string | null | undefined,
  query = ""
): EventCardTarget | null {
  return resolveEventCardTarget(slug, sourceUrl, portugalCalendarPath(), query);
}

/** Meta in-app browsers often break Next.js client navigations on tap. */
export function preferHardEventNavigation(userAgent: string | null | undefined): boolean {
  if (!userAgent) return false;
  return /Barcelona|Instagram|FBAN|FBAV|Telegram/i.test(userAgent);
}