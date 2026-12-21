/**
 * Export 12 rescued porto notes → content/guides/ru/<slug>.md
 *
 *   npx tsx scripts/porto-write-rescued-www-guides.ts
 */
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { PORTO_RESCUED_GUIDE_SLUGS, type PortoRescuedGuideSlug } from "@/lib/porto-consolidation/constants";
import {
  rescuedGuideToMarkdown,
  wordCountFromMarkdown,
  type RescuedGuideDraft,
} from "@/lib/porto-consolidation/note-to-guide-markdown";
import {
  assertHandSectionsNonEmpty,
  noteFromScrape,
  rescuedHandSource,
} from "@/lib/porto-consolidation/rescued-hand-sources";
import { scrapePortoNote } from "@/lib/porto-consolidation/scrape-porto-note";

const SCRAPE_ONLY: PortoRescuedGuideSlug[] = [
  "lost-passport-portugal-what-to-do-2026",
  "sns-utente-family-doctor-portugal",
  "termo-responsabilidade-podtverzhdenie-zhilya-2026",
  "tax-debt-portugal-what-to-know-2026",
  "polet-bez-karty-vnzh-aima-portugalia",
  "arenda-recibos-irs-portugal-2026",
];

async function buildDraft(slug: PortoRescuedGuideSlug): Promise<RescuedGuideDraft> {
  const hand = rescuedHandSource(slug);
  if (hand) {
    assertHandSectionsNonEmpty(slug, hand.body_sections);
    return hand;
  }

  if (!SCRAPE_ONLY.includes(slug)) {
    throw new Error(`No source for ${slug}`);
  }

  const scraped = await scrapePortoNote(slug);
  const extra =
    slug === "sns-utente-family-doctor-portugal"
      ? [
          {
            heading: "Частная стоматология и расширенное покрытие",
            section_kind: "practice" as const,
            paragraphs: [
              "Базовый SNS покрывает многое, но стоматология и быстрый доступ к специалистам часто идут через seguro de saúde privado или оплату в rede privada. После регистрации utente сравните полис и адреса CUF/Lusíadas в Norte — это дополнение к SNS, не замена.",
            ],
            bullets: [
              "SNS24 (808 24 24 24) — первый звонок при острой, но неясной ситуации.",
              "Utente и médico de família — бесплатный вход в систему после inscrição в centro de saúde.",
            ],
          },
        ]
      : [];

  const draft = noteFromScrape(slug, scraped, extra);
  assertHandSectionsNonEmpty(slug, draft.body_sections);
  return draft;
}

async function main() {
  const report: Array<{
    slug: string;
    source: "hand" | "scrape";
    seo_title_len: number;
    seo_description_len: number;
    words: number;
  }> = [];

  for (const slug of PORTO_RESCUED_GUIDE_SLUGS) {
    const hand = rescuedHandSource(slug);
    const draft = await buildDraft(slug);
    const md = rescuedGuideToMarkdown(draft);
    const path = resolve(process.cwd(), `content/guides/ru/${slug}.md`);
    writeFileSync(path, md, "utf8");
    report.push({
      slug,
      source: hand ? "hand" : "scrape",
      seo_title_len: draft.seo_title.length,
      seo_description_len: draft.seo_description.length,
      words: wordCountFromMarkdown(md),
    });
    console.log(`[write] ${path}`);
  }

  console.log("\n=== report ===");
  console.table(report);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});