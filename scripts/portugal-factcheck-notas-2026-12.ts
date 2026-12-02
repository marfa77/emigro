/**
 * Week-1 fact-check pass (audit docs/audits/portugal-satellite-audit-2026-12.md, §1 P0).
 * Adds a «Nota Emigro (fact-check)» section with primary-source links and fixes
 * the specific wrong sentences in place (recorded as «Fixed» in the Nota).
 *
 *   npm run portugal:factcheck-notas-2026-12            # dry-run: prints every change
 *   npm run portugal:factcheck-notas-2026-12 -- --write
 *
 * Every `find` must match exactly once across the note, otherwise the script
 * stops before writing anything. Re-running is a no-op (Nota already present).
 */
import dotenv from "dotenv";
import { resolve } from "node:path";

dotenv.config({ path: process.env.DOTENV_PATH ?? resolve(process.cwd(), ".env.local") });

import { flattenBodySections } from "@/lib/community-notes/editorial-quality";
import { createServerClient } from "@/lib/supabase/server";
import type { CommunityNoteFaq, CommunityNoteLink, NoteBodySection } from "@/lib/community-notes/types";

const NOTA_HEADING = "Nota Emigro (fact-check)";
const CHECKED = "Проверено 02.12.2026.";

const DR_NATIONALITY = "https://diariodarepublica.pt/dr/detalhe/lei-organica/1-2026-1123539996";
const GOV_ACESSO_52 = "https://www.gov.pt/noticias/museus-monumentos-e-palacios-com-entrada-gratis-52-dias-por-ano";
const DL_37A_2024 = "https://aima.gov.pt/media/pages/documents/d95f78e688-1738858582/regime-transitorio-pt-28012025.pdf";
const SS_ABONO_GUIDE = "https://www.seg-social.pt/ptss/pssd/documento/cmc20h6d800pqkl2y3q3ur06i";
const GOV_ABONO_AUTO = "https://www.gov.pt/noticias/abono-de-familia-pre-natal-ja-pode-ser-atribuido-automaticamente";

type Patch = {
  slug: string;
  replace: Array<{ find: string; with: string }>;
  nota: { paragraph: string; bullets: string[] };
  links: CommunityNoteLink[];
};

const MI_NOTE =
  "Manifestação de Interesse отменена Decreto-Lei n.º 37-A/2024 (DR 03.06.2024): с 04.06.2024 новые заявки по этому пути не принимаются; дела, начатые раньше, идут по переходному режиму AIMA";

const AIMA_FEE_TABLE =
  "https://aima.gov.pt/documents/tabela-de-taxas-e-demais-encargos-a-cobrar-pelos-procedimentos-administrativos.pdf";

const PATCHES: Patch[] = [
  {
    slug: "pervyj-mesyac-portugaliya-checklist",
    replace: [
      {
        find: "temporary renovação D7/D8 — около €440,20.",
        with: "temporary renovação D7/D8 — €247,30 (€133 receção e análise + €114,30; онлайн €185,60).",
      },
    ],
    nota: {
      paragraph: `Сверка с таблицей сборов AIMA. ${CHECKED}`,
      bullets: [
        `Fixed: сбор за продление временного ВНЖ. Было «около €440,20». По [таблице AIMA](${AIMA_FEE_TABLE}) с 01.03.2026: €133,00 receção e análise + €114,30 renovação = €247,30 (онлайн €99,80 + €85,80 = €185,60). €307,20 в той же таблице — pedido de dispensa de visto consular, к продлению не относится.`,
      ],
    },
    links: [{ title: "AIMA — Tabela de taxas (с 01.03.2026)", url: AIMA_FEE_TABLE }],
  },
  {
    slug: "portuguese-passport-ranking-2026",
    replace: [
      {
        find: "Через 5 лет. Это правило не изменилось. Для получения гражданства по натурализации необходимо легально прожить в Португалии пять лет,",
        with: "Для новых заявлений — через 10 лет легального проживания, для граждан стран CPLP и ЕС — через 7 лет: так с 19.05.2026 по Lei Orgânica n.º 1/2026. Пять лет сохраняются только для заявлений, поданных до вступления закона в силу. Кроме срока, нужно",
      },
      {
        find: "что пять лет легального проживания,",
        with: "что годы легального проживания (для новых заявлений — 10 лет, для CPLP и ЕС — 7),",
      },
    ],
    nota: {
      paragraph: `Сверка с Diário da República. ${CHECKED}`,
      bullets: [
        `Fixed: срок натурализации. Было «через 5 лет, правило не изменилось». [Lei Orgânica n.º 1/2026](${DR_NATIONALITY}) опубликована 18.05.2026, действует с 19.05.2026: 10 лет легального проживания для большинства, 7 лет для граждан CPLP и ЕС. Заявления, поданные до вступления закона в силу, рассматриваются по прежним правилам.`,
        "OK: язык A2 (CIPLE) и отсутствие судимостей остаются условиями натурализации.",
      ],
    },
    links: [{ title: "Lei Orgânica n.º 1/2026 (Diário da República)", url: DR_NATIONALITY }],
  },
  {
    slug: "free-museums-portugal-changes-2026",
    replace: [
      {
        find: "Привыкли ходить в музеи Порту и Браги бесплатно по воскресеньям?",
        with: "Привыкли ходить в национальные музеи бесплатно по программе для резидентов?",
      },
      {
        find: "резиденты Португалии (с ВНЖ) по-прежнему могут бесплатно посещать большинство государственных музеев и дворцов по воскресеньям и праздникам до 14:00. Просто покажите на входе свою карту резидента.",
        with: "налоговые резиденты Португалии по-прежнему могут бесплатно посещать национальные музеи, монументы и дворцы до 52 дней в году, в любой день недели (программа Acesso 52, с 01.08.2024). На кассе покажите документ и NIF: каждый бесплатный визит учитывается.",
      },
      {
        find: "По правилам, резиденты могут бесплатно посещать государственные музеи по воскресеньям и праздникам до 14:00.",
        with: "По правилам, налоговые резиденты могут бесплатно посещать национальные музеи, монументы и дворцы до 52 дней в году, в любой день (Acesso 52); на кассе нужны документ и NIF.",
      },
    ],
    nota: {
      paragraph: `Сверка с gov.pt. ${CHECKED}`,
      bullets: [
        `Fixed: правило бесплатного входа. Было «по воскресеньям и праздникам до 14:00 по карте резидента». С 01.08.2024 действует [Acesso 52](${GOV_ACESSO_52}): до 52 бесплатных дней в году в любой день недели в музеях, монументах и дворцах сети Museus e Monumentos de Portugal; нужны документ и NIF (налоговое резидентство).`,
        "Soft: Еврокомиссия открыла процедуру о нарушении из-за неравного доступа для граждан ЕС; формат программы может измениться. Перед визитом сверяйте условия на кассе или на сайте музея.",
      ],
    },
    links: [{ title: "gov.pt — Acesso 52: 52 бесплатных дня в году", url: GOV_ACESSO_52 }],
  },
  {
    slug: "lgoty-s-vnj-kulturnye-mesta-2026",
    replace: [
      {
        find: "достаточно предъявить действующую карту Título de Residência. На практике, иногда сотрудники могут попросить NIF для регистрации билета, но это не является обязательным требованием для получения льготы.",
        with: "нужны документ, удостоверяющий личность, и NIF: программа Acesso 52 (с 01.08.2024) рассчитана на налоговых резидентов, касса регистрирует каждый бесплатный визит, лимит — 52 дня в году.",
      },
      {
        find: "Предъявите карту ВНЖ на кассе и запросите бесплатный билет для резидента.",
        with: "Предъявите документ и NIF на кассе и запросите бесплатный билет по Acesso 52 (до 52 дней в году).",
      },
    ],
    nota: {
      paragraph: `Сверка с gov.pt. ${CHECKED}`,
      bullets: [
        `Fixed: бесплатный вход «в любой день по карте ВНЖ». Действующий порядок — [Acesso 52](${GOV_ACESSO_52}) с 01.08.2024: до 52 бесплатных дней в году в национальных музеях, монументах и дворцах; нужны документ и NIF, льгота привязана к налоговому резидентству, а не к карте.`,
        "Soft: ссылка на Lei 107/2001 в разделе о статусе резидента — это общий закон о культурном наследии; конкретные условия бесплатного входа задаёт программа Acesso 52.",
        "Soft: формат Acesso 52 может измениться из-за процедуры Еврокомиссии о нарушении; сверяйте условия перед визитом.",
      ],
    },
    links: [{ title: "gov.pt — Acesso 52: 52 бесплатных дня в году", url: GOV_ACESSO_52 }],
  },
  {
    slug: "sns-utente-family-doctor-portugal",
    replace: [
      {
        find: "Я могу получить номер utente без ВНЖ, только с Manifestação de Interesse?",
        with: "Я могу получить номер utente без карты ВНЖ, например со старым документом Manifestação de Interesse?",
      },
      {
        find: "которым является принятый документ о Manifestação de Interesse.",
        with: "но сама процедура Manifestação de Interesse отменена в июне 2024 года: новые заявки по ней не подаются. Если у вас старый принятый документ MI или дело в переходном режиме AIMA, уточните в centro de saúde, какой документ они примут как подтверждение.",
      },
    ],
    nota: {
      paragraph: `Сверка с документами AIMA. ${CHECKED}`,
      bullets: [`Fixed: ${MI_NOTE} ([AIMA, переходный режим](${DL_37A_2024})). Было: MI как действующий документ для регистрации в SNS.`],
    },
    links: [{ title: "AIMA — переходный режим после отмены Manifestação de Interesse", url: DL_37A_2024 }],
  },
  {
    slug: "aima-centro-aristides-de-sousa-mendes-porto-2026",
    replace: [
      {
        find: "Например, он может быть нацелен на обработку manifestação de interesse (заявлений о заинтересованности) или на продление ВНЖ.",
        with: "Например, он может быть нацелен на продление ВНЖ или на разбор старых дел manifestação de interesse (сам этот путь отменён в июне 2024 года, новые заявки не принимаются).",
      },
    ],
    nota: {
      paragraph: `Сверка с документами AIMA. ${CHECKED}`,
      bullets: [
        `Fixed: ${MI_NOTE} ([AIMA, переходный режим](${DL_37A_2024})).`,
        "Soft: официального объявления AIMA о центре с этим названием в Порту мы не нашли; формат и адрес проверяйте на aima.gov.pt перед визитом.",
      ],
    },
    links: [{ title: "AIMA — переходный режим после отмены Manifestação de Interesse", url: DL_37A_2024 }],
  },
  {
    slug: "kak-otkryt-schet-v-banke-portugalia",
    replace: [
      {
        find: "карта резидента (или Manifestação de Interesse)",
        with: "карта резидента (не Manifestação de Interesse: эта процедура отменена в июне 2024 года)",
      },
    ],
    nota: {
      paragraph: `Сверка с документами AIMA. ${CHECKED}`,
      bullets: [`Fixed: ${MI_NOTE} ([AIMA, переходный режим](${DL_37A_2024})). Было: MI как замена карты резидента при открытии счёта.`],
    },
    links: [{ title: "AIMA — переходный режим после отмены Manifestação de Interesse", url: DL_37A_2024 }],
  },
  {
    slug: "abono-prenatal-automatico-portugal-2026",
    replace: [
      {
        find: "В 2026 году базовые суммы варьируются, но для первого эшелона (самые низкие доходы) это около 160 евро в месяц.",
        with: "В 2026 году на одного ребёнка: 1.º escalão — 190,98 €, 2.º — 161,65 €, 3.º — 132,07 €, 4.º — 88,43 € в месяц; 5.º escalão пособие не получает (Guia Prático Segurança Social).",
      },
      {
        find: "Официально: Пособие назначается автоматически после того, как врач государственной поликлиники (centro de saúde) внесёт данные о вашей беременности в систему SNS.",
        with: "Официально: после того как врач выдаст certificado de gravidez (с 13-й недели), разрешите его передачу в SNS 24 (портал или приложение) и примите предложение Segurança Social в Segurança Social Direta — тогда пособие назначается без отдельного заявления.",
      },
    ],
    nota: {
      paragraph: `Сверка с Segurança Social и gov.pt. ${CHECKED}`,
      bullets: [
        `Fixed: суммы 2026. Было «около 160 €» для 1-го эшелона. По [Guia Prático Segurança Social](${SS_ABONO_GUIDE}): 190,98 / 161,65 / 132,07 / 88,43 € по эшелонам 1–4 (одна беременность, без надбавок).`,
        `Fixed: «полностью автоматически». По [gov.pt](${GOV_ABONO_AUTO}) нужны два действия: «Autorizar partilha» certificado de gravidez в SNS 24 и согласие на предложение Segurança Social. Обычное заявление через Segurança Social Direta с 13-й недели по-прежнему доступно.`,
      ],
    },
    links: [
      { title: "Segurança Social — Guia Prático, abono pré-natal", url: SS_ABONO_GUIDE },
      { title: "gov.pt — abono pré-natal автоматически", url: GOV_ABONO_AUTO },
    ],
  },
];

type Row = {
  id: string;
  slug: string;
  excerpt: string;
  quick_answer: string;
  seo_description: string;
  key_takeaways: string[];
  faq: CommunityNoteFaq[];
  body_sections: NoteBodySection[];
  official_links: CommunityNoteLink[];
};

function countIn(row: Row, needle: string): number {
  const texts = [
    row.excerpt,
    row.quick_answer,
    row.seo_description,
    ...row.key_takeaways,
    ...row.faq.flatMap((f) => [f.q, f.a]),
    ...row.body_sections.flatMap((s) => [s.heading, ...(s.paragraphs ?? []), ...(s.bullets ?? [])]),
  ];
  return texts.reduce((n, t) => n + (t ? t.split(needle).length - 1 : 0), 0);
}

function applyReplace(row: Row, find: string, to: string): Row {
  const r = (t: string) => t.split(find).join(to);
  return {
    ...row,
    excerpt: r(row.excerpt),
    quick_answer: r(row.quick_answer),
    seo_description: r(row.seo_description),
    key_takeaways: row.key_takeaways.map(r),
    faq: row.faq.map((f) => ({ ...f, q: r(f.q), a: r(f.a) })),
    body_sections: row.body_sections.map((s) => ({
      ...s,
      heading: r(s.heading),
      paragraphs: s.paragraphs?.map(r),
      bullets: s.bullets?.map(r),
    })),
  };
}

async function main() {
  const write = process.argv.includes("--write");
  const sb = createServerClient();
  const { data, error } = await sb
    .from("community_notes")
    .select("id, slug, excerpt, quick_answer, seo_description, key_takeaways, faq, body_sections, official_links")
    .eq("country_key", "portugal")
    .in("slug", PATCHES.map((p) => p.slug));
  if (error) throw new Error(error.message);
  const rows = new Map((data as Row[]).map((r) => [r.slug, r]));

  const updates: Array<{ id: string; slug: string; next: Row }> = [];
  for (const patch of PATCHES) {
    const row = rows.get(patch.slug);
    if (!row) throw new Error(`${patch.slug}: not found`);
    if (row.body_sections.some((s) => s.heading === NOTA_HEADING)) {
      console.log(`= ${patch.slug}: Nota already present, skip`);
      continue;
    }
    let next = row;
    console.log(`\n=== ${patch.slug}`);
    for (const { find, with: to } of patch.replace) {
      const n = countIn(next, find);
      if (n !== 1) throw new Error(`${patch.slug}: expected 1 match, got ${n}: «${find.slice(0, 70)}…»`);
      next = applyReplace(next, find, to);
      console.log(`  - ${find}\n  + ${to}`);
    }
    const nota: NoteBodySection = {
      heading: NOTA_HEADING,
      section_kind: "official",
      paragraphs: [patch.nota.paragraph],
      bullets: patch.nota.bullets,
    };
    // Right after the first section: visible early, does not push the intro down.
    const at = Math.min(1, next.body_sections.length);
    next = { ...next, body_sections: [...next.body_sections.slice(0, at), nota, ...next.body_sections.slice(at)] };
    const have = new Set(next.official_links.map((l) => l.url));
    next = { ...next, official_links: [...next.official_links, ...patch.links.filter((l) => !have.has(l.url))] };
    console.log(`  + section «${NOTA_HEADING}» at #${at}:\n    ${patch.nota.bullets.join("\n    ")}`);
    console.log(`  + links: ${patch.links.map((l) => l.url).join(", ")}`);
    updates.push({ id: row.id, slug: row.slug, next });
  }

  if (!write) {
    console.log(`\n[factcheck] DRY-RUN: ${updates.length} notes would change`);
    return;
  }
  for (const u of updates) {
    const { error: e } = await sb
      .from("community_notes")
      .update({
        excerpt: u.next.excerpt,
        quick_answer: u.next.quick_answer,
        seo_description: u.next.seo_description,
        key_takeaways: u.next.key_takeaways,
        faq: u.next.faq,
        body_sections: u.next.body_sections,
        body_paragraphs: flattenBodySections(u.next.body_sections),
        official_links: u.next.official_links,
        updated_at: new Date().toISOString(),
      })
      .eq("id", u.id);
    if (e) throw new Error(`${u.slug}: ${e.message}`);
  }
  console.log(`\n[factcheck] WROTE: ${updates.length} notes`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
