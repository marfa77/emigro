/** Public site locales. RU primary; ES = LATAM→Europe; FR = Afrique francophone→France. */
export type SiteLocale = "ru" | "es" | "fr";

/** UI chrome that still accepts unused EN stubs in a few components. */
export type UiLocale = SiteLocale | "en";

/** Markdown guides on www: RU/ES/FR plus EN (international pillars). */
export type GuideLocale = SiteLocale | "en";

export function isSiteLocale(value: string): value is SiteLocale {
  return value === "ru" || value === "es" || value === "fr";
}

export function localeHomePath(locale: SiteLocale): string {
  return `/${locale}`;
}

/** Infer public product surface from a pathname (no query). */
export function siteLocaleFromPath(pathname: string | null | undefined): SiteLocale {
  const path = (pathname || "").split("?")[0];
  if (path === "/es" || path.startsWith("/es/")) return "es";
  if (path === "/fr" || path.startsWith("/fr/")) return "fr";
  return "ru";
}
