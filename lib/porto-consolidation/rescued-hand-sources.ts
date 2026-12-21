import { flattenBodySections } from "@/lib/community-notes/editorial-quality";
import { mergedDuplicateFaq, mergedDuplicateSections } from "@/lib/community-notes/guides/merged-duplicates";
import { EMBASSY_APPOINTMENT_GUIDE } from "@/lib/community-notes/guides/embassy-appointment-booking";
import { DRIVING_LICENSE_EXCHANGE_GUIDE } from "@/lib/community-notes/guides/driving-license-exchange";
import { INTERNATIONAL_SCHOOLS_GUIDE } from "@/lib/community-notes/guides/international-schools-portugal";
import { NIF_PORTO_GUIDE } from "@/lib/community-notes/guides/nif-porto";
import { PORTO_BRAGA_LONG_TERM_RENT_GUIDE } from "@/lib/community-notes/guides/porto-braga-long-term-rent";
import { PORTUGAL_BANK_ACCOUNT_GUIDE } from "@/lib/community-notes/guides/portugal-bank-account";
import type { NoteBodySection } from "@/lib/community-notes/types";
import type { RescuedGuideDraft } from "@/lib/porto-consolidation/note-to-guide-markdown";
import type { PortoRescuedGuideSlug } from "@/lib/porto-consolidation/constants";

function handDraft(
  base: Omit<RescuedGuideDraft, "review_tier"> & { review_tier?: RescuedGuideDraft["review_tier"] },
): RescuedGuideDraft {
  return {
    review_tier: "volatile",
    topic_keys: ["portugal"],
    tags: ["Португалия", "практика"],
    ...base,
  };
}

function appendSections(...groups: NoteBodySection[][]): NoteBodySection[] {
  return groups.flat();
}

/** Editorial drafts from hand guides (repo source of truth). */
export function rescuedHandSource(slug: PortoRescuedGuideSlug): RescuedGuideDraft | null {
  switch (slug) {
    case "kak-otkryt-bankovskiy-schet-portugalia-2026":
      return handDraft({
        slug,
        title: PORTUGAL_BANK_ACCOUNT_GUIDE.title,
        seo_title: "Счёт и кредитка в Португалии 2026",
        seo_description: PORTUGAL_BANK_ACCOUNT_GUIDE.seo_description.slice(0, 160),
        excerpt: PORTUGAL_BANK_ACCOUNT_GUIDE.excerpt,
        quick_answer: PORTUGAL_BANK_ACCOUNT_GUIDE.quick_answer,
        body_sections: PORTUGAL_BANK_ACCOUNT_GUIDE.body_sections,
        faq: PORTUGAL_BANK_ACCOUNT_GUIDE.faq,
        official_links: PORTUGAL_BANK_ACCOUNT_GUIDE.official_links,
        topic_keys: ["portugal", "bank"],
        tags: ["Португалия", "банк", "NIF"],
        cta_secondary: "/ru/guides/bank-i-iban-dlya-rossiyan-v-evrope-2026",
      });
    case "mezhdunarodnye-shkoly-portugaliya-2026":
      return handDraft({
        slug,
        title: INTERNATIONAL_SCHOOLS_GUIDE.title,
        seo_title: "Международные школы Португалии 2026",
        seo_description: INTERNATIONAL_SCHOOLS_GUIDE.seo_description.slice(0, 160),
        excerpt: INTERNATIONAL_SCHOOLS_GUIDE.excerpt,
        quick_answer: INTERNATIONAL_SCHOOLS_GUIDE.quick_answer,
        body_sections: INTERNATIONAL_SCHOOLS_GUIDE.body_sections,
        faq: INTERNATIONAL_SCHOOLS_GUIDE.faq,
        official_links: INTERNATIONAL_SCHOOLS_GUIDE.official_links,
        topic_keys: ["portugal", "schools"],
        tags: ["Португалия", "школы", "семья"],
        cta_secondary: "/ru/guides/relokatsiya-s-detmi-evropa-shkoly-vnj-2026",
      });
    case "zapis-v-konsulstvo-portugaliya-2026":
      return handDraft({
        slug,
        title: EMBASSY_APPOINTMENT_GUIDE.title,
        seo_title: "Запись в консульство PT 2026 — kdmid",
        seo_description: EMBASSY_APPOINTMENT_GUIDE.seo_description.slice(0, 160),
        excerpt: EMBASSY_APPOINTMENT_GUIDE.excerpt,
        quick_answer: EMBASSY_APPOINTMENT_GUIDE.quick_answer,
        body_sections: appendSections(EMBASSY_APPOINTMENT_GUIDE.body_sections, [
          {
            heading: "Загранпаспорт: пакет документов (кратко)",
            section_kind: "official",
            paragraphs: [
              "Запись в kdmid — только часть маршрута. Для биометрического загранпаспота РФ готовьте анкету zp.midpass.ru, паспорта, comprovativo de morada и квитанции сборов по актуальному списку на embrussia.ru — до визита в consulado.",
            ],
            bullets: [
              "Основное консульство РФ — Lisboa (Restelo); для Norte закладывайте полный день на дорогу.",
              "Детские паспорта: оба родителя или нотариальное согласие; подросток 14+ подаёт лично.",
              "Apostille + перевод для португальских справок, если консульство их запросит.",
            ],
          },
        ]),
        faq: EMBASSY_APPOINTMENT_GUIDE.faq,
        official_links: EMBASSY_APPOINTMENT_GUIDE.official_links.map((l) =>
          l.url.includes("porto.emigro") ? { ...l, url: "https://www.emigro.online/ru/guides/zapis-v-konsulstvo-portugaliya-2026" } : l,
        ),
        topic_keys: ["portugal", "documents"],
        tags: ["Португалия", "консульство", "паспорт"],
      });
    case "zamena-voditelskih-prav-portugaliya-2026":
      return handDraft({
        slug,
        title: DRIVING_LICENSE_EXCHANGE_GUIDE.title,
        seo_title: "Обмен прав в Португалии 2026 — IMT",
        seo_description: DRIVING_LICENSE_EXCHANGE_GUIDE.seo_description.slice(0, 160),
        excerpt: DRIVING_LICENSE_EXCHANGE_GUIDE.excerpt,
        quick_answer: DRIVING_LICENSE_EXCHANGE_GUIDE.quick_answer,
        body_sections: DRIVING_LICENSE_EXCHANGE_GUIDE.body_sections,
        faq: DRIVING_LICENSE_EXCHANGE_GUIDE.faq,
        official_links: DRIVING_LICENSE_EXCHANGE_GUIDE.official_links,
        topic_keys: ["portugal", "driving"],
        tags: ["Португалия", "права", "IMT"],
      });
    case "nif-porto-kak-poluchit-2026":
      return handDraft({
        slug,
        title: NIF_PORTO_GUIDE.title,
        seo_title: "NIF в Португалии 2026 — Finanças",
        seo_description: NIF_PORTO_GUIDE.seo_description.slice(0, 160),
        excerpt: NIF_PORTO_GUIDE.excerpt,
        quick_answer: NIF_PORTO_GUIDE.quick_answer,
        body_sections: NIF_PORTO_GUIDE.body_sections,
        faq: NIF_PORTO_GUIDE.faq,
        official_links: NIF_PORTO_GUIDE.official_links,
        topic_keys: ["portugal", "nif"],
        tags: ["Португалия", "NIF", "Finanças"],
      });
    case "arenda-dolgosrok-porto-braga-2026":
      return handDraft({
        slug,
        title: PORTO_BRAGA_LONG_TERM_RENT_GUIDE.title,
        seo_title: "Аренда Porto/Braga 2026 — долгосрок",
        seo_description: PORTO_BRAGA_LONG_TERM_RENT_GUIDE.seo_description.slice(0, 160),
        excerpt: PORTO_BRAGA_LONG_TERM_RENT_GUIDE.excerpt,
        quick_answer: PORTO_BRAGA_LONG_TERM_RENT_GUIDE.quick_answer,
        body_sections: PORTO_BRAGA_LONG_TERM_RENT_GUIDE.body_sections,
        faq: PORTO_BRAGA_LONG_TERM_RENT_GUIDE.faq,
        official_links: PORTO_BRAGA_LONG_TERM_RENT_GUIDE.official_links,
        topic_keys: ["portugal", "rent"],
        tags: ["Португалия", "аренда", "Porto"],
      });
    default:
      return null;
  }
}

/** Build draft for slugs without full hand TS (merged blocks + live scrape in script). */
export function rescuedMergedSections(slug: PortoRescuedGuideSlug): NoteBodySection[] {
  return mergedDuplicateSections(slug);
}

export function rescuedMergedFaq(slug: PortoRescuedGuideSlug) {
  return mergedDuplicateFaq(slug);
}

export function noteFromScrape(
  slug: PortoRescuedGuideSlug,
  scraped: {
    title: string;
    seo_title: string;
    seo_description: string;
    quick_answer: string;
    body_sections: NoteBodySection[];
    faq: { q: string; a: string }[];
  },
  extraSections: NoteBodySection[] = [],
): RescuedGuideDraft {
  const body_sections = [...scraped.body_sections, ...extraSections, ...rescuedMergedSections(slug)];
  const faq = [...scraped.faq, ...rescuedMergedFaq(slug)];
  return handDraft({
    slug,
    title: scraped.title,
    seo_title: scraped.seo_title.slice(0, 60),
    seo_description: scraped.seo_description.slice(0, 160),
    excerpt: scraped.seo_description.slice(0, 200),
    quick_answer: scraped.quick_answer,
    body_sections,
    faq,
    official_links: [],
  });
}

export function assertHandSectionsNonEmpty(slug: string, sections: NoteBodySection[]) {
  const flat = flattenBodySections(sections);
  if (flat.length < 3) {
    throw new Error(`${slug}: body too short after merge (${flat.length} paragraphs)`);
  }
}