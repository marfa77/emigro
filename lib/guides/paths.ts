import type { GuideLocale } from "@/lib/locale";

export function enGuidePath(slug: string): string {
  return guidePath(slug, "en");
}

export function guidePath(slug: string, locale: GuideLocale = "ru"): string {
  return `/${locale}/guides/${slug}`;
}
