/**
 * Rent canon (arenda-dolgosrok-porto-braga-2026) after the week-3 merge:
 * - Nota: caução / antecipação limits verified against art. 1076.º Código Civil,
 *   reform status, 2027 update coefficient;
 * - fixes the merged donor FAQ that said «предоплата по закону до 3 месяцев»
 *   (pre-2023 wording).
 * Same text lives in lib/community-notes/guides/porto-braga-long-term-rent.ts and
 * merged-duplicates-2026-12.json, so a republish keeps it.
 *
 *   npm run portugal:rent-nota-2026-12            # dry-run
 *   npm run portugal:rent-nota-2026-12 -- --write
 */
import dotenv from "dotenv";
import { resolve } from "node:path";

dotenv.config({ path: process.env.DOTENV_PATH ?? resolve(process.cwd(), ".env.local") });

import { flattenBodySections } from "@/lib/community-notes/editorial-quality";
import {
  RENT_NOTA_BULLETS_2026_12,
  RENT_NOTA_OLD_CAUCAO_BULLET,
  RENT_NOTA_NEW_CAUCAO_BULLET,
  RENT_FAQ_FIX_2026_12,
} from "@/lib/community-notes/guides/porto-braga-long-term-rent";
import { createServerClient } from "@/lib/supabase/server";
import type { CommunityNoteFaq, NoteBodySection } from "@/lib/community-notes/types";

const SLUG = "arenda-dolgosrok-porto-braga-2026";

async function main() {
  const write = process.argv.includes("--write");
  const sb = createServerClient();
  const { data, error } = await sb
    .from("community_notes")
    .select("id, body_sections, faq")
    .eq("country_key", "portugal")
    .eq("slug", SLUG)
    .single();
  if (error) throw new Error(error.message);
  const sections = structuredClone(data.body_sections as NoteBodySection[]);
  const faq = structuredClone(data.faq as CommunityNoteFaq[]);

  const nota = sections.find((s) => s.heading === "Nota Emigro (fact-check)");
  if (!nota) throw new Error("rent canon has no Nota");
  const bullets = nota.bullets ?? [];
  let changes = 0;
  const oldIndex = bullets.indexOf(RENT_NOTA_OLD_CAUCAO_BULLET);
  if (oldIndex !== -1) {
    bullets[oldIndex] = RENT_NOTA_NEW_CAUCAO_BULLET;
    changes += 1;
  }
  let insertAt = Math.max(oldIndex, 0) + 1;
  for (const b of RENT_NOTA_BULLETS_2026_12) {
    if (!bullets.includes(b)) {
      bullets.splice(insertAt, 0, b);
      insertAt += 1;
      changes += 1;
    }
  }
  nota.bullets = bullets;

  const hits = faq.filter((f) => f.a.includes(RENT_FAQ_FIX_2026_12.find));
  if (hits.length > 1) throw new Error("FAQ fix matched more than once");
  for (const f of hits) {
    f.a = f.a.replace(RENT_FAQ_FIX_2026_12.find, RENT_FAQ_FIX_2026_12.with);
    changes += 1;
  }

  console.log(`[rent-nota] ${changes} changes${oldIndex === -1 ? " (caução bullet already updated)" : ""}`);
  for (const b of nota.bullets) console.log(`  · ${b.slice(0, 140)}`);
  if (write && changes > 0) {
    const { error: upErr } = await sb
      .from("community_notes")
      .update({ body_sections: sections, body_paragraphs: flattenBodySections(sections), faq, updated_at: new Date().toISOString() })
      .eq("id", data.id);
    if (upErr) throw new Error(upErr.message);
  }
  console.log(`[rent-nota] ${write ? "WROTE" : "DRY-RUN"}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
