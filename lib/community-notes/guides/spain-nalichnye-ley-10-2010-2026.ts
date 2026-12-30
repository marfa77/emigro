/**
 * Spain satellite — cash limits, Ley 10/2010, cross-border declaration (Dec 2026).
 */
import { flattenBodySections } from "@/lib/community-notes/editorial-quality";
import { buildNoteHashtags } from "@/lib/community-notes/hashtags";
import { BANK_IBAN_SLUG } from "@/lib/community-notes/guides/spain-bank-iban-nerezident";
import type { CommunityNoteFaq, ContentKind, NoteBodySection } from "@/lib/community-notes/types";

export const SPAIN_NALICHNYE_LEY_SLUG = "nalichnye-ley-10-2010-ispaniya-2026";

const bodySections: NoteBodySection[] = [
  {
    heading: "Nota Emigro (fact-check)",
    section_kind: "official",
    paragraphs: [
      "Канон по наличным вместо 3 дублей (`kriptoobmen-nalichnye…`, `obmen-kriptovalyut-i-nalichnye…`, `obmen-valyut-kripta-nalichnye…`). **Kept** = Ley 10/2010 art. 7 (1 000 €), Reg. (CE) 1889/2005 (10 000 € declaration); **dropped** = «штраф 10%» без BOE cite.",
    ],
    bullets: [
      "OK: запрет **наличных платежей** ≥1 000 € между профессионалом и клиентом (Ley 10/2010, art. 7; [BOE-A-2010-6265](https://www.boe.es/buscar/doc.php?id=BOE-A-2010-6265)).",
      "OK: декларация при ввоз/вывоз ≥10 000 € наличными (Reg. (CE) 1889/2005; Spanish derogación [AEAT](https://sede.agenciatributaria.gob.es/)).",
      "Dropped: «каждые 1 000–2 000 € в банкомате автоматическая блокировка» — internal bank rules, не универсальный закон.",
    ],
  },
  {
    heading: "Лимит 1 000 €: не путать с «запретом наличных»",
    section_kind: "official",
    paragraphs: [
      "Ley 10/2010 ограничивает **наличный расчёт** с предпринимателями/профессионалами (арендодатель-бизнес, autónomo, покупка авто у dealer и т.п.), а не запрещает держать кэш. Частные переводы между физлицами — другая логика, но renta через «только кэш без договора» всё равно плохая идея для документов.",
      "Цель нормы — прослеживаемость и PBC; штрафы за нарушение art. 7 — в Ley, сверяйте актуальную редакцию на BOE.",
    ],
    bullets: [
      "Оплата услуг/товаров у profesional >1 000 € — перевод/карта.",
      "Fianza наличными часто просят частники — риск без recibo; договор важнее формы.",
      "Крипто+наличные курьеры обходят прослеживаемость — не «исключение» из Ley.",
    ],
  },
  {
    heading: "10 000 € при пересечении границы",
    section_kind: "official",
    paragraphs: [
      "При ввозе/вывозе ≥10 000 € (или эквивалент) в наличных, чеках, traveller cheques обязательна декларация в Aduanas / Agencia Tributaria. Форма S-1 — документ для банка при последующем deposit.",
      "Недекларирование — административные и уголовные последствия по EU/ES rules.",
    ],
    bullets: [
      "Сохраните copia декларации — это origen de fondos.",
      "Меньше 10 000 € формально не exempt от вопросов банка при deposit.",
      "Семейный «подъём» наличными дроблением — structuring (red flag AML).",
    ],
  },
  {
    heading: "Банкоматы и origen de fondos",
    section_kind: "practice",
    paragraphs: [
      "Внесение наличных в ATM/отделении с trigger compliance — практика банка (soft). В чатах пишут о запросах после «нескольких сотен» или «тысячи» евро; точный порог не публикуется Banco de España как единый лимит.",
      "Правильный ответ банку — договор купли-продажи, декларация S-1, payslips, выписки regulated transfers.",
    ],
    bullets: [
      "Дробить взносы, чтобы «обмануть» алгоритм — типичная ошибка новичков.",
      "Смешение с [P2P/криптой](/notes/kripto-nalichnye-p2p-banki-ispaniya-2026) усиливает блокировку.",
      "[Счёт SEPA](/notes/" + BANK_IBAN_SLUG + ") — основа для renta.",
    ],
  },
  {
    heading: "Практика для релоканта в Valencia",
    section_kind: "practice",
    paragraphs: [
      "Небольшой кэш на неделю быта — нормально. Крупный залог лучше из traceable transfer. Если привезли легальные savings наличными — декларация при необходимости + хранение документов.",
    ],
    bullets: [
      "Магазин/рынок — cash ок.",
      "Rent agency — transfer + contrato.",
      "Не тащить «всю жизнь» в чемодане без S-1 при >10 000 €.",
    ],
  },
];

const faq: CommunityNoteFaq[] = [
  {
    q: "Можно ли платить аренду наличными?",
    a: "Частный арендодатель иногда просит cash; для вас риск — нет bank trace. Для профессионального арендодателя >1 000 € наличными — нарушение Ley 10/2010 art. 7. Практика — transfer.",
  },
  {
    q: "Сколько евро можно внести в банкомат без вопросов?",
    a: "Единого закона нет; банк вправе запросить origin на любую сумму. Не полагайтесь на «безопасные 500 €» из чатов.",
  },
  {
    q: "Форма S-1 — где взять?",
    a: "Декларация efectivo при въезде/выезде — Aduanas/AEAT; образцы на сайте Agencia Tributaria.",
  },
  {
    q: "1 000 € — это лимит владения наличными?",
    a: "Нет. Это лимит **наличного платежа** профессионалу по Ley 10/2010 art. 7, не лимит кошелька.",
  },
  {
    q: "Связь с Telegram-обменом?",
    a: "Курьерский кэш без документов — худший origen; см. канон по Telegram-обменникам.",
  },
];

export const SPAIN_NALICHNYE_LEY_GUIDE = {
  slug: SPAIN_NALICHNYE_LEY_SLUG,
  category: "Финансы",
  content_kind: "guide" as ContentKind,
  title: "Наличные в Испании: Ley 10/2010 и декларация 2026",
  excerpt:
    "1 000 € наличными профессионалу, 10 000 € на границе, взносы в банкомат и origen de fondos для RU релокантов.",
  seo_title: "Наличные Испания 2026 — Ley 10/2010 лимит",
  seo_description:
    "Наличные в Испании 2026: лимит 1 000 € (Ley 10/2010), декларация 10 000 € на границе, банкомат и origen de fondos. Valencia, Barcelona — RU/BY.",
  quick_answer:
    "В Испании Ley 10/2010 запрещает платить **наличными ≥1 000 €** профессионалу/предпринимателю; это не запрет держать кэш. При ввозе ≥10 000 € нужна декларация (Reg. 1889/2005). Банки могут спросить origen при любом cash deposit — единого «безопасного» лимита в BOE нет.",
  body_sections: bodySections,
  body_paragraphs: flattenBodySections(bodySections),
  key_takeaways: [
    "OK: 1 000 € — потолок cash-платежа profesional (Ley 10/2010 art. 7).",
    "OK: 10 000 € — декларация наличных на границе EU.",
    "Dropped: «10% штраф» и ATM «500 €» из доноров без официальной ссылки.",
  ],
  faq,
  official_links: [
    { title: "Ley 10/2010 PBC (BOE)", url: "https://www.boe.es/buscar/doc.php?id=BOE-A-2010-6265" },
    { title: "Reglamento (CE) 1889/2005", url: "https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32005R1889" },
    { title: "Agencia Tributaria", url: "https://www.agenciatributaria.gob.es/" },
    { title: "SEPBLAC", url: "https://www.sepblac.es/" },
  ],
  topic_tags: ["bank", "valencia", "spain"],
  hashtags: buildNoteHashtags({
    topicTags: ["bank", "valencia"],
    contentKind: "guide",
    extra: ["efectivo", "ley10", "pbc"],
  }),
  source_channel: "spain_granitsa+valenforum+spainchats",
  source_label: "editorial:spain-exchange-merge-cash-2026",
  pillar_guide_slug: "vnj-ispaniya-2026",
};