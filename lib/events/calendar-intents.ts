import { eventKind, eventTagsOf, lisbonDay, venueName, type CalendarEvent } from "@/lib/events/calendar-types";

/**
 * What a person wants from the evening. Source tags put three quarters of the feed under
 * «встречи», so a filter on them filters nothing; intents read the title and description.
 */
export const INTENTS = ["people", "language", "work", "culture", "music", "sport", "hike", "kids"] as const;
export type Intent = (typeof INTENTS)[number];

const RULES: Array<[Exclude<Intent, "hike">, RegExp]> = [
  ["language", /языков|language|lingo|tandem|toastmasters|разговорн\S* португал|книжн\S* клуб/i],
  ["work", /нетворк|networking|стартап|предприним|coworking|коворкинг|бизнес|делов|инвест|недвижим|property|innovation|инженер|разработчик|digital nomads|\bИТ\b|\bIT\b|\bAI\b|искусственн|\bbuild room\b|hitech/i],
  ["culture", /выставк|лекци|литератур|книг|книжн|кино|movie|показ|мастер-класс|воркшоп|workshop|галере|стендап|stand-?up|театр|дискусси|прогулк|погреб|экскурс|писател|семинар/i],
  ["music", /техно|techno|хаус|\bhouse\b|вечеринк|концерт|\bdj\b|винил|\bparty\b|фестиваль|нового года|новогодн|новый год|passagem de ano|хардгрув|вокальн/i],
  ["sport", /\bбег|пробежк|running|пилатес|pilates|йог[аи]|yoga|плава|купани|swim|танц|dance|футбол/i],
  ["kids", /детск|\bkids\b|для детей|семейн/i],
  ["people", /знаком|незнаком|новыми людьми|strangers|internationals|solo travell|ужин|обед|бранч|brunch|happy hour|drinks|напитк|games|игр[аы]|quiz|викторин|общени|для приезжих/i],
];

export function eventIntents(event: CalendarEvent): Intent[] {
  const tags = eventTagsOf(event);
  const north = event.city !== "Porto";
  if (event.source_id === "liga" || tags.includes("sport")) return ["sport"];
  if (tags.includes("hike") && north) return ["hike"];
  const text = `${event.title}\n${event.description || ""}`;
  const found = RULES.filter(([, rule]) => rule.test(text)).map(([intent]) => intent) as Intent[];
  if ((tags.includes("talk") || tags.includes("exhibition") || tags.includes("literature")) && !found.includes("culture") && !found.includes("work")) found.push("culture");
  if (tags.includes("music") && !found.includes("music")) found.push("music");
  if (!found.length) found.push("people");
  return found;
}

/** Old ?tag= links (channel posts, search results) land on the closest intent. */
export function intentFromParam(value: string | null | undefined): Intent | null {
  if (!value) return null;
  if ((INTENTS as readonly string[]).includes(value)) return value as Intent;
  const legacy: Record<string, Intent> = {
    social: "people", food: "people", night: "music", talk: "culture", theatre: "culture", cinema: "culture",
    exhibition: "culture", literature: "culture", dance: "sport", family: "kids", bike: "sport", wellness: "sport", water: "sport",
  };
  return legacy[value] ?? null;
}

/** Collectors sweep all Portugal; these places are a trip, not an evening out from Porto. */
const FAR = /porto covo|coimbra|bussaco|bu[cç]aco|mort[aá]gua|\bseia\b|f[aá]tima|viseu|leiria|lisboa|cascais|sintra|algarve|[eé]vora/i;

/** Porto and the north, without far trips and without the same event from two sources. */
export function curatePortoEvents(events: CalendarEvent[]): CalendarEvent[] {
  const out: CalendarEvent[] = [];
  const seen = new Map<string, number>();
  for (const event of events) {
    if (event.city === "Lisboa" || FAR.test(event.source_id === "liga" ? event.location : `${event.title} ${event.location}`)) continue;
    const name = event.title.toLowerCase().replace(/[^a-zа-яё0-9]+/gi, " ").trim().split(" ").slice(0, 2).join(" ");
    const key = `${lisbonDay(event.start_at)}|${event.start_at}|${name}`;
    const at = seen.get(key);
    if (at === undefined) {
      seen.set(key, out.length);
      out.push(event);
    } else if (!out[at]!.image_url && !out[at]!.cover_url && (event.image_url || event.cover_url)) {
      out[at] = event;
    }
  }
  return out;
}

/** Everything the list needs, decided on the server: no regexes or long texts in the browser. */
export type PlannerEvent = {
  slug: string;
  title: string;
  day: string;
  start: string | null;
  end: string | null;
  place: string;
  photo: string | null;
  lang: string | null;
  price: string | null;
  free: boolean;
  kind: string;
  intents: Intent[];
  sourceUrl: string | null;
};

export function toPlannerEvent(event: CalendarEvent, clock: string | null): PlannerEvent {
  const [start, end] = clock ? clock.split("–") : [null, null];
  const place = venueName(event).split("|")[0]!.trim();
  const free = !!event.price_label && /бесплатно|free|gr[aá]tis|gratuito/i.test(event.price_label);
  return {
    slug: event.slug,
    title: event.title,
    day: lisbonDay(event.start_at),
    start: start ?? null,
    end: end ?? null,
    place: /^-?\d{1,3}\.\d+/.test(place) ? "" : place,
    photo: event.image_url || event.cover_url || null,
    lang: event.lang ?? null,
    // «по записи на Meetup» is how to sign up, not a price; the event page says it.
    price: event.price_label && !/запис/i.test(event.price_label) ? event.price_label : null,
    free,
    kind: eventKind(event),
    intents: eventIntents(event),
    sourceUrl: event.source_url?.trim() || null,
  };
}
