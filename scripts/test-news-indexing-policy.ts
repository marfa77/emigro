#!/usr/bin/env npx tsx
import assert from "node:assert/strict";
import {
  EPHEMERAL_NEWS_STORY_NOINDEX_AFTER_DAYS,
  filterNewsDigestsForSitemap,
  newsArticleIndexingRobots,
  shouldIncludeNewsDigestInSitemap,
  shouldNoindexEphemeralNewsStory,
} from "../lib/news/indexing-policy";
import type { NewsDigest } from "../lib/news/digests";

const DAY = 24 * 60 * 60 * 1000;
const now = Date.UTC(2026, 11, 19); // 2026-12-19

function storyDigest(overrides: Partial<NewsDigest> = {}): NewsDigest {
  return {
    id: "1",
    slug: "austria-story-2026-12-16-15wxok",
    corridor_slug: "austria",
    topic_key: "austria",
    country: "Австрия",
    locale: "ru",
    title: "Test",
    excerpt: "excerpt",
    seo_title: "seo",
    seo_description: "desc",
    content_blocks: [],
    key_takeaways: [],
    tags: [],
    source_links: [],
    telegram_html: null,
    threads_text: null,
    telegram_message_ids: null,
    week_start: "2026-12-09",
    week_end: "2026-12-16",
    published_at: new Date(now - 3 * DAY).toISOString(),
    status: "published",
    format: "story",
    created_at: new Date(now - 3 * DAY).toISOString(),
    updated_at: new Date(now - 3 * DAY).toISOString(),
    ...overrides,
  };
}

function weeklyDigest(): NewsDigest {
  return storyDigest({
    slug: "portugal-relocation-news-2026-12-14",
    format: "digest",
    published_at: new Date(now - 5 * DAY).toISOString(),
  });
}

// (a) *-story-* excluded from sitemap feeds
assert.equal(shouldIncludeNewsDigestInSitemap(storyDigest()), false);
assert.equal(shouldIncludeNewsDigestInSitemap(weeklyDigest()), true);
const mixed = filterNewsDigestsForSitemap([storyDigest(), weeklyDigest()]);
assert.equal(mixed.length, 1);
assert.match(mixed[0]!.slug, /relocation-news/);
assert.ok(
  !mixed.some((d) => d.slug.includes("-story-")),
  "recent/main sitemap news pool must not contain *-story-* slugs",
);

// (b) old ephemeral stories → noindex, follow
const oldStory = storyDigest({
  published_at: new Date(now - (EPHEMERAL_NEWS_STORY_NOINDEX_AFTER_DAYS + 5) * DAY).toISOString(),
  created_at: new Date(now - (EPHEMERAL_NEWS_STORY_NOINDEX_AFTER_DAYS + 5) * DAY).toISOString(),
});
assert.equal(shouldNoindexEphemeralNewsStory(oldStory, now), true);
assert.deepEqual(newsArticleIndexingRobots(oldStory, now), { index: false, follow: true });

// (c) fresh story + weekly digest remain index,follow; weekly stays sitemap-eligible
const freshStory = storyDigest();
assert.equal(shouldNoindexEphemeralNewsStory(freshStory, now), false);
assert.deepEqual(newsArticleIndexingRobots(freshStory, now), { index: true, follow: true });
assert.equal(shouldIncludeNewsDigestInSitemap(weeklyDigest()), true);
assert.deepEqual(newsArticleIndexingRobots(weeklyDigest(), now), { index: true, follow: true });

console.log("test-news-indexing-policy: ok");