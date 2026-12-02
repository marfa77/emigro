/**
 * Week-3 duplicate merge (audit §2, Dec 2026): donor text moves into the
 * canonical note whole, as sections — no summarising. Donors then go to
 * ARCHIVE_SLUGS + PORTUGAL_ARCHIVED_NOTE_REDIRECTS (308) in a code commit.
 *
 *   npm run portugal:merge-duplicates-2026-12                 # dry-run
 *   npm run portugal:merge-duplicates-2026-12 -- --write      # DB + JSON
 *
 * What moves, per donor → canon:
 *   - one lead section titled with the donor title: quick_answer + key_takeaways;
 *   - every donor body section as is (heading collision → «— дополнение»);
 *     skipped only: empty sections, and a donor glossary intro when the canon
 *     already has a glossary (terms are rendered from the dictionary anyway);
 *   - FAQ items with a new question; official links with a new URL.
 * Idempotent: a canon that already has the lead section for a donor is skipped.
 *
 * --write also saves lib/community-notes/guides/merged-duplicates-2026-12.json,
 * which hand-guide TS canons spread, so a republish keeps the merged text.
 */
import dotenv from "dotenv";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

dotenv.config({ path: process.env.DOTENV_PATH ?? resolve(process.cwd(), ".env.local") });

import { flattenBodySections } from "@/lib/community-notes/editorial-quality";
import { createServerClient } from "@/lib/supabase/server";
import type { CommunityNoteFaq, CommunityNoteLink, NoteBodySection } from "@/lib/community-notes/types";

type Row = {
  id: string;
  slug: string;
  title: string;
  quick_answer: string | null;
  key_takeaways: string[] | null;
  body_sections: NoteBodySection[] | null;
  faq: CommunityNoteFaq[] | null;
  official_links: CommunityNoteLink[] | null;
};

type Route = { canon: string; sections?: RegExp; faq?: RegExp };
type Merge = { donor: string; routes: Route[] };

const SHUM = "shum-remont-sosedi-portugal-2026";
const KLIMAT = "klimat-norte-zhara-vlazhnost-plesen-zima-2026";
const RENT = "arenda-dolgosrok-porto-braga-2026";

export const MERGES: Merge[] = [
  { donor: "arenda-kvartiry-braga-porto-guide", routes: [{ canon: RENT }] },
  { donor: "how-to-rent-apartment-north-portugal-2026", routes: [{ canon: RENT }] },
  { donor: "arenda-braga-sever-portugalii", routes: [{ canon: RENT }] },
  { donor: "arenda-studenty-braga-guimaraes-2026", routes: [{ canon: RENT }] },
  { donor: "utente-sns-permanente-guia-norte", routes: [{ canon: "sns-utente-family-doctor-portugal" }] },
  { donor: "aima-reschedule-portugal-2026", routes: [{ canon: "aima-agora-zapis-2026" }] },
  { donor: "aima-residence-card-sent-abroad-2026", routes: [{ canon: "polet-bez-karty-vnzh-aima-portugalia" }] },
  { donor: "kak-otkryt-schet-v-banke-portugalia", routes: [{ canon: "kak-otkryt-bankovskiy-schet-portugalia-2026" }] },
  { donor: "sim-card-portugal-norte-guide-2026", routes: [{ canon: "sim-card-portugal-guide-2026" }] },
  { donor: "beauty-services-braga-porto-2026", routes: [{ canon: "poisk-mestnyh-uslug-portugaliya-2026" }] },
  // Split: noise → shum-remont, cold/choosing a flat → klimat. Lead section goes to the first route.
  {
    donor: "arenda-portugal-shum-i-kholod-2026",
    routes: [
      { canon: SHUM, sections: /тишин|слышно|шумят|шум/i, faq: /шум|сосед|тишин|звук|слышн|ремонт/i },
      { canon: KLIMAT },
    ],
  },
];

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const hasContent = (s: NoteBodySection) =>
  (s.paragraphs?.length ?? 0) + (s.bullets?.length ?? 0) > 0 || Boolean(s.table || s.cards?.length || s.images?.length || s.map);

type Block = { from: string[]; sections: NoteBodySection[]; faq: CommunityNoteFaq[]; official_links: CommunityNoteLink[] };

async function main() {
  const write = process.argv.includes("--write");
  const sb = createServerClient();
  const slugs = Array.from(new Set(MERGES.flatMap((m) => [m.donor, ...m.routes.map((r) => r.canon)])));
  const { data, error } = await sb
    .from("community_notes")
    .select("id, slug, title, quick_answer, key_takeaways, body_sections, faq, official_links")
    .eq("country_key", "portugal")
    .in("slug", slugs);
  if (error) throw new Error(error.message);
  const bySlug = new Map((data as Row[]).map((r) => [r.slug, r]));
  for (const s of slugs) if (!bySlug.has(s)) throw new Error(`missing note ${s}`);

  // Working copies of canons so several donors stack in order.
  const canons = new Map<string, Row>();
  const blocks = new Map<string, Block>();
  const touched = new Set<string>();
  const skipped: string[] = [];

  for (const merge of MERGES) {
    const donor = bySlug.get(merge.donor)!;
    const donorSections = (donor.body_sections ?? []).filter(hasContent);
    const donorFaq = donor.faq ?? [];
    let alreadyMerged = false;

    merge.routes.forEach((route, routeIndex) => {
      const canon = canons.get(route.canon) ?? structuredClone(bySlug.get(route.canon)!);
      canons.set(route.canon, canon);
      const sections = canon.body_sections ?? [];
      // The lead section (donor title) lands in the first route; all routes are written in one run.
      const firstCanon = bySlug.get(merge.routes[0].canon)!;
      if ((firstCanon.body_sections ?? []).some((s) => s.heading === donor.title)) {
        skipped.push(`${merge.donor} → ${route.canon}: already merged`);
        alreadyMerged = true;
        return;
      }
      const otherRoutes = merge.routes.filter((_, i) => i !== routeIndex);
      const mine = (s: NoteBodySection) =>
        route.sections ? route.sections.test(s.heading) : !otherRoutes.some((r) => r.sections?.test(s.heading));
      const mineFaq = (f: CommunityNoteFaq) =>
        route.faq ? route.faq.test(f.q) : !otherRoutes.some((r) => r.faq?.test(f.q));

      const added: NoteBodySection[] = [];
      if (routeIndex === 0) {
        const lead: NoteBodySection = { heading: donor.title, section_kind: "practice" };
        if (donor.quick_answer?.trim()) lead.paragraphs = [donor.quick_answer.trim()];
        if (donor.key_takeaways?.length) lead.bullets = [...donor.key_takeaways];
        if (hasContent(lead)) added.push(lead);
        else added.push({ heading: donor.title, section_kind: "practice", paragraphs: [`Раздел перенесён из отдельной заметки «${donor.title}».`] });
      }
      const headings = new Set([...sections, ...added].map((s) => norm(s.heading)));
      const canonHasGlossary = sections.some((s) => s.section_kind === "glossary");
      for (const s of donorSections) {
        if (!mine(s)) continue;
        if (s.section_kind === "glossary" && canonHasGlossary) {
          skipped.push(`${merge.donor} → ${route.canon}: glossary intro «${s.heading}» (canon has glossary)`);
          continue;
        }
        const copy = structuredClone(s);
        if (headings.has(norm(copy.heading))) copy.heading = `${copy.heading} — дополнение`;
        headings.add(norm(copy.heading));
        added.push(copy);
      }
      const faqSeen = new Set((canon.faq ?? []).map((f) => norm(f.q)));
      const faqAdd = donorFaq.filter((f) => mineFaq(f) && !faqSeen.has(norm(f.q)));
      const linkSeen = new Set((canon.official_links ?? []).map((l) => l.url));
      const linksAdd = (donor.official_links ?? []).filter((l) => !linkSeen.has(l.url));

      canon.body_sections = [...sections, ...added];
      canon.faq = [...(canon.faq ?? []), ...faqAdd];
      canon.official_links = [...(canon.official_links ?? []), ...linksAdd];
      touched.add(route.canon);

      const block = blocks.get(route.canon) ?? { from: [], sections: [], faq: [], official_links: [] };
      block.from.push(merge.donor);
      block.sections.push(...added);
      block.faq.push(...faqAdd);
      block.official_links.push(...linksAdd);
      blocks.set(route.canon, block);

      console.log(`\n=== ${merge.donor} → ${route.canon}`);
      for (const s of added) console.log(`  + section «${s.heading}» (p${s.paragraphs?.length ?? 0} b${s.bullets?.length ?? 0}${s.table ? " table" : ""})`);
      for (const f of faqAdd) console.log(`  + faq «${f.q}»`);
      for (const l of linksAdd) console.log(`  + link ${l.url}`);
    });

    // Text accounting: every donor section with content must land somewhere (or be a logged glossary skip).
    const placed = new Set(
      merge.routes.flatMap((r) => (blocks.get(r.canon)?.sections ?? []).map((s) => norm(s.heading.replace(/ — дополнение$/, "")))),
    );
    for (const s of alreadyMerged ? [] : donorSections) {
      if (!placed.has(norm(s.heading)) && s.section_kind !== "glossary") {
        throw new Error(`${merge.donor}: section «${s.heading}» not placed`);
      }
    }
  }

  if (skipped.length) console.log(`\n[skipped]\n  ${skipped.join("\n  ")}`);

  if (write) {
    for (const slug of touched) {
      const c = canons.get(slug)!;
      const body_sections = c.body_sections ?? [];
      const { error: upErr } = await sb
        .from("community_notes")
        .update({
          body_sections,
          body_paragraphs: flattenBodySections(body_sections),
          faq: c.faq,
          official_links: c.official_links,
          updated_at: new Date().toISOString(),
        })
        .eq("id", c.id);
      if (upErr) throw new Error(`${slug}: ${upErr.message}`);
    }
    // A rerun finds nothing new — keep the JSON from the first run.
    if (touched.size === 0) return;
    const out = resolve(process.cwd(), "lib/community-notes/guides/merged-duplicates-2026-12.json");
    writeFileSync(out, JSON.stringify(Object.fromEntries(blocks), null, 2) + "\n");
    console.log(`\n[merge] saved ${out}`);
  }
  console.log(`\n[merge] ${write ? "WROTE" : "DRY-RUN"}: ${touched.size} canons, ${MERGES.length} donors`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
