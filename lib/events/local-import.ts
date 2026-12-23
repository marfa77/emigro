import { createAdminClient } from "@/lib/admin/supabase";
import { translateToRussian } from "@/lib/events/aggregators";
import { decode, fetchDragaoArena, fetchFootball, fetchRaces } from "@/lib/events/sports";
import { OUTDOOR_SOURCES } from "@/lib/news/outdoor/sources";
import { rowFromEvent } from "@/lib/news/outdoor/store";
import type { OutdoorEvent } from "@/lib/news/outdoor/types";

/**
 * Hikes, concerts and sport for the Porto calendar. Stores rows, never posts: the Telegram
 * channel runner on the VPS is a separate script and stays off.
 */
const SPORT: Array<{ id: string; fetch: () => Promise<OutdoorEvent[]> }> = [
  { id: "running", fetch: fetchRaces },
  { id: "liga", fetch: fetchFootball },
  { id: "fcporto", fetch: fetchDragaoArena },
];
/** Lisbon and club nights stay out of the calendar; football has a wider collector above. */
const SKIP = new Set(["agendalx", "shotgun", "liga"]);
/** Hiking groups also sell trips to the centre, the south and the islands. */
const FAR_TRIP = /porto covo|lourinh|leiria|condeixa|pnsac|afetureira|mort[aá]gua|tondela|bussaco|caramulo|oliveira de frades|vouzela|\bseia\b|ilha do pico|mondego|coimbra|f[aá]tima|algarve|lisboa/i;
const COORDS = /^-?\d{1,3}\.\d+\s*,\s*-?\d{1,3}\.\d+$/;
const CYRILLIC = /[а-яё]/i;

/** «Trekking Roots: поход к рудникам» → «Поход к рудникам»; the organiser has its own line. */
function withoutOrganizer(title: string): string {
  const short = title.replace(/^(?:Trekking Roots|Montanhas do Norte|Casa da Música):\s+/, "");
  return short.charAt(0).toUpperCase() + short.slice(1);
}

export type LocalImportSummary = { counts: Record<string, number>; written: number; translated: number; failed: string[] };

export async function runLocalImport(options: { dryRun?: boolean; only?: string[] } = {}): Promise<LocalImportSummary> {
  const sources = [...SPORT, ...OUTDOOR_SOURCES.filter((source) => !SKIP.has(source.id))].filter(
    (source) => !options.only?.length || options.only.includes(source.id)
  );
  const counts: Record<string, number> = {};
  const failed: string[] = [];
  // Different sites, so they can run side by side; one broken site must not cost the rest.
  const lists = await Promise.all(
    sources.map(async (source) => {
      try {
        const events = await source.fetch();
        counts[source.id] = events.length;
        return events;
      } catch (err) {
        console.warn(`[local-import] ${source.id} failed:`, err instanceof Error ? err.message : err);
        failed.push(source.id);
        return [];
      }
    })
  );
  const byKey = new Map(lists.flat().map((event) => [event.key, event]));
  const rows = [...byKey.values()]
    .filter((event) => event.tags?.includes("sport") || !FAR_TRIP.test(`${event.title} ${event.location}`))
    .map((event) =>
      rowFromEvent({ ...event, title: decode(event.title), location: COORDS.test(event.location.trim()) ? "Norte de Portugal" : event.location })
    );
  if (!rows.length) return { counts, written: 0, translated: 0, failed };

  const db = createAdminClient();
  const { data: stored, error: readError } = await db
    .from("outdoor_events")
    .select("source_key,title,description")
    .in("source_key", rows.map((row) => row.source_key));
  if (readError) throw new Error(readError.message);
  const known = new Map((stored || []).filter((row) => CYRILLIC.test(row.title)).map((row) => [row.source_key, row]));
  const foreign = rows.filter((row) => !CYRILLIC.test(row.title));
  const fresh = options.dryRun
    ? new Map<string, { title: string; description: string | null }>()
    : await translateToRussian(
        foreign.filter((row) => !known.has(row.source_key)).map((row) => ({ key: row.source_key, title: row.title, description: `${row.description || ""} (${row.location})` }))
      );
  for (const row of foreign) {
    const ru = known.get(row.source_key) || fresh.get(row.source_key);
    if (!ru) continue;
    row.title = withoutOrganizer(ru.title);
    // What stays in Portuguese here is page navigation, shortcodes or a repeated date.
    row.description = ru.description && CYRILLIC.test(ru.description) ? ru.description : null;
  }
  if (options.dryRun) {
    for (const row of rows.sort((a, b) => a.start_at.localeCompare(b.start_at))) {
      console.log(`${row.start_at.slice(0, 16)}  ${row.source_id.padEnd(13)} ${String(row.price_label || "").padEnd(9)} ${row.title.slice(0, 80)} | ${row.location}`);
    }
    return { counts, written: 0, translated: 0, failed };
  }
  const { error } = await db.from("outdoor_events").upsert(rows, { onConflict: "source_key" });
  if (error) throw new Error(error.message);
  return { counts, written: rows.length, translated: fresh.size, failed };
}
