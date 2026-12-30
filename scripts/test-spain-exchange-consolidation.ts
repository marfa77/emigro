import { ARCHIVE_SLUGS } from "@/lib/community-notes/editorial-filter";
import { validateNoteDraft } from "@/lib/community-notes/editorial-quality";
import { SPAIN_EXCHANGE_CANON_GUIDES } from "@/lib/community-notes/guides/spain-exchange-consolidation";
import {
  SPAIN_EXCHANGE_DONOR_SLUGS,
  SPAIN_EXCHANGE_MERGE_REDIRECTS,
} from "@/lib/spain-consolidation/exchange-merge-redirects";

const CANDIDATES_30 = [
  "crypto-obmen-nalichnye-ispaniya-riski-2026",
  "kriptoobmen-nalichnye-banki-ispanii-riski-2026",
  "nalichnye-obmen-kripta-ispaniya-riski-2026",
  "nalichnye-obmen-valyuty-kripta-ispaniya-riski-2026",
  "neoficialnye-obmenniki-valyut-v-ispanii-riski-2026",
  "neoficialnyi-obmen-valyut-v-ispanii-riski-2026",
  "obmen-kripto-nalichnye-banki-ispaniya-2026",
  "obmen-kriptovalyut-i-nalichnye-v-ispanii-riski-2026",
  "obmen-kripty-i-nalichnyh-v-ispanii-riski-2026",
  "obmen-kripty-i-p2p-v-ispanii-riski-2026",
  "obmen-kripty-nalichnye-banki-ispaniya-2026",
  "obmen-rub-eur-spain-risks-2026",
  "obmen-valyut-kripta-nalichnye-ispaniya-2026",
  "obmen-valyut-kripto-p2p-ispaniya-2026",
  "obmen-valyut-kriptovalyut-telegram-ispaniya-2026",
  "obmen-valyut-nalichnye-ispaniya-riski-2026",
  "obmen-valyut-nalichnye-kripta-ispaniya-riski-2026",
  "obmen-valyut-telegram-ispaniya-riski-2026",
  "obmen-valyut-v-ispanii-cherez-telegram-2026",
  "obmen-valyuty-telegram-ispania-riski-2026",
  "serye-obmenniki-valyut-kripta-ispaniya-2026",
  "serye-obmenniki-valyut-v-ispanii-riski-2026",
  "telegram-obmenniki-valyuty-ispaniya-2026",
  "obmen-valyut-nalichnye-ispaniya-2026",
  "obmen-valyut-telegram-ispaniya-2026",
  "obmen-valyut-v-telegram-ispaniya-2026",
  "obmenniki-v-ispanii-riski-2026",
  "p2p-obmen-valyut-v-ispanii-riski-2026",
  "obmen-valyut-kripta-ispaniya-2026",
  "obmen-valyut-kriptovalyut-ispaniya-2026",
];

for (const slug of CANDIDATES_30) {
  if (!SPAIN_EXCHANGE_MERGE_REDIRECTS[slug]) throw new Error(`missing redirect for ${slug}`);
  if (!ARCHIVE_SLUGS.has(slug)) throw new Error(`missing ARCHIVE_SLUGS for ${slug}`);
}

if (SPAIN_EXCHANGE_DONOR_SLUGS.length !== 31) {
  throw new Error(`expected 31 redirects (30 GSC + preview slug), got ${SPAIN_EXCHANGE_DONOR_SLUGS.length}`);
}

if (!ARCHIVE_SLUGS.has("nalichnye-ley-10-2010-ispaniya-2026")) {
  throw new Error("missing ARCHIVE_SLUGS for nalichnye-ley-10-2010 preview slug");
}

for (const g of SPAIN_EXCHANGE_CANON_GUIDES) {
  if (g.seo_title.length > 60) throw new Error(`seo_title too long: ${g.slug}`);
  if (g.seo_description.length > 170) throw new Error(`seo_description too long: ${g.slug}`);
  if (g.faq.length < 5) throw new Error(`FAQ <5: ${g.slug}`);
  const qualityErrors = validateNoteDraft(
    {
      content_kind: g.content_kind,
      slug: g.slug,
      seo_title: g.seo_title,
      seo_description: g.seo_description,
      quick_answer: g.quick_answer,
      body_sections: g.body_sections,
      body_paragraphs: g.body_paragraphs,
      faq: g.faq,
      key_takeaways: g.key_takeaways,
      official_links: g.official_links,
    },
    "spain",
  );
  if (qualityErrors.length) {
    throw new Error(`${g.slug} validateNoteDraft(spain): ${qualityErrors.join("; ")}`);
  }
}

console.log("test-spain-exchange-consolidation: ok");