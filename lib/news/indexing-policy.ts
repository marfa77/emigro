import type { Metadata } from "next";
import type { NewsDigest } from "@/lib/news/digests";
import { isNewsStory } from "@/lib/news/digests";
import { NEWS_SEO_OVERRIDES } from "@/lib/news/seo-overrides";
import { isNewsDigestSlug, isNewsStorySlug } from "@/lib/news/topics/paths";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Ephemeral auto-news tiles older than this are noindex,follow (HTTP 200). */
export const EPHEMERAL_NEWS_STORY_NOINDEX_AFTER_DAYS = 60;

const CURATED_STORY_TAG = /^(featured|pinned|evergreen)$/i;

export function isEphemeralAutoNewsStory(digest: Pick<NewsDigest, "format" | "slug">): boolean {
  return isNewsStory(digest) && isNewsStorySlug(digest.slug);
}

/** Weekly digests, git SEO overrides, or explicit story tags — not routine lightning tiles. */
export function isCuratedNewsArticle(
  digest: Pick<NewsDigest, "format" | "slug" | "tags">,
): boolean {
  if (digest.format === "digest" || isNewsDigestSlug(digest.slug)) return true;
  if (NEWS_SEO_OVERRIDES[digest.slug]) return true;
  return (digest.tags ?? []).some((tag) => CURATED_STORY_TAG.test(String(tag).trim()));
}

export function newsArticlePublishedAtMs(
  digest: Pick<NewsDigest, "published_at" | "created_at">,
): number {
  const raw = digest.published_at || digest.created_at;
  const ts = new Date(raw).getTime();
  return Number.isFinite(ts) ? ts : 0;
}

export function ephemeralNewsStoryAgeDays(
  digest: Pick<NewsDigest, "published_at" | "created_at">,
  nowMs: number = Date.now(),
): number {
  const ts = newsArticlePublishedAtMs(digest);
  if (!ts) return Number.POSITIVE_INFINITY;
  return (nowMs - ts) / MS_PER_DAY;
}

/** Routine *-story-* tiles never belong in sitemap/recent.xml (crawl-budget P0). */
export function shouldIncludeNewsDigestInSitemap(
  digest: Pick<NewsDigest, "format" | "slug">,
): boolean {
  return !isEphemeralAutoNewsStory(digest);
}

export function shouldNoindexEphemeralNewsStory(
  digest: Pick<NewsDigest, "format" | "slug" | "tags" | "published_at" | "created_at">,
  nowMs: number = Date.now(),
): boolean {
  if (!isEphemeralAutoNewsStory(digest)) return false;
  if ((digest.tags ?? []).some((tag) => CURATED_STORY_TAG.test(String(tag).trim()))) return false;
  if (NEWS_SEO_OVERRIDES[digest.slug]) return false;
  return ephemeralNewsStoryAgeDays(digest, nowMs) > EPHEMERAL_NEWS_STORY_NOINDEX_AFTER_DAYS;
}

export function newsArticleIndexingRobots(
  digest: Pick<NewsDigest, "format" | "slug" | "tags" | "published_at" | "created_at">,
  nowMs: number = Date.now(),
): Metadata["robots"] {
  if (shouldNoindexEphemeralNewsStory(digest, nowMs)) {
    return { index: false, follow: true };
  }
  return { index: true, follow: true };
}

export function filterNewsDigestsForSitemap<T extends Pick<NewsDigest, "format" | "slug">>(
  digests: T[],
): T[] {
  return digests.filter((d) => shouldIncludeNewsDigestInSitemap(d));
}