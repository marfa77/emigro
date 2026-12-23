/** Public site locales. RU primary; ES = LATAM→Europe; FR = Afrique francophone→France. */
export type SiteLocale = "ru" | "es" | "fr";

/** UI chrome that still accepts unused EN stubs in a few components. */
export type UiLocale = SiteLocale | "en";

/** Markdown guides on www: RU/ES/FR plus EN (international pillars). */
export type GuideLocale = SiteLocale | "en";

/** Value for root `<html lang>` and middleware request header. */
export type HtmlUiLocale = GuideLocale;

export const HTML_UI_LOCALE_HEADER = "x-emigro-ui-locale";

export function htmlUiLocaleFromPathname(pathname: string | null | undefined): HtmlUiLocale {
  const path = (pathname || "").split("?")[0];
  if (path === "/en" || path.startsWith("/en/")) return "en";
  if (path === "/es" || path.startsWith("/es/")) return "es";
  if (path === "/fr" || path.startsWith("/fr/")) return "fr";
  return "ru";
}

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
