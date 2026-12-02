/**
 * Remove off-topic chat lines that older enrichment injected as practice
 * («На практике: …» takeaways, practice-section bullets/paragraphs).
 *
 * Two steps, human review in between:
 *
 *   # 1. Scan: list every practice line, flag ones that miss the note topic.
 *   npm run portugal:clean-offtopic-practice -- --scan --out=/tmp/practice-candidates.json
 *
 *   # 2. Review the JSON by hand: keep only lines that are really off-topic.
 *   #    Then dry-run (prints the diff, writes nothing):
 *   npm run portugal:clean-offtopic-practice -- --apply=/tmp/practice-removals.json
 *
 *   # 3. Write:
 *   npm run portugal:clean-offtopic-practice -- --apply=/tmp/practice-removals.json --write
 *
 * Removal file format: [{ "slug": "...", "text": "exact line" }, ...]
 * Only exact matches are removed. Nothing else in the note changes, except
 * body_paragraphs, which is re-flattened from body_sections.
 */
import dotenv from "dotenv";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

dotenv.config({ path: process.env.DOTENV_PATH ?? resolve(process.cwd(), ".env.local") });

import { flattenBodySections } from "@/lib/community-notes/editorial-quality";
import {
  buildSearchKeywords,
  isOnTopicPractice,
  practiceTopicStems,
} from "@/lib/community-notes/practice-enrichment";
import { createServerClient } from "@/lib/supabase/server";
import type { NoteBodySection } from "@/lib/community-notes/types";

type Row = {
  id: string;
  slug: string;
  title: string;
  seo_title: string | null;
  topic_tags: string[] | null;
  key_takeaways: string[] | null;
  body_sections: NoteBodySection[] | null;
};

type Candidate = {
  slug: string;
  field: "key_takeaways" | "bullet" | "paragraph";
  section?: string;
  offTopic: boolean;
  text: string;
};

const PRACTICE_PREFIX = /^На практике:\s*/i;

function isPracticeSection(s: NoteBodySection): boolean {
  return s.section_kind === "practice" || /на практике|как обычно|в чате|опыт релокант/i.test(s.heading);
}

async function loadRows(): Promise<Row[]> {
  const sb = createServerClient();
  const { data, error } = await sb
    .from("community_notes")
    .select("id, slug, title, seo_title, topic_tags, key_takeaways, body_sections")
    .eq("country_key", "portugal")
    .eq("status", "published")
    .limit(1000);
  if (error) throw new Error(error.message);
  return (data ?? []) as Row[];
}

function stemsFor(row: Row): string[] {
  return practiceTopicStems(
    buildSearchKeywords({
      slug: row.slug,
      title: `${row.title} ${row.seo_title ?? ""}`,
      topic_tags: row.topic_tags ?? [],
    }),
  );
}

async function scan(out: string) {
  const rows = await loadRows();
  const candidates: Candidate[] = [];
  for (const row of rows) {
    const stems = stemsFor(row);
    const check = (text: string) => !isOnTopicPractice(text.replace(PRACTICE_PREFIX, ""), stems);
    for (const t of row.key_takeaways ?? []) {
      if (PRACTICE_PREFIX.test(t)) {
        candidates.push({ slug: row.slug, field: "key_takeaways", offTopic: check(t), text: t });
      }
    }
    for (const s of row.body_sections ?? []) {
      const practice = isPracticeSection(s);
      for (const b of s.bullets ?? []) {
        if (practice || PRACTICE_PREFIX.test(b)) {
          candidates.push({ slug: row.slug, field: "bullet", section: s.heading, offTopic: check(b), text: b });
        }
      }
      for (const p of s.paragraphs ?? []) {
        if (practice || PRACTICE_PREFIX.test(p)) {
          candidates.push({ slug: row.slug, field: "paragraph", section: s.heading, offTopic: check(p), text: p });
        }
      }
    }
  }
  writeFileSync(out, JSON.stringify(candidates, null, 2));
  const flagged = candidates.filter((c) => c.offTopic).length;
  console.log(`[scan] ${rows.length} notes, ${candidates.length} practice lines, ${flagged} flagged off-topic → ${out}`);
}

async function apply(file: string, write: boolean) {
  const removals = JSON.parse(readFileSync(file, "utf8")) as Array<{ slug: string; text: string }>;
  const bySlug = new Map<string, Set<string>>();
  for (const r of removals) {
    if (!bySlug.has(r.slug)) bySlug.set(r.slug, new Set());
    bySlug.get(r.slug)!.add(r.text);
  }
  const rows = (await loadRows()).filter((r) => bySlug.has(r.slug));
  const sb = createServerClient();
  let removed = 0;
  const missing: string[] = [];

  for (const row of rows) {
    const drop = bySlug.get(row.slug)!;
    const hit = new Set<string>();
    const key_takeaways = (row.key_takeaways ?? []).filter((t) => {
      if (drop.has(t)) { hit.add(t); return false; }
      return true;
    });
    const body_sections = (row.body_sections ?? [])
      .map((s) => ({
        ...s,
        bullets: s.bullets?.filter((b) => { if (drop.has(b)) { hit.add(b); return false; } return true; }),
        paragraphs: s.paragraphs?.filter((p) => { if (drop.has(p)) { hit.add(p); return false; } return true; }),
      }))
      // A practice section emptied by the cleanup is dropped, not left as a bare heading.
      .filter((s) => (s.bullets?.length ?? 0) + (s.paragraphs?.length ?? 0) > 0 || Boolean(s.table || s.cards?.length || s.images?.length || s.map));

    for (const t of drop) if (!hit.has(t)) missing.push(`${row.slug}: ${t.slice(0, 80)}`);
    if (hit.size === 0) continue;

    console.log(`\n=== ${row.slug} (−${hit.size})`);
    for (const t of hit) console.log(`  - ${t}`);
    removed += hit.size;

    if (write) {
      const { error } = await sb
        .from("community_notes")
        .update({
          key_takeaways,
          body_sections,
          body_paragraphs: flattenBodySections(body_sections),
          updated_at: new Date().toISOString(),
        })
        .eq("id", row.id);
      if (error) throw new Error(`${row.slug}: ${error.message}`);
    }
  }

  for (const s of bySlug.keys()) if (!rows.some((r) => r.slug === s)) missing.push(`${s}: note not found`);
  if (missing.length) console.log(`\n[apply] not matched (${missing.length}):\n  ${missing.join("\n  ")}`);
  console.log(`\n[apply] ${write ? "WROTE" : "DRY-RUN"}: ${removed} lines in ${rows.length} notes`);
}

async function main() {
  const args = process.argv.slice(2);
  const get = (k: string) => args.find((a) => a.startsWith(`--${k}=`))?.split("=").slice(1).join("=");
  if (args.includes("--scan")) return scan(get("out") ?? "practice-candidates.json");
  const file = get("apply");
  if (file) return apply(file, args.includes("--write"));
  console.error("Use --scan [--out=file] or --apply=file [--write]");
  process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
