/**
 * Put «2026» back into SERP fields (title, seo_title, seo_description) of live
 * Portugal notes whose bodies still carry 2026 numbers. «2027» goes back only
 * together with the January 2027 threshold pass (RMMG, IAS, rent coefficient…).
 *
 *   npm run portugal:titles-year-2026            # dry-run, prints the diff
 *   npm run portugal:titles-year-2026 -- --write
 *
 * Archived slugs (ARCHIVE_SLUGS) are skipped — they 308 elsewhere.
 * KEEP_2027 lists phrases where 2027 is a real future date, not a stale year.
 */
import dotenv from "dotenv";
import { resolve } from "node:path";

dotenv.config({ path: process.env.DOTENV_PATH ?? resolve(process.cwd(), ".env.local") });

import { ARCHIVE_SLUGS } from "@/lib/community-notes/editorial-filter";
import { createServerClient } from "@/lib/supabase/server";

const FIELDS = ["title", "seo_title", "seo_description"] as const;
type Field = (typeof FIELDS)[number];
type Row = { id: string; slug: string } & Record<Field, string | null>;

/** 2027 as a real future date (Holy Year, construction horizon, RMMG 2027 plan). */
const KEEP_2027 = /(святой год|ano santo|≈\s*2027|строится|сдача|с\s+2027|в\s+2027\s+году)/i;

function fix(text: string): string {
  if (!/\b2027\b/.test(text) || KEEP_2027.test(text)) return text;
  return text.replace(/\b2027\b/g, "2026");
}

async function main() {
  const write = process.argv.includes("--write");
  const sb = createServerClient();
  const { data, error } = await sb
    .from("community_notes")
    .select("id, slug, title, seo_title, seo_description")
    .eq("country_key", "portugal")
    .eq("status", "published")
    .limit(1000);
  if (error) throw new Error(error.message);

  let changed = 0;
  for (const row of (data ?? []) as Row[]) {
    if (ARCHIVE_SLUGS.has(row.slug)) continue;
    const patch: Partial<Record<Field, string>> = {};
    for (const f of FIELDS) {
      const before = row[f] ?? "";
      const after = fix(before);
      if (after !== before) patch[f] = after;
    }
    if (Object.keys(patch).length === 0) continue;
    changed += 1;
    console.log(`\n=== ${row.slug}`);
    for (const [f, after] of Object.entries(patch)) console.log(`  ${f}: ${row[f as Field]}\n  ${" ".repeat(f.length)}→ ${after}`);
    if (write) {
      const { error: upErr } = await sb
        .from("community_notes")
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq("id", row.id);
      if (upErr) throw new Error(`${row.slug}: ${upErr.message}`);
    }
  }
  console.log(`\n[titles-year] ${write ? "WROTE" : "DRY-RUN"}: ${changed} notes`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
