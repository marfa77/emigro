import type { OutdoorEvent } from "@/lib/news/outdoor/types";
import { fetchJson, fetchText, mapsUrlFor } from "@/lib/news/outdoor/util";

/**
 * Sport around Porto: races from Portugal Running, football from ESPN, arena matches from
 * the FC Porto agenda. Titles and descriptions are composed here in Russian from the listed
 * facts, so nothing goes through a translator.
 */

const DAY = 86_400_000;
/** Races are booked months ahead; the public read policy stops at 120 days. */
export const RACE_HORIZON_DAYS = 115;

function lisbonOffsetHours(date: Date): number {
  const name = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Lisbon", timeZoneName: "shortOffset" })
    .formatToParts(date)
    .find((part) => part.type === "timeZoneName")?.value;
  return Number(name?.replace("GMT", "") || 0);
}

/** Lisbon wall-clock time as UTC. "00:00" without an end means "no published hour" across the calendar. */
export function lisbonIso(day: string, clock = "00:00"): string {
  const guess = new Date(`${day}T${clock}:00Z`);
  return new Date(guess.getTime() - lisbonOffsetHours(guess) * 3_600_000).toISOString();
}

export function decode(text: string): string {
  return text
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .trim();
}

function event(partial: Partial<OutdoorEvent> & Pick<OutdoorEvent, "key" | "sourceId" | "organizer" | "title" | "description" | "startIso" | "location" | "url">): OutdoorEvent {
  const address = partial.address ?? null;
  return {
    aboutPt: null,
    includesPt: null,
    endIso: null,
    lat: null,
    lng: null,
    tickets: [],
    priceLabel: null,
    imageUrl: null,
    ...partial,
    address,
    mapsUrl: mapsUrlFor({ lat: null, lng: null, address, location: partial.location }),
  };
}

/* ---------- races ---------- */

type Offer = { name?: string; price?: string | number; availability?: string; url?: string };
type RaceLd = {
  "@type"?: string | string[];
  name?: string;
  startDate?: string;
  eventStatus?: string;
  location?: { address?: { addressLocality?: string } };
  offers?: Offer[] | Offer;
  organizer?: { name?: string };
};

/** «Corrida 10 km» → «забег 10 км». Unknown wording stays as the organiser wrote it. */
export function raceDistance(name: string): string {
  const km = name.match(/(\d+(?:[.,]\d+)?)\s*(?:km|k)\b/i)?.[1]?.replace(".", ",");
  const kind = /kids|crian|infantil|jovem|benjamin/i.test(name)
    ? "детский забег"
    : /caminhada|walk/i.test(name)
      ? "ходьба"
      : /meia[- ]maratona|half/i.test(name)
        ? "полумарафон"
        : /ultra/i.test(name)
          ? "ультратрейл"
          : /maratona|marathon/i.test(name)
            ? "марафон"
            : /trail|trilho/i.test(name)
              ? "трейл"
              : /estafeta/i.test(name)
                ? "эстафета"
                : /corrida|run|race|silvestre/i.test(name)
                  ? "забег"
                  : null;
  // Relay formats and age groups read as noise in a Russian sentence.
  if (!kind) return km ? `${km} км` : "";
  return km ? `${kind} ${km} км` : kind;
}

function raceKind(title: string, offers: Offer[]): string {
  const text = `${title} ${offers.map((offer) => offer.name).join(" ")}`;
  if (/duatlo|triatlo/i.test(title)) return /triatlo/i.test(title) ? "триатлон" : "дуатлон";
  if (/hyrox|hybrid|hero challenge/i.test(title)) return "функциональная гонка";
  if (/meia[- ]maratona|half marathon/i.test(title)) return "полумарафон";
  if (/\bultra\b/i.test(title)) return "ультратрейл";
  if (/maratona|marathon/i.test(title)) return "марафон";
  if (/trail|trilho/i.test(title)) return "забег по тропам";
  if (/caminhada/i.test(title) && !/corrida/i.test(text)) return "ходьба";
  return "забег";
}

function ruDate(day: string): string {
  return new Intl.DateTimeFormat("ru-RU", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }).format(new Date(`${day}T12:00:00Z`));
}

const RACE_PAGES = ["https://www.portugalrunning.com/corridas-porto/", "https://www.portugalrunning.com/corridas-aveiro/"];

export async function fetchRaces(): Promise<OutdoorEvent[]> {
  const now = Date.now();
  const urls = new Map<string, string>();
  for (const page of RACE_PAGES) {
    const html = await fetchText(page, 30_000);
    if (!html) continue;
    for (const block of html.split(/<div id="event_(?=\d+_\d+")/).slice(1)) {
      const start = Number(block.match(/data-time="(\d+)-/)?.[1]) * 1000;
      const href = block.match(/href="(https:\/\/www\.portugalrunning\.com\/eventos\/[a-z0-9-]+\/)"/)?.[1];
      const place = decode(block.match(/data-location_address="([^"]*)"/)?.[1] || "");
      if (!href || !Number.isFinite(start) || start < now - DAY || start > now + RACE_HORIZON_DAYS * DAY) continue;
      // Espinho belongs to Aveiro on paper and to Porto by train.
      if (page.includes("aveiro") && !/espinho/i.test(place)) continue;
      urls.set(href, place);
    }
  }
  const out: OutdoorEvent[] = [];
  const queue = [...urls];
  // Three at a time: polite to the site, quick enough for the cron.
  while (queue.length) {
    const batch = await Promise.all(queue.splice(0, 3).map(([href, place]) => readRace(href, place)));
    out.push(...batch.filter((item): item is OutdoorEvent => !!item));
  }
  return out;
}

async function readRace(href: string, place: string): Promise<OutdoorEvent | null> {
  const html = await fetchText(href, 25_000);
  if (!html) return null;
  let race: RaceLd | null = null;
  for (const match of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(match[1]!) as RaceLd & { "@graph"?: RaceLd[] };
      race = (data["@graph"] || [data]).find((node) => String(node["@type"]).includes("SportsEvent")) || race;
    } catch {
      /* another block */
    }
  }
  const day = race?.startDate?.slice(0, 10);
  if (!race?.name || !day || /Cancel|Postpone/i.test(race.eventStatus || "")) return null;
  const offers = ([] as Offer[]).concat(race.offers || []);
  const open = offers.filter((offer) => !/SoldOut|OutOfStock/i.test(offer.availability || ""));
  const prices = open.map((offer) => Number(offer.price)).filter((price) => Number.isFinite(price) && price > 0);
  const town = race.location?.address?.addressLocality || place.split(",")[0]!.trim() || "Porto";
  const name = decode(race.name).replace(/\s+20\d\d\b/, "").trim();
  const kind = raceKind(name, offers);
  const distances = [...new Set(offers.map((offer) => raceDistance(decode(offer.name || ""))).filter(Boolean))];
  const clock = race.startDate!.match(/T(\d\d:\d\d)/)?.[1];
  const min = prices.length ? Math.min(...prices) : null;
  const price = min === null ? null : `${prices.length > 1 ? "от " : ""}€${Number.isInteger(min) ? min : min.toFixed(2)}`;
  const signup = open.find((offer) => /^https?:/.test(offer.url || ""))?.url;
  return event({
    key: `running:${href.match(/eventos\/([a-z0-9-]+)/)![1]}`,
    sourceId: "running",
    organizer: race.organizer?.name ? decode(race.organizer.name) : "Portugal Running",
    title: `${name}: ${kind}`,
    description: [
      `Старт ${ruDate(day)}, ${town}.`,
      distances.length ? `Дистанции: ${distances.join(", ")}.` : "",
      offers.length && !open.length ? "Регистрация закрыта или мест не осталось." : "Участвовать можно только по предварительной регистрации.",
      clock ? "" : "Время старта и маршрут организатор публикует на странице забега.",
    ]
      .filter(Boolean)
      .join(" "),
    startIso: lisbonIso(day, clock || "00:00"),
    location: town,
    address: `${town}, Portugal`,
    priceLabel: offers.length && !open.length ? "мест нет" : price,
    url: signup || href,
    // No picture: the site's banners are generated and some still carry a race's old date.
    tags: ["sport"],
  });
}

/* ---------- football: every competition FC Porto plays at home ---------- */

type EspnEvent = {
  id?: string;
  date?: string;
  timeValid?: boolean;
  season?: { displayName?: string };
  league?: { name?: string };
  competitions?: Array<{
    timeValid?: boolean;
    status?: { type?: { state?: string } };
    venue?: { fullName?: string; address?: { city?: string } };
    competitors?: Array<{ homeAway?: string; team?: { displayName?: string } }>;
  }>;
};

function competitionRu(name: string): string {
  if (/champions league/i.test(name)) return "Лига чемпионов";
  if (/europa league/i.test(name)) return "Лига Европы";
  if (/ta[cç]a de portugal|portuguese cup/i.test(name)) return "Кубок Португалии";
  if (/ta[cç]a da liga|league cup/i.test(name)) return "Кубок лиги";
  if (/primeira liga/i.test(name)) return "чемпионат Португалии";
  return name;
}

/** ESPN drops Portuguese accents. */
const CLUB: Record<string, string> = {
  "Vitória de Guimaraes": "Vitória de Guimarães",
  "FC Famalicao": "FC Famalicão",
  Maritimo: "Marítimo",
  "C.D. Nacional": "Nacional",
  Braga: "SC Braga",
};
const club = (name?: string) => (name ? CLUB[name] || name : undefined);

const FC_PORTO_TICKETS = "https://bilhetes.fcporto.pt/";

export async function fetchFootball(): Promise<OutdoorEvent[]> {
  const base = "https://site.api.espn.com/apis/site/v2/sports/soccer";
  const [porto, today] = await Promise.all([
    fetchJson<{ events?: EspnEvent[] }>(`${base}/all/teams/437/schedule?fixture=true`),
    fetchJson<{ leagues?: Array<{ calendar?: string[] }>; events?: EspnEvent[] }>(`${base}/por.1/scoreboard`),
  ]);
  const now = Date.now();
  // The rest of the league, for the clubs a short train ride away.
  const days = (today?.leagues?.[0]?.calendar || [])
    .map((stamp) => stamp.slice(0, 10))
    .filter((day) => Date.parse(day) >= now - DAY && Date.parse(day) <= now + 30 * DAY);
  const league: EspnEvent[] = [];
  for (const day of [...new Set(days)]) {
    const board = await fetchJson<{ events?: EspnEvent[] }>(`${base}/por.1/scoreboard?dates=${day.replace(/-/g, "")}`);
    league.push(...(board?.events || []));
  }
  const near: Record<string, string> = { Porto: "Porto", Braga: "Braga", Guimarães: "Guimarães", Barcelos: "Barcelos", "Vila do Conde": "Vila do Conde", "Vila Nova de Famalicão": "Famalicão", "Moreira de Cónegos": "Guimarães", Arouca: "Arouca" };
  const out = new Map<string, OutdoorEvent>();
  for (const match of [...(porto?.events || []), ...league]) {
    const game = match.competitions?.[0];
    const start = Date.parse(match.date || "");
    const city = near[game?.venue?.address?.city || ""];
    const home = club(game?.competitors?.find((side) => side.homeAway === "home")?.team?.displayName);
    const away = club(game?.competitors?.find((side) => side.homeAway === "away")?.team?.displayName);
    if (!match.id || !city || !home || !away || out.has(match.id) || game?.status?.type?.state === "post") continue;
    if (!Number.isFinite(start) || start < now - 2 * 3_600_000 || start > now + RACE_HORIZON_DAYS * DAY) continue;
    // The league fixes the hour a few weeks ahead; until then ESPN carries a stand-in time.
    const timed = game?.timeValid !== false && match.timeValid !== false;
    const stadium = game?.venue?.fullName || city;
    const atDragao = home === "FC Porto";
    const cup = competitionRu(match.league?.name || match.season?.displayName || "чемпионат Португалии");
    out.set(
      match.id,
      event({
        // Same key as the older league collector, so a moved match updates its row.
        key: `liga:${match.id}`,
        sourceId: "liga",
        organizer: home,
        title: `${home} — ${away}: футбол, ${cup}`,
        description: `Домашний матч ${home} на стадионе ${stadium}, ${cup}. ${atDragao ? "Билеты продаёт клуб на своём сайте." : "Билеты продаёт клуб-хозяин."} ${timed ? "Лига может перенести матч, проверьте дату перед поездкой." : "Точный день тура и час лига ещё не объявила."}`,
        startIso: timed ? new Date(start).toISOString() : lisbonIso(match.date!.slice(0, 10)),
        location: `${stadium}, ${city}`,
        address: `${stadium}, ${city}, Portugal`,
        url: atDragao ? FC_PORTO_TICKETS : `https://www.espn.com/soccer/match/_/gameId/${match.id}`,
        tags: ["sport"],
      })
    );
  }
  return [...out.values()];
}

/* ---------- Dragão Arena: basketball, handball, roller hockey, volleyball ---------- */

const ARENA_SPORT: Array<[RegExp, string]> = [
  [/basquet/i, "баскетбол"],
  [/andebol/i, "гандбол"],
  [/hoquei|hóquei/i, "хоккей на роликах"],
  [/voleibol/i, "волейбол"],
];

/** The club agenda lists one month; youth teams and museum events are left out. */
export async function fetchDragaoArena(): Promise<OutdoorEvent[]> {
  const html = await fetchText("https://www.fcporto.pt/pt/agenda", 30_000);
  if (!html) return [];
  const clean = html.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<!--[\s\S]*?-->/g, "");
  const today = lisbonIso(new Date().toISOString().slice(0, 10));
  const out: OutdoorEvent[] = [];
  for (const dayBlock of clean.split(/<div id="(?=\d{4}-\d{2}-\d{2}")/).slice(1)) {
    const day = dayBlock.slice(0, 10);
    for (const hour of dayBlock.split(/class="events-list-hour"[^>]*>/).slice(1)) {
      const clock = hour.match(/^(\d\d:\d\d)/)?.[1];
      for (const item of hour.split(/<li class="event-detail"/).slice(1)) {
        const name = decode(item.match(/itemprop="name"[^>]*>([^<]+)/)?.[1] || "");
        const place = decode(item.match(/itemprop="location"[^>]*>([^<]+)/)?.[1] || "");
        const cup = decode(item.match(/itemprop="competition"[^>]*>([^<]+)/)?.[1] || "");
        const tags = [...item.matchAll(/event-detail-tag"[^>]*>([^<]+)/g)].map((match) => match[1]!).join(" ");
        const sport = ARENA_SPORT.find(([rule]) => rule.test(`${tags} ${cup}`))?.[1];
        const teams = name.split(/\s+vs\.?\s+/i);
        if (!clock || !sport || teams.length !== 2 || !/drag[aã]o arena/i.test(place)) continue;
        if (/sub-?\s?\d\d|juniores|juvenis/i.test(`${cup} ${tags}`)) continue;
        const startIso = lisbonIso(day, clock);
        if (startIso < today) continue;
        out.push(
          event({
            key: `fcporto:${day}:${teams.join("-").toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-")}`,
            sourceId: "fcporto",
            organizer: "FC Porto",
            title: `${teams[0]!.trim()} — ${teams[1]!.trim()}: ${sport}`,
            description: `Домашний матч FC Porto в зале Dragão Arena рядом со стадионом: ${sport}, ${cup}. Билеты продаёт клуб на своём сайте.`,
            startIso,
            location: "Dragão Arena, Porto",
            address: "Dragão Arena, Porto, Portugal",
            url: FC_PORTO_TICKETS,
            tags: ["sport"],
          })
        );
      }
    }
  }
  return out;
}
