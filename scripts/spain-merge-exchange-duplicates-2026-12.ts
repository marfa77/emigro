/**
 * Spain exchange duplicate merge (Dec 2026): publish 4 hand guides + archive donors in Supabase.
 *
 *   npm run spain:merge-exchange-2026-12                 # dry-run
 *   npm run spain:merge-exchange-2026-12 -- --write       # production DB
 *
 * Repo is source of truth for body copy (lib/community-notes/guides/spain-*).
 * Redirects: next.config.mjs + ARCHIVE_SLUGS (301 on spain.emigro.online).
 */
import dotenv from "dotenv";
import { resolve } from "node:path";

dotenv.config({ path: process.env.DOTENV_PATH ?? resolve(process.cwd(), ".env.local") });

import { flattenBodySections, validateNoteDraft } from "@/lib/community-notes/editorial-quality";
import { SPAIN_EXCHANGE_CANON_GUIDES } from "@/lib/community-notes/guides/spain-exchange-consolidation";
import { SPAIN_EXCHANGE_DONOR_SLUGS } from "@/lib/spain-consolidation/exchange-merge-redirects";
import { createServerClient } from "@/lib/supabase/server";
import type { CommunityNote } from "@/lib/community-notes/types";

function toRow(guide: (typeof SPAIN_EXCHANGE_CANON_GUIDES)[number], now: string) {
  const body_sections = guide.body_sections ?? [];
  const note: Omit<CommunityNote, "id" | "created_at" | "updated_at"> = {
    slug: guide.slug,
    country_key: "spain",
    city: "valencia",
    category: guide.category,
    content_kind: guide.content_kind,
    title: guide.title,
    excerpt: guide.excerpt,
    seo_title: guide.seo_title,
    seo_description: guide.seo_description,
    quick_answer: guide.quick_answer,
    body_sections,
    body_paragraphs: flattenBodySections(body_sections),
    key_takeaways: guide.key_takeaways,
    faq: guide.faq,
    official_links: guide.official_links,
    topic_tags: guide.topic_tags,
    hashtags: guide.hashtags,
    source_channel: guide.source_channel,
    source_label: guide.source_label,
    status: "published",
    published_at: now,
  };
  const errors = validateNoteDraft(
    {
      content_kind: note.content_kind,
      slug: note.slug,
      seo_title: note.seo_title,
      seo_description: note.seo_description,
      quick_answer: note.quick_answer,
      body_sections: note.body_sections,
      body_paragraphs: note.body_paragraphs,
      faq: note.faq,
      key_takeaways: note.key_takeaways,
      official_links: note.official_links,
    },
    "spain",
  );
  if (errors.length) throw new Error(`${guide.slug}: ${errors.join("; ")}`);
  return note;
}

async function main() {
  const write = process.argv.includes("--write");
  const sb = createServerClient();
  const now = new Date().toISOString();

  console.log(`Canons: ${SPAIN_EXCHANGE_CANON_GUIDES.map((g) => g.slug).join(", ")}`);
  console.log(`Donors to archive: ${SPAIN_EXCHANGE_DONOR_SLUGS.length}`);

  for (const guide of SPAIN_EXCHANGE_CANON_GUIDES) {
    const row = toRow(guide, now);
    console.log(`[canon] ${guide.slug} — ${row.body_paragraphs.length} paragraphs, FAQ ${row.faq.length}`);
    if (!write) continue;

    const { data: existing } = await sb
      .from("community_notes")
      .select("id, published_at")
      .eq("slug", guide.slug)
      .eq("country_key", "spain")
      .maybeSingle();
    if (existing) {
      const { error } = await sb
        .from("community_notes")
        .update({ ...row, published_at: existing.published_at ?? now, updated_at: now })
        .eq("id", existing.id);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await sb.from("community_notes").insert({ ...row, updated_at: now });
      if (error) throw new Error(error.message);
    }
  }

  if (write) {
    const { error } = await sb
      .from("community_notes")
      .update({ status: "archived", updated_at: now })
      .eq("country_key", "spain")
      .in("slug", SPAIN_EXCHANGE_DONOR_SLUGS);
    if (error) throw new Error(error.message);
    console.log(`[archive] ${SPAIN_EXCHANGE_DONOR_SLUGS.length} donors → archived`);
  } else {
    console.log("[dry-run] skip DB write");
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});