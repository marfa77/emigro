import { COUNTRY_BY_CODE } from "@/lib/countries/list";

/** Everything a stranger with the link may know. */
export type PublicCard =
  | { kind: "map"; name: string | null; countries: string[]; yearsLeft?: number }
  | { kind: "plan"; name: string | null; year: number; countries: string[] };

/** From November people plan the next year. */
export function planYear(now = new Date()): number {
  return now.getUTCFullYear() + (now.getUTCMonth() >= 10 ? 1 : 0);
}

/** The plan card is dressed for New Year from mid-December to 14 January. */
export function isFestive(now = new Date()): boolean {
  const [month, day] = [now.getUTCMonth(), now.getUTCDate()];
  return (month === 11 && day >= 15) || (month === 0 && day <= 14);
}

const plainName = (code: string) => COUNTRY_BY_CODE.get(code)?.name ?? code;

const WITH_ARTICLE = new Set(["AE", "BS", "CF", "DO", "GB", "GM", "MH", "MV", "NL", "PH", "SB", "US"]);

/** As the name reads after «send me to». */
export function nameInSentence(code: string): string {
  if (code === "CD") return "the Democratic Republic of the Congo";
  return WITH_ARTICLE.has(code) ? `the ${plainName(code)}` : plainName(code);
}

/** «Japan, Brazil and 3 more» */
export function nameList(codes: string[], limit: number, name = plainName): string {
  const names = codes.map(name);
  if (names.length > limit) return `${names.slice(0, limit).join(", ")} and ${names.length - limit} more`;
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0] ?? "";
}

/** As many names as fit on the picture. */
export function fitNames(codes: string[], maxChars: number, name = plainName): string {
  for (let limit = codes.length; limit > 1; limit--) {
    const text = nameList(codes, limit, name);
    if (text.length <= maxChars) return text;
  }
  return nameList(codes, 1, name);
}

export function paceLine(yearsLeft: number): string {
  return `The rest will take about ${yearsLeft} more years`;
}

/** For New Year the plan is a letter to Santa. */
export function cardText(card: PublicCard, festive = isFestive()): string {
  if (card.kind === "plan" && festive) {
    const love = card.name ? ` Love, ${card.name}.` : "";
    return `Dear Santa, in ${card.year} please send me to ${nameList(card.countries, 8, nameInSentence)}.${love} What’s on your list?`;
  }
  if (card.kind === "plan") {
    return `${card.name ? `${card.name}’s` : "My"} ${card.year} plan: ${nameList(card.countries, 8)}. Where are you going?`;
  }
  const n = card.countries.length;
  const pace = card.yearsLeft ? ` ${paceLine(card.yearsLeft)}.` : "";
  return `${card.name ? `${card.name} has` : "I’ve"} been to ${n} ${n === 1 ? "country" : "countries"}.${pace} How many have you been to?`;
}
