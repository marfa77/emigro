import { stripPaidAssist } from "@/lib/community-notes/strip-paid-assist";
import { unstable_cache } from "next/cache";
import { createServerClient } from "@/lib/supabase/server";
import { CACHE_REVALIDATE, CACHE_TAGS } from "@/lib/cache/tags";
import { normalizeHashtag } from "@/lib/community-notes/hashtags";
import {
  finalizeCommunityNote,
  mergePublishedNotesWithSeed,
} from "@/lib/community-notes/normalize-note";
import { isCommunityNotesSeedOnly, noteSeedFallback } from "@/lib/community-notes/seed";
import type { CommunityNote, CommunitySignalIngest } from "@/lib/community-notes/types";
import { isRelocantSignalChannel as isPortugalRelocantChannel } from "@/lib/satellite/portugal";
import { isRelocantSignalChannel as isSpainRelocantChannel } from "@/lib/satellite/spain";
import { isRelocantSignalChannel as isItalyRelocantChannel } from "@/lib/satellite/italy";
import { isRelocantSignalChannel as isThailandRelocantChannel } from "@/lib/satellite/thailand";
import { CLUBS_PORTUGAL_UNDERGROUND_GUIDE } from "@/lib/community-notes/guides/clubs-portugal-underground-2026";
import { PORTO_NEWBUILD_CLUSTERS_GUIDE } from "@/lib/community-notes/guides/porto-newbuild-clusters-2026";
import { TOLLS_FINES_ACCIDENTS_GUIDE } from "@/lib/community-notes/guides/tolls-fines-accidents-norte-portugal";
import {
  SPAIN_EXCHANGE_CANON_GUIDES,
  spainExchangeCanonCommunityNote,
  spainExchangeCanonGuide,
} from "@/lib/community-notes/guides/spain-exchange-consolidation";

/** Ingest allowlist — third-party chats only (never owned Emigro surfaces). */
function filterRelocantSignals<T extends { channel_username: string }>(signals: T[]): T[] {
  return signals.filter((s) => {
    const u = s.channel_username;
    return (
      isPortugalRelocantChannel(u) ||
      isSpainRelocantChannel(u) ||
      isItalyRelocantChannel(u) ||
      isThailandRelocantChannel(u)
    );
  });
}

const EDITORIAL_SCAFFOLDING = [
  /^Что делать: (?:сначала закройте официальный каркас по разделу|примените практику из раздела|сверяйте советы из чатов с официальным сайтом по теме)/i,
  /^Зачем: (?:полевой опыт из чатов экономит итерации|без hard-правил следующий шаг|типичные расхождения «сайт vs чат» съедают недели)/i,
  /^Главное: (?:разберитесь с «[^»]+» до следующего шага — ошибка здесь обычно стоит недель|сверьте этот блок с официальным источником перед действием)/i,
];

/** Repo source of truth until the hand-guide publish script can write Supabase. */
function applyRepoHandGuides(note: CommunityNote): CommunityNote {
  const guide =
    note.slug === CLUBS_PORTUGAL_UNDERGROUND_GUIDE.slug
      ? { ...CLUBS_PORTUGAL_UNDERGROUND_GUIDE, city: "porto" }
      : note.slug === PORTO_NEWBUILD_CLUSTERS_GUIDE.slug
        ? { ...PORTO_NEWBUILD_CLUSTERS_GUIDE, city: "porto" }
        : note.slug === TOLLS_FINES_ACCIDENTS_GUIDE.slug
          ? { ...TOLLS_FINES_ACCIDENTS_GUIDE, city: "porto" }
          : null;
  const spainGuide =
    note.country_key === "spain" ? spainExchangeCanonGuide(note.slug) : undefined;
  const resolved = guide
    ? guide
    : spainGuide
      ? { ...spainGuide, city: "valencia" }
      : null;
  if (!resolved) return note;
  return {
    ...note,
    category: resolved.category,
    content_kind: resolved.content_kind,
    title: resolved.title,
    excerpt: resolved.excerpt,
    seo_title: resolved.seo_title,
    seo_description: resolved.seo_description,
    quick_answer: resolved.quick_answer,
    body_sections: resolved.body_sections,
    body_paragraphs: resolved.body_paragraphs,
    key_takeaways: resolved.key_takeaways,
    faq: resolved.faq,
    official_links: resolved.official_links,
    topic_tags: resolved.topic_tags,
    hashtags: resolved.hashtags,
    source_channel: resolved.source_channel,
    source_label: resolved.source_label,
  };
}

function finalizeSpainHandCanon(note: CommunityNote): CommunityNote {
  return stripPaidAssist(
    applyRepoHandGuides(removeEditorialScaffolding(finalizeCommunityNote(note, "spain"))),
  );
}

function injectSpainExchangeCanonHandNotes(notes: CommunityNote[]): CommunityNote[] {
  const have = new Set(notes.map((n) => n.slug));
  const extras: CommunityNote[] = [];
  for (const { slug } of SPAIN_EXCHANGE_CANON_GUIDES) {
    if (have.has(slug)) continue;
    const hand = spainExchangeCanonCommunityNote(slug);
    if (hand) extras.push(finalizeSpainHandCanon(hand));
  }
  if (extras.length === 0) return notes;
  const merged = [...extras, ...notes];
  return merged.sort((a, b) => {
    const aTime = a.published_at ? Date.parse(a.published_at) : 0;
    const bTime = b.published_at ? Date.parse(b.published_at) : 0;
    return bTime - aTime;
  });
}

function removeEditorialScaffolding(note: CommunityNote): CommunityNote {
  if (note.country_key !== "portugal") return note;
  const isScaffolding = (line: string) => EDITORIAL_SCAFFOLDING.some((pattern) => pattern.test(line.trim()));
  const bodySections = note.body_sections
    .map((section) => ({
      ...section,
      paragraphs: section.paragraphs?.filter((line) => !isScaffolding(line)),
      bullets: section.bullets?.filter((line) => !isScaffolding(line)),
    }))
    .filter((section) => Boolean(
      section.paragraphs?.length || section.bullets?.length || section.images?.length || section.map || section.table || section.cards?.length,
    ));

  return {
    ...note,
    body_sections: bodySections,
    body_paragraphs: note.body_paragraphs.filter((line) => !isScaffolding(line)),
  };
}

/** List/hub/sitemap — skip fat body/faq JSON that blows micro statement_timeout. */
const COMMUNITY_NOTE_LIST_COLUMNS = [
  "id",
  "slug",
  "country_key",
  "city",
  "category",
  "content_kind",
  "title",
  "excerpt",
  "seo_title",
  "seo_description",
  "quick_answer",
  "key_takeaways",
  "source_channel",
  "source_label",
  "topic_tags",
  "hashtags",
  "status",
  "published_at",
  "created_at",
  "updated_at",
].join(",");

/**
 * Load published notes from Supabase. Throws on error/empty so callers (and
 * `unstable_cache`) never persist the 4-note seed stub that Googlebot indexes as thin.
 */
async function fetchPublishedCommunityNotesFromDb(countryKey: string): Promise<CommunityNote[]> {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("community_notes")
    .select(COMMUNITY_NOTE_LIST_COLUMNS)
    .eq("country_key", countryKey)
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .order("id", { ascending: true })
    // No 80-row cap: older live guides (termo, CIPLE, lgoty…) fell out of hub,
    // sitemap and related blocks. List columns are light; 1000 = PostgREST max.
    .limit(1000);

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as unknown as Record<string, unknown>[];
  if (rows.length === 0) {
    throw new Error(`community_notes empty for ${countryKey}`);
  }

  let notes = rows.map((row) =>
    stripPaidAssist(applyRepoHandGuides(removeEditorialScaffolding(finalizeCommunityNote(row, countryKey)))),
  );
  if (countryKey === "spain") {
    notes = injectSpainExchangeCanonHandNotes(notes);
  }
  const merged = mergePublishedNotesWithSeed(notes, countryKey);
  if (isCommunityNotesSeedOnly(merged)) {
    throw new Error(`community_notes seed-only for ${countryKey}`);
  }
  return merged;
}

/** Direct DB load for cron/CLI — falls back to seed when DB is down. */
export async function getPublishedCommunityNotesUncached(
  countryKey = "portugal",
): Promise<CommunityNote[]> {
  try {
    return await fetchPublishedCommunityNotesFromDb(countryKey);
  } catch (e) {
    console.warn("[community-notes] fallback to seed:", e);
    return noteSeedFallback(countryKey);
  }
}

/**
 * Cached list for hub/sitemap/tags.
 * Failures are not written into the Data Cache (throw inside `unstable_cache`).
 * One uncached retry, then seed for soft UX — indexable surfaces must call
 * {@link requirePublishedCommunityNotes} instead.
 */
export async function getPublishedCommunityNotes(countryKey = "portugal"): Promise<CommunityNote[]> {
  try {
    return await unstable_cache(
      () => fetchPublishedCommunityNotesFromDb(countryKey),
      ["community-notes-v2026-12-01-no-cap", countryKey],
      {
        revalidate: CACHE_REVALIDATE.communityNotes,
        tags: [CACHE_TAGS.communityNotes, `${CACHE_TAGS.communityNotes}-${countryKey}`],
      },
    )();
  } catch (first) {
    console.warn("[community-notes] cache miss/error, retry uncached:", first);
    try {
      return await fetchPublishedCommunityNotesFromDb(countryKey);
    } catch (e) {
      console.warn("[community-notes] fallback to seed (uncached):", e);
      return noteSeedFallback(countryKey);
    }
  }
}

/**
 * For SEO surfaces (hub, sitemap): never render/list seed-only stubs.
 * Throws after retry so Next returns 5xx and Google retries instead of indexing thin HTML.
 */
export async function requirePublishedCommunityNotes(
  countryKey = "portugal",
): Promise<CommunityNote[]> {
  const notes = await getPublishedCommunityNotes(countryKey);
  if (!isCommunityNotesSeedOnly(notes)) return notes;

  try {
    return await fetchPublishedCommunityNotesFromDb(countryKey);
  } catch (e) {
    console.error("[community-notes] refusing seed-only for indexable surface:", e);
    throw new Error(`Community notes unavailable for ${countryKey}`);
  }
}

export async function getPublishedCommunityNotesByHashtag(
  tag: string,
  countryKey = "portugal",
): Promise<CommunityNote[]> {
  const normalized = normalizeHashtag(tag);
  const all = await getPublishedCommunityNotes(countryKey);
  return all.filter((n) => n.hashtags.some((h) => normalizeHashtag(h) === normalized));
}

async function fetchPublishedCommunityNoteBySlugUncached(
  slug: string,
  countryKey: string,
): Promise<CommunityNote | null> {
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("community_notes")
      .select("*")
      .eq("slug", slug)
      .eq("country_key", countryKey)
      .eq("status", "published")
      .maybeSingle();

    if (error || !data) {
      if (countryKey === "spain") {
        const hand = spainExchangeCanonCommunityNote(slug);
        if (hand) return finalizeSpainHandCanon(hand);
      }
      return noteSeedFallback(countryKey).find((n) => n.slug === slug) ?? null;
    }
    return stripPaidAssist(applyRepoHandGuides(removeEditorialScaffolding(finalizeCommunityNote(data, countryKey))));
  } catch {
    if (countryKey === "spain") {
      const hand = spainExchangeCanonCommunityNote(slug);
      if (hand) return finalizeSpainHandCanon(hand);
    }
    return noteSeedFallback(countryKey).find((n) => n.slug === slug) ?? null;
  }
}

export async function getPublishedCommunityNoteBySlugUncached(
  slug: string,
  countryKey = "portugal",
): Promise<CommunityNote | null> {
  return fetchPublishedCommunityNoteBySlugUncached(slug, countryKey);
}

export async function getPublishedCommunityNoteBySlug(
  slug: string,
  countryKey = "portugal",
): Promise<CommunityNote | null> {
  return unstable_cache(
    () => fetchPublishedCommunityNoteBySlugUncached(slug, countryKey),
    ["community-note-by-slug-v2026-11-01-clubs-voice", countryKey, slug],
    {
      revalidate: CACHE_REVALIDATE.communityNotes,
      tags: [CACHE_TAGS.communityNotes, `${CACHE_TAGS.communityNotes}-${countryKey}`, `community-note-${slug}`],
    },
  )();
}

export async function ingestCommunitySignals(
  signals: CommunitySignalIngest[],
): Promise<{ received: number; inserted: number; skipped: number }> {
  const relocantSignals = filterRelocantSignals(signals);
  const ownedSkipped = signals.length - relocantSignals.length;
  const supabase = createServerClient();
  let inserted = 0;
  let skipped = ownedSkipped;

  for (const signal of relocantSignals) {
    const row = {
      channel_username: signal.channel_username.replace(/^@/, ""),
      channel_title: signal.channel_title ?? null,
      message_id: signal.message_id,
      post_url: signal.post_url ?? null,
      text: signal.text.trim(),
      topic_hints: signal.topic_hints ?? [],
      content_kind: signal.content_kind ?? "tip",
      hashtags: signal.hashtags ?? [],
      city: signal.city ?? "porto",
      country_key: signal.country_key ?? "portugal",
      posted_at: signal.posted_at,
      status: "new",
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase.from("community_signals").upsert(row, {
      onConflict: "channel_username,message_id",
      ignoreDuplicates: true,
    });

    if (error) {
      if (/duplicate key|23505/.test(error.message)) {
        skipped += 1;
      } else {
        throw new Error(error.message);
      }
    } else {
      inserted += 1;
    }
  }

  return { received: signals.length, inserted, skipped };
}
