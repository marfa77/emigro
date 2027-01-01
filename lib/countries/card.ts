import { COPIES, type Lang } from "@/lib/countries/copy";
import { COUNTRY_BY_CODE, countryName } from "@/lib/countries/list";

/** map: everywhere the person has been. year: where they were in one year. plan: where they want to go. */
export type ShareKind = "map" | "year" | "plan";

export const isShareKind = (value: unknown): value is ShareKind => value === "map" || value === "year" || value === "plan";

/** Everything a stranger with the link may know. */
export type PublicCard =
  | { kind: "map"; name: string | null; countries: string[]; lived?: string[]; yearsLeft?: number }
  | { kind: "year" | "plan"; name: string | null; year: number; countries: string[] };

/**
 * 22 random characters. Links to a year have «y_» in front: in the table they are stored like a plan,
 * a year with picked countries, and the prefix says which of the two it is.
 */
export const TOKEN_PATTERN = "(?:y_)?[A-Za-z0-9_-]{22}";

export const isToken = (value: string) => new RegExp(`^${TOKEN_PATTERN}$`).test(value);

/** From November people plan the next year. */
export function planYear(now = new Date()): number {
  return now.getUTCFullYear() + (now.getUTCMonth() >= 10 ? 1 : 0);
}

/** The year people were summing up (legacy year-recap cards in the database). */
export const recapYear = (now = new Date()): number => planYear(now) - 1;

const WITH_ARTICLE = new Set(["AE", "BS", "CF", "DO", "GB", "GM", "MH", "MV", "NL", "PH", "SB", "US"]);

/** As the name reads after «send me to». Russian texts keep the plain form. */
export function nameInSentence(code: string, lang: Lang): string {
  if (lang === "en" && code === "CD") return "the Democratic Republic of the Congo";
  return lang === "en" && WITH_ARTICLE.has(code) ? `the ${countryName(code, lang)}` : countryName(code, lang);
}

/** «Japan, Brazil and 3 more» */
export function nameList(codes: string[], limit: number, lang: Lang, name = countryName): string {
  const copy = COPIES[lang];
  const names = codes.map((code) => name(code, lang));
  if (names.length > limit) return `${names.slice(0, limit).join(", ")} ${copy.and} ${copy.more(names.length - limit)}`;
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} ${copy.and} ${names[names.length - 1]}` : names[0] ?? "";
}

/** As many names as fit on the picture. */
export function fitNames(codes: string[], maxChars: number, lang: Lang, name = countryName): string {
  for (let limit = codes.length; limit > 1; limit--) {
    const text = nameList(codes, limit, lang, name);
    if (text.length <= maxChars) return text;
  }
  return nameList(codes, 1, lang, name);
}

export function countContinentsOf(codes: string[]): number {
  return new Set(codes.map((code) => COUNTRY_BY_CODE.get(code)?.region)).size;
}

/** The message around the picture. */
export function cardText(card: PublicCard, lang: Lang): string {
  const copy = COPIES[lang];
  if (card.kind === "map") {
    const pace = card.yearsLeft ? ` ${copy.paceLine(card.yearsLeft)}.` : "";
    const lived = card.lived?.length ? ` ${copy.lived(nameList(card.lived, 5, lang, nameInSentence))}.` : "";
    return `${copy.mapText(card.name, card.countries.length)}${lived}${pace} ${copy.mapAsk}`;
  }
  if (card.kind === "year") {
    const head = `${copy.yearHead(card.name, card.year)} ${copy.yearTail}`;
    return `${head}: ${nameList(card.countries, 12, lang)}. ${copy.yearCount(card.countries.length)} ${copy.yearAsk(card.year + 1)}`;
  }
  return `${copy.planText(card.name, card.year, nameList(card.countries, 8, lang))} ${copy.planAsk}`;
}

/** What a friend is invited to do from this card. */
export function cardAction(card: PublicCard, lang: Lang): string {
  const copy = COPIES[lang];
  if (card.kind === "map") return copy.makeMap;
  if (card.kind === "year") return copy.makeYear(card.year);
  return copy.makePlan;
}
