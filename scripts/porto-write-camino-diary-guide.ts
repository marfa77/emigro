/**
 * Export Camino Portugués diary note → content/guides/ru (preserve author voice).
 *   npx tsx scripts/porto-write-camino-diary-guide.ts
 */
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { CAMINO_PORTUGUES_PORTO_GUIDE } from "@/lib/community-notes/guides/camino-portugues-porto";
import {
  rescuedGuideToMarkdown,
  type RescuedGuideDraft,
} from "@/lib/porto-consolidation/note-to-guide-markdown";

const g = CAMINO_PORTUGUES_PORTO_GUIDE;

const officialLinks = [
  { title: "Oficina del Peregrino", url: "https://oficinadelperegrino.com/" },
  { title: "Gronze — Camino Portugués da Costa", url: "https://www.gronze.com/camino-portugues-costa" },
  {
    title: "Xacobeo / Camiño de Santiago.gal — Costa",
    url: "https://www.caminodesantiago.gal/es/planifica/las-rutas/camino-portugues-de-la-costa/",
  },
  {
    title: "Visit Portugal — Caminhos de Santiago",
    url: "https://www.visitportugal.com/en/content/caminhos-de-santiago",
  },
];

const draft: RescuedGuideDraft = {
  slug: g.slug,
  title: g.title,
  seo_title: g.seo_title,
  seo_description: g.seo_description.slice(0, 160).trim(),
  excerpt: g.excerpt,
  quick_answer: g.quick_answer,
  body_sections: g.body_sections,
  faq: g.faq,
  official_links: officialLinks,
  review_tier: "evergreen",
  topic_keys: ["portugal", "leisure"],
  tags: ["Португалия", "Camino", "досуг"],
};

const md = rescuedGuideToMarkdown(draft, { preserveVoice: true, dateModified: "2026-12-21" });
const out = resolve(process.cwd(), `content/guides/ru/${g.slug}.md`);
writeFileSync(out, md, "utf8");
console.log(`wrote ${out} (${md.length} bytes)`);