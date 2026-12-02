import type { MetadataRoute } from "next";
import { requirePublishedCommunityNotes } from "@/lib/community-notes/queries";
import { ARCHIVE_SLUGS } from "@/lib/community-notes/editorial-filter";
import { normalizeHashtag } from "@/lib/community-notes/hashtags";
import { MIN_TAG_NOTES_INDEXABLE } from "@/lib/seo/thin-content";
import { COMO_GUIDES } from "@/lib/italy/como-guides";
import { listPortugalEvents } from "@/lib/events/portugal-calendar";
import { listParqueProjects } from "@/lib/properties/catalog";
import { listHouseQuarters } from "@/lib/properties/house-catalog";
import {
  portugalSatellitePublicUrl,
  spainSatellitePublicUrl,
  italySatellitePublicUrl,
  thailandSatellitePublicUrl,
} from "@/lib/site-url";

type SatelliteCountry = "portugal" | "spain" | "italy" | "thailand";

function publicUrl(country: SatelliteCountry, path: string): string {
  if (country === "portugal") return portugalSatellitePublicUrl(path);
  if (country === "italy") return italySatellitePublicUrl(path);
  if (country === "thailand") return thailandSatellitePublicUrl(path);
  return spainSatellitePublicUrl(path);
}

/** Sitemap entries for one satellite host only (same-host URLs). */
export async function buildSatelliteSitemapEntries(
  country: SatelliteCountry,
): Promise<MetadataRoute.Sitemap> {
  // Refuse seed-only lists — a 4-URL stub sitemap triggers GSC "Temporary processing error"
  // / thin discovery. Prefer 5xx so Google retries when Supabase is up.
  const notes = (await requirePublishedCommunityNotes(country)).filter(
    (note) => !ARCHIVE_SLUGS.has(note.slug),
  );
  const tagCounts = new Map<string, number>();
  for (const note of notes) {
    for (const t of note.hashtags) {
      const tag = normalizeHashtag(t);
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
  }

  const newestNoteDate = notes.reduce<string | undefined>((latest, note) => {
    const candidate = note.updated_at || note.published_at || undefined;
    if (!candidate) return latest;
    if (!latest) return candidate;
    return Date.parse(candidate) > Date.parse(latest) ? candidate : latest;
  }, undefined);

  const calendarEntries: MetadataRoute.Sitemap =
    country === "portugal"
      ? [
          { url: publicUrl(country, "/calendar"), changeFrequency: "daily", priority: 0.9 },
          { url: publicUrl(country, "/calendar/porto"), changeFrequency: "daily", priority: 0.85 },
          { url: publicUrl(country, "/calendar/lisboa"), changeFrequency: "daily", priority: 0.85 },
          ...(await upcomingCalendarUrls()),
          { url: publicUrl(country, "/novostroyki"), changeFrequency: "weekly", priority: 0.85 },
          ...listParqueProjects().map((project) => ({
            url: publicUrl(country, `/novostroyki/${project.slug}`),
            lastModified: project.verified,
            changeFrequency: "weekly" as const,
            priority: 0.7,
          })),
          { url: publicUrl(country, "/doma"), changeFrequency: "weekly", priority: 0.85 },
          ...listHouseQuarters().map((quarter) => ({
            url: publicUrl(country, `/doma/${quarter.slug}`),
            lastModified: quarter.verified,
            changeFrequency: "weekly" as const,
            priority: 0.7,
          })),
        ]
      : [];

  const hubEntries: MetadataRoute.Sitemap = [
    {
      url: publicUrl(country, "/"),
      ...(newestNoteDate ? { lastModified: newestNoteDate } : {}),
      changeFrequency: "daily",
      priority: country === "portugal" ? 1 : 0.9,
    },
    ...(country === "portugal"
      ? [
          {
            url: publicUrl(country, "/guides"),
            ...(newestNoteDate ? { lastModified: newestNoteDate } : {}),
            changeFrequency: "daily" as const,
            priority: 0.95,
          },
        ]
      : []),
  ];

  return [
    ...hubEntries,
    ...calendarEntries,
    // Do not list /llms in the Google sitemap — plain-text LLM index lives at
    // /llms.txt (and llm-sitemap.xml). Submitting /llms as an HTML-less URL
    // wastes crawl budget on a new subdomain.
    ...notes.map((note) => ({
      url: publicUrl(country, `/notes/${note.slug}`),
      lastModified: note.updated_at || note.published_at || undefined,
      changeFrequency: "weekly" as const,
      priority: note.content_kind === "news" ? 0.85 : 0.75,
    })),
    ...(country === "italy"
      ? [
          {
            url: publicUrl(country, "/en"),
            lastModified: "2026-10-05",
            changeFrequency: "weekly" as const,
            priority: 0.9,
          },
          ...COMO_GUIDES.map((guide) => ({
            url: publicUrl(country, `/en/guides/${guide.slug}`),
            lastModified: guide.updated,
            changeFrequency: "monthly" as const,
            priority: 0.8,
          })),
        ]
      : []),
    ...Array.from(tagCounts.entries())
      .filter(([, count]) => count >= MIN_TAG_NOTES_INDEXABLE)
      .map(([tag]) => ({
        url: publicUrl(country, `/tag/${encodeURIComponent(tag)}`),
        ...(newestNoteDate ? { lastModified: newestNoteDate } : {}),
        changeFrequency: "weekly" as const,
        priority: 0.65,
      })),
  ];
}

async function upcomingCalendarUrls(): Promise<MetadataRoute.Sitemap> {
  const events = await listPortugalEvents();
  const fresh = Date.now() - 6 * 60 * 60 * 1000;
  return events
    .filter((event) => Date.parse(event.start_at) >= fresh)
    .map((event) => ({
      url: portugalSatellitePublicUrl(`/calendar/${event.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));
}
