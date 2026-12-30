import { countContinentsOf, fitNames, nameInSentence, type PublicCard } from "@/lib/countries/card";
import { COPIES, type Lang } from "@/lib/countries/copy";

export type CardContent = {
  look: "map" | "plan" | "newYear";
  lead: string;
  /** The large number. The year card is a list and has none. */
  big: string;
  places: string;
  /** Where the person lived. */
  home: string;
  /** Pace on the map, signature on the letter. */
  note: string;
  question: string[];
};

/** Every word on the picture. A story has room for more names than the wide card. */
export function cardContent(card: PublicCard, lang: Lang, story: boolean, festive: boolean): CardContent {
  const copy = COPIES[lang];
  const count = card.countries.length;

  if (card.kind === "map") {
    const note = card.yearsLeft ? copy.paceLine(card.yearsLeft) : "";
    return {
      look: "map",
      lead: copy.mapLead(card.name),
      big: String(count),
      places: `${copy.countries(count)} ${copy.continents(countContinentsOf(card.countries))}`,
      home: card.lived?.length ? copy.lived(fitNames(card.lived, story ? 40 : note ? 16 : 36, lang, nameInSentence)) : "",
      note,
      question: [copy.mapAsk],
    };
  }
  if (card.kind === "year") {
    return { look: "map", lead: copy.yearHead(card.name, card.year), big: "", places: copy.yearTail, home: "", note: "", question: [copy.yearCount(count), copy.yearAsk(card.year + 1)] };
  }
  if (festive) {
    return {
      look: "newYear",
      lead: copy.letterLead,
      big: String(card.year),
      places: copy.letterPlaces(fitNames(card.countries, story ? 66 : 44, lang, nameInSentence)),
      home: "",
      note: card.name ? copy.letterSign(card.name) : "",
      question: [copy.letterAsk],
    };
  }
  return { look: "plan", lead: copy.planLead(card.name), big: String(card.year), places: fitNames(card.countries, story ? 84 : 58, lang), home: "", note: "", question: [copy.planAsk] };
}
