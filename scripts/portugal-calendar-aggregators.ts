/**
 * Pulls Porto meetups, talks and networking from public event feeds into the satellite calendar.
 *
 * Sources (anonymous, no login, robots-allowed paths only):
 *   Luma       api.lu.ma/discover/get-paginated-events around Porto
 *   Meetup     /find/ search page, __NEXT_DATA__ (not /gql, which robots disallows)
 *   Eventbrite /d/portugal--porto/networking/ listing, __SERVER_DATA__
 *   Gancio     eventos.coletivos.org/api/events, Porto places only
 *
 * SYNC (sync-meetup.app) has no public feed: its data sits in a private backend. Skipped.
 *
 * Rows go in without image_url unless --images is passed. The VPS Telegram channel posts
 * any upcoming row with a photo; until it skips aggregator sources, photos stay off.
 *
 *   npx tsx scripts/portugal-calendar-aggregators.ts --dry-run
 *   npx tsx scripts/portugal-calendar-aggregators.ts
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local" });

const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36";
const HORIZON_DAYS = 45;
const PORTO_METRO = /porto|gaia|matosinhos|maia|gondomar|valongo|le[çc]a|senhora da hora|espinho|vila do conde|p[óo]voa/i;

type Item = {
  source: string;
  id: string;
  title: string;
  description: string | null;
  start: string;
  end: string | null;
  venue: string;
  address: string | null;
  lat: number | null;
  lng: number | null;
  price: string | null;
  url: string;
  image: string | null;
  organizer: string | null;
};

async function get(url: string): Promise<string> {
  const res = await fetch(url, { headers: { "user-agent": UA, accept: "text/html,application/json" } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/* ---------- Luma ---------- */

type LumaEntry = {
  event: {
    api_id: string;
    name: string;
    start_at: string;
    end_at: string | null;
    url: string;
    cover_url?: string | null;
    location_type?: string;
    geo_address_info?: { address?: string; full_address?: string; city?: string; country_code?: string } | null;
    coordinate?: { latitude: number; longitude: number } | null;
  };
  calendar?: { name?: string } | null;
  ticket_info?: { is_free?: boolean; price?: { cents: number; currency: string } | null } | null;
};

async function luma(): Promise<Item[]> {
  const out: Item[] = [];
  let cursor = "";
  for (let page = 0; page < 6; page++) {
    const url = `https://api.lu.ma/discover/get-paginated-events?latitude=41.1579&longitude=-8.6291&pagination_limit=50${cursor ? `&pagination_cursor=${encodeURIComponent(cursor)}` : ""}`;
    const data = JSON.parse(await get(url)) as { entries: LumaEntry[]; has_more: boolean; next_cursor?: string };
    for (const entry of data.entries) {
      const ev = entry.event;
      const geo = ev.geo_address_info || {};
      if (ev.location_type && ev.location_type !== "offline") continue;
      if (geo.country_code && geo.country_code !== "PT") continue;
      const price = entry.ticket_info?.is_free
        ? "бесплатно"
        : entry.ticket_info?.price
          ? `€${(entry.ticket_info.price.cents / 100).toFixed(entry.ticket_info.price.cents % 100 ? 2 : 0)}`
          : null;
      out.push({
        source: "luma",
        id: ev.api_id,
        title: ev.name,
        description: null,
        start: ev.start_at,
        end: ev.end_at,
        venue: [geo.address, geo.city].filter(Boolean).join(", ") || "Porto",
        address: geo.full_address || null,
        lat: ev.coordinate?.latitude ?? null,
        lng: ev.coordinate?.longitude ?? null,
        price,
        url: `https://luma.com/${ev.url}`,
        image: ev.cover_url || null,
        organizer: entry.calendar?.name || null,
      });
    }
    if (!data.has_more || !data.next_cursor) break;
    cursor = data.next_cursor;
    await sleep(1000);
  }
  return out;
}

/* ---------- Meetup ---------- */

type Apollo = Record<string, Record<string, unknown>>;

function deref<T>(state: Apollo, value: unknown): T | null {
  if (value && typeof value === "object" && "__ref" in (value as object)) {
    return (state[(value as { __ref: string }).__ref] as T) ?? null;
  }
  return (value as T) ?? null;
}

function plain(markdown: unknown, max = 700): string | null {
  if (typeof markdown !== "string" || !markdown.trim()) return null;
  const text = markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_#>`~]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? `${text.slice(0, max).replace(/\s+\S*$/, "")}…` : text;
}

async function meetup(): Promise<Item[]> {
  const out: Item[] = [];
  const pages = [
    "https://www.meetup.com/find/?location=pt--porto&source=EVENTS&eventType=inPerson",
    "https://www.meetup.com/find/?location=pt--porto&source=EVENTS&eventType=inPerson&categoryId=546",
  ];
  for (const page of pages) {
    const html = await get(page);
    const match = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
    if (!match) continue;
    const state = (JSON.parse(match[1]!).props?.pageProps?.__APOLLO_STATE__ || {}) as Apollo;
    for (const [key, raw] of Object.entries(state)) {
      if (!key.startsWith("Event:") || typeof raw.title !== "string" || typeof raw.dateTime !== "string") continue;
      if (raw.eventType && raw.eventType !== "PHYSICAL") continue;
      const venue = deref<{ name?: string; address?: string; city?: string; lat?: number; lon?: number }>(state, raw.venue);
      const group = deref<{ name?: string }>(state, raw.group);
      const photo = deref<{ highResUrl?: string }>(state, raw.featuredEventPhoto);
      out.push({
        source: "meetup",
        id: String(raw.id),
        title: raw.title,
        description: plain(raw.description),
        start: new Date(raw.dateTime).toISOString(),
        end: null,
        venue: [venue?.name, venue?.city].filter(Boolean).join(", ") || "Porto",
        address: venue?.address || null,
        lat: venue?.lat ?? null,
        lng: venue?.lon ?? null,
        price: raw.feeSettings ? null : "по записи на Meetup",
        url: String(raw.eventUrl),
        image: photo?.highResUrl || null,
        organizer: group?.name || null,
      });
    }
    await sleep(1500);
  }
  return out;
}

/* ---------- Eventbrite ---------- */

type EbEvent = {
  eventbrite_event_id: string;
  name: string;
  summary?: string;
  start_date: string;
  start_time: string;
  end_date?: string;
  end_time?: string;
  url: string;
  is_online_event?: boolean;
  is_cancelled?: boolean;
  image?: { url?: string } | null;
  primary_venue?: { name?: string; address?: { localized_address_display?: string; city?: string; latitude?: string; longitude?: string } } | null;
  primary_organizer?: { name?: string } | null;
};

/** Eventbrite gives Lisbon wall-clock time. December and winter are UTC+0, summer UTC+1. */
function lisbonToIso(date: string, time: string): string {
  const guess = new Date(`${date}T${time}:00Z`);
  const offset = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Lisbon", timeZoneName: "shortOffset" })
    .formatToParts(guess)
    .find((part) => part.type === "timeZoneName")?.value;
  const hours = Number(offset?.replace("GMT", "") || 0);
  return new Date(guess.getTime() - hours * 3600_000).toISOString();
}

async function eventbrite(): Promise<Item[]> {
  const out: Item[] = [];
  for (let page = 1; page <= 3; page++) {
    const html = await get(`https://www.eventbrite.com/d/portugal--porto/networking/?page=${page}`);
    const match = html.match(/window\.__SERVER_DATA__ = ([\s\S]*?);\s*<\/script>/);
    if (!match) break;
    const results = (JSON.parse(match[1]!).search_data?.events?.results || []) as EbEvent[];
    if (!results.length) break;
    for (const ev of results) {
      if (ev.is_online_event || ev.is_cancelled) continue;
      const venue = ev.primary_venue;
      out.push({
        source: "eventbrite",
        id: ev.eventbrite_event_id,
        title: ev.name,
        description: ev.summary || null,
        start: lisbonToIso(ev.start_date, ev.start_time),
        end: ev.end_date && ev.end_time ? lisbonToIso(ev.end_date, ev.end_time) : null,
        venue: [venue?.name, venue?.address?.city].filter(Boolean).join(", ") || "Porto",
        address: venue?.address?.localized_address_display || null,
        lat: venue?.address?.latitude ? Number(venue.address.latitude) : null,
        lng: venue?.address?.longitude ? Number(venue.address.longitude) : null,
        price: null,
        url: ev.url.replace("eventbrite.co.uk", "eventbrite.com"),
        image: ev.image?.url || null,
        organizer: ev.primary_organizer?.name || null,
      });
    }
    await sleep(1500);
  }
  return out;
}

/* ---------- Gancio (eventos.coletivos.org) ---------- */

type GancioEvent = {
  id: number;
  title: string;
  slug: string;
  start_datetime: number;
  end_datetime: number | null;
  media?: Array<{ url?: string }>;
  place?: { name?: string; address?: string; latitude?: number | null; longitude?: number | null };
};

async function gancio(): Promise<Item[]> {
  const now = Math.floor(Date.now() / 1000);
  const data = JSON.parse(
    await get(`https://eventos.coletivos.org/api/events?start=${now}&end=${now + HORIZON_DAYS * 86400}&show_recurrent=true`)
  ) as GancioEvent[];
  return data
    .filter((ev) => /porto/i.test(`${ev.place?.address || ""} ${ev.place?.name || ""}`))
    .map((ev) => ({
      source: "gancio",
      id: String(ev.id),
      title: ev.title,
      description: null,
      start: new Date(ev.start_datetime * 1000).toISOString(),
      end: ev.end_datetime ? new Date(ev.end_datetime * 1000).toISOString() : null,
      venue: ev.place?.name || "Porto",
      address: ev.place?.address || null,
      lat: ev.place?.latitude ?? null,
      lng: ev.place?.longitude ?? null,
      price: null,
      url: `https://eventos.coletivos.org/event/${ev.slug}`,
      image: ev.media?.[0]?.url ? `https://eventos.coletivos.org/media/${ev.media[0].url}` : null,
      organizer: null,
    }));
}

/* ---------- classify, dedup, store ---------- */

const TALK = /palestra|confer[eê]ncia|semin[aá]rio|col[oó]quio|mesa[- ]redonda|\btalks?\b|lecture|debate|aula aberta|panel|keynote|fireside|meetup #|demo day|pitch/i;
const SOCIAL = /networking|language exchange|tandem|conversation|expats?\b|internationals|meet ?up|social|community|founders|drinks|brunch|afterwork|after-work|coworking|toastmasters|speed friend|make friends/i;
const NIGHT = /pub ?crawl|party|festa|dj\b|night|nightlife|rave/i;
const FOOD = /dinner|jantar|brunch|lunch|almo[çc]o|wine|vinho|tasting|degusta|food|cooking/i;
const HIKE = /hike|hiking|trail|trilho|caminhada|walk\b|walking|run club|running/i;
const MUSIC = /concert|concerto|jam session|live music|m[úu]sica/i;
const CLOSED = /residents only|members only|invite only|invitation only|apenas residentes|só para membros/i;
const TOURIST = /fado show|escape room|escape game|walking tour|port wine tour|tuk ?tuk|boat tour|sightseeing|cruise/i;

function classify(item: Item): { theme: string; tags: string[] } | null {
  const text = `${item.title}\n${item.description || ""}\n${item.organizer || ""}`;
  if (TOURIST.test(text) || CLOSED.test(text)) return null;
  const tags = new Set<string>();
  if (TALK.test(text)) tags.add("talk");
  if (SOCIAL.test(text) || item.source === "meetup" || item.source === "luma") tags.add("social");
  if (NIGHT.test(text)) tags.add("night");
  if (FOOD.test(text)) tags.add("food");
  if (HIKE.test(text)) tags.add("hike");
  if (MUSIC.test(text)) tags.add("music");
  if (!tags.size) tags.add("social");
  const theme = tags.has("talk") ? "culture" : tags.has("night") ? "night" : tags.has("food") ? "food" : tags.has("hike") ? "hike" : "city";
  if (tags.has("talk") || tags.has("music")) tags.add("culture");
  tags.add("porto");
  return { theme, tags: [...tags] };
}

function norm(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9а-я]+/g, " ")
    .trim()
    .slice(0, 40);
}

function slugOf(key: string): string {
  return key.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90);
}

function lisbonDay(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Lisbon" }).format(new Date(iso));
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const withImages = process.argv.includes("--images");
  const sources: Array<[string, () => Promise<Item[]>]> = [
    ["luma", luma],
    ["meetup", meetup],
    ["eventbrite", eventbrite],
    ["gancio", gancio],
  ];
  const all: Item[] = [];
  for (const [name, run] of sources) {
    try {
      const items = await run();
      console.log(`[aggregators] ${name}: ${items.length}`);
      all.push(...items);
    } catch (err) {
      console.warn(`[aggregators] ${name} failed:`, err instanceof Error ? err.message : err);
    }
  }

  const now = Date.now();
  const until = now + HORIZON_DAYS * 86400_000;
  const inWindow = all.filter((item) => {
    const start = Date.parse(item.start);
    return Number.isFinite(start) && start > now - 2 * 3600_000 && start < until && PORTO_METRO.test(`${item.venue} ${item.address || ""}`);
  });

  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
  const { data: existing, error: existingError } = await db
    .from("outdoor_events")
    .select("source_key,source_url,title,start_at")
    .gte("start_at", new Date(now - 86400_000).toISOString());
  if (existingError) throw new Error(existingError.message);
  const ours = new Set<string>();
  const seenUrl = new Set<string>();
  const seenTitle = new Set<string>();
  const byStart = new Map<string, string[]>();
  for (const row of existing || []) {
    if (!String(row.source_key).startsWith("agg-")) {
      const at = new Date(row.start_at).toISOString().slice(0, 16);
      byStart.set(at, [...(byStart.get(at) ?? []), norm(row.title)]);
    }
    if (String(row.source_key).startsWith("agg-")) ours.add(row.source_key);
    else {
      seenUrl.add(String(row.source_url).replace(/\/$/, ""));
      seenTitle.add(`${norm(row.title)}|${lisbonDay(row.start_at)}`);
    }
  }

  const rows = [];
  const batch = new Set<string>();
  let tourist = 0;
  for (const item of inWindow.sort((a, b) => Date.parse(a.start) - Date.parse(b.start))) {
    const dedupKey = `${norm(item.title)}|${lisbonDay(item.start)}`;
    if (seenUrl.has(item.url.replace(/\/$/, "")) || seenTitle.has(dedupKey) || batch.has(dedupKey)) continue;
    // Hand-written rows carry Russian titles; the same event in English shares its start minute and a long word.
    const words = norm(item.title).split(" ").filter((word) => word.length >= 4);
    const sameStart = byStart.get(new Date(item.start).toISOString().slice(0, 16)) ?? [];
    if (sameStart.some((title) => words.some((word) => title.includes(word)))) continue;
    // Gancio lists weekly canteens and classes as separate rows; one is enough.
    if (item.source === "gancio" && batch.has(`gancio|${norm(item.title)}`)) continue;
    batch.add(`gancio|${norm(item.title)}`);
    const kind = classify(item);
    if (!kind) {
      tourist++;
      continue;
    }
    batch.add(dedupKey);
    const key = `agg-${item.source}-${item.id}`;
    rows.push({
      source_key: key,
      slug: slugOf(key),
      country: "PT",
      city: "Porto",
      theme: kind.theme,
      tags: kind.tags,
      title: item.title.trim(),
      description: item.description,
      start_at: item.start,
      end_at: item.end,
      location: item.venue,
      address: item.address,
      lat: item.lat,
      lng: item.lng,
      maps_url: item.address
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.address)}`
        : item.lat && item.lng
          ? `https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lng}`
          : null,
      price_label: item.price,
      source_url: item.url,
      image_url: withImages ? item.image : null,
      source_id: item.source,
      organizer: item.organizer,
      updated_at: new Date().toISOString(),
    });
  }

  for (const row of rows) {
    console.log(`${row.start_at.slice(0, 16)}  ${row.source_id.padEnd(10)} ${row.tags.filter((t) => t !== "porto").join(",").padEnd(22)} ${row.title.slice(0, 80)}`);
  }
  console.log(`[aggregators] fetched ${all.length}, in Porto window ${inWindow.length}, tourist skipped ${tourist}, new or updated ${rows.length}`);
  if (dryRun) {
    console.log("[aggregators] dry-run, nothing written");
    return;
  }
  if (!rows.length) return;
  const { error } = await db.from("outdoor_events").upsert(rows, { onConflict: "source_key" });
  if (error) throw new Error(error.message);
  console.log(`[aggregators] upserted ${rows.length} (${ours.size} were already ours)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
