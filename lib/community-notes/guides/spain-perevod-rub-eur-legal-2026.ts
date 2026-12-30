/**
 * Spain satellite — legal RUB/UAH→EUR transfer options (Dec 2026 merge).
 */
import { flattenBodySections } from "@/lib/community-notes/editorial-quality";
import { buildNoteHashtags } from "@/lib/community-notes/hashtags";
import { BANK_IBAN_SLUG } from "@/lib/community-notes/guides/spain-bank-iban-nerezident";
import { SPAIN_TELEGRAM_OBMEN_SLUG } from "@/lib/community-notes/guides/spain-telegram-serye-obmenniki-2026";
import type { CommunityNoteFaq, ContentKind, NoteBodySection } from "@/lib/community-notes/types";

export const SPAIN_RUB_EUR_SLUG = "perevod-rub-eur-legal-ispaniya-2026";

const bodySections: NoteBodySection[] = [
  {
    heading: "Nota Emigro (fact-check)",
    section_kind: "official",
    paragraphs: [
      "Канон вместо `obmen-rub-eur-spain-risks-2026` и повторов в чатовых дублях. **OK** = SWIFT/SEPA через regulated institutions, Agencia Tributaria; **soft** = доступность конкретных банков RU/BY меняется — сверяйте на день перевода.",
    ],
    bullets: [
      "Не финсовет: комиссии и лимиты Wise/Revolut — на сайтах провайдеров.",
      "Fixed: «3000 € порог» из донора без привязки к Ley 7/2012 / Reg. (UE) 2018/1672 — убрано.",
    ],
  },
  {
    heading: "Почему рубли «не доходят» в ЕС",
    section_kind: "practice",
    paragraphs: [
      "После 2022 часть российских банков отключена от SWIFT; белорусские и украинские коридоры отличаются. Релокант в Валенсии часто ищет «быстрый» Telegram-обмен — это отдельный риск, см. [серые обменники](/notes/" + SPAIN_TELEGRAM_OBMEN_SLUG + ").",
      "Задача — получить **евро на счёт с выпиской**, пригодной для renta, autónomo, No Lucrativa или продления TIE.",
    ],
    bullets: [
      "Карта RU банка в EU часто не работает для перевода себе.",
      "Крипто-мост возможен, но с KYC и налогами — не через курьера.",
      "Планируйте маршрут до оплаты fianza.",
    ],
  },
  {
    heading: "Легальные каналы (ориентиры, не рейтинг)",
    section_kind: "practice",
    paragraphs: [
      "Набор опций зависит от гражданства, банка-отправителя и страны резидентства. Ниже — типовые **категории**, которые дают traceable documents.",
    ],
    bullets: [
      "**SEPA-перевод** из EU банка родственника/работодателя на ваш ES IBAN — simplest paper trail.",
      "**Wise / аналоги** (если доступны для вашего коридора): PDF confirmation + FX rate.",
      "**SWIFT** из банка, ещё подключённого к корреспондентам — дорого, но формально.",
      "**Зарплата / invoice** на autónomo или employment contract с испанским или EU payer.",
      "**Наличные**, ввезённые с декларацией при ≥10 000 € — см. [канон по Ley 7/2012 и Reg. 2018/1672](/notes/nalichnye-ley-7-2012-ispaniya-2026).",
    ],
  },
  {
    heading: "Extranjería и Hacienda смотрят на документы",
    section_kind: "gap",
    paragraphs: [
      "Для No Lucrativa, renewal, autónomo важно показать medios económicos с понятным origin. Выписка, где раз в месяц появляются неразмеченные cash deposits без договора, — red flag (soft для инспектора).",
      "«Грязные» наличные с чатового обмена нельзя превратить в доказательство solvency.",
    ],
    bullets: [
      "Сохраняйте contracts, payslips, sale deeds, gift letters где применимо.",
      "Modelo 720 / tax forms — с asesor, если активы за рубежом.",
      "[Банк и IBAN](/notes/" + BANK_IBAN_SLUG + ") — до первой renta.",
    ],
  },
  {
    heading: "Чеклист перед крупным переводом",
    section_kind: "practice",
    paragraphs: ["Перед суммой, сравнимой с годовой арендой в Valencia, пройдите список:"],
    bullets: [
      "Есть ли PDF/swift confirmation на ваше имя?",
      "Совпадает ли titular на счёте с TIE/NIE?",
      "Готов ли ответ на origen de fondos одним пакетом (3–6 meses statements)?",
      "Если коридор RU закрыт — рассматривали ли EU account посредника (семья/работодатель), а не чат?",
    ],
  },
];

const faq: CommunityNoteFaq[] = [
  {
    q: "Можно ли перевести с карты Тинькофф/Сбера на CaixaBank?",
    a: "Зависит от текущих санкций и routing банка; на практике часто недоступно напрямую. Ищите regulated мост (EU account, Wise если доступен) или спросите банк-отправитель письменно.",
  },
  {
    q: "Wise легален для extranjería?",
    a: "Wise — regulated EMI; выписка подходит как evidence поступления, если titular совпадает. Для domiciliación renta часто всё же нужен local bank — см. гайд IBAN.",
  },
  {
    q: "Нужно ли декларировать перевод как доход?",
    a: "Перевод собственных savings ≠ доход, но налоговый учёт зависит от структуры. Asesor + Agencia Tributaria.",
  },
  {
    q: "Что не делать?",
    a: "Не использовать Telegram-курьеров и чужие карты — см. канон по серым обменникам.",
  },
  {
    q: "Ukraine / BY отличается?",
    a: "Да, банковские коридоры и compliance разные; список выше — рамка, не индивидуальный план.",
  },
];

export const SPAIN_RUB_EUR_GUIDE = {
  slug: SPAIN_RUB_EUR_SLUG,
  category: "Финансы",
  content_kind: "guide" as ContentKind,
  title: "Перевод RUB/UAH→EUR в Испанию: легальные каналы 2026",
  excerpt:
    "Как довезти евро для renta и TIE без Telegram-обменников: SEPA, Wise, SWIFT и пакет документов для extranjería.",
  seo_title: "Перевод рублей в Евро Испания 2026 — легально",
  seo_description:
    "RUB/UAH→EUR в Валенсию/Барселону 2026: SEPA, Wise, SWIFT, документы для extranjería и TIE. Почему чатовый обмен опасен для RU/BY релокантов.",
  quick_answer:
    "Для renta и TIE нужны евро на счёте с выпиской, а не наличные с курьера. Легальные пути: SEPA из EU, regulated EMI (Wise где доступно), SWIFT из ещё подключённого банка, зарплата/invoice. Telegram «обмен RUB→EUR» не даёт документов для Hacienda и extranjería.",
  body_sections: bodySections,
  body_paragraphs: flattenBodySections(bodySections),
  key_takeaways: [
    "Планируйте коридор до fianza — sanctions меняют доступность RU банков (soft).",
    "Сохраняйте confirmations на своё имя; titular = NIE/TIE.",
    "OK: для renta и TIE нужна выписка с понятным origin, не курьерский кэш.",
    "Серый обмен — отдельный канон; не смешивать с «медленным, но белым» SWIFT.",
  ],
  faq,
  official_links: [
    { title: "Banco de España", url: "https://www.bde.es/" },
    { title: "Agencia Tributaria", url: "https://www.agenciatributaria.gob.es/" },
    { title: "Reglamento (UE) 2018/1672 — efectivo", url: "https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32018R1672" },
  ],
  topic_tags: ["bank", "valencia", "spain"],
  hashtags: buildNoteHashtags({
    topicTags: ["bank", "valencia"],
    contentKind: "guide",
    extra: ["transfer", "rub", "sepa"],
  }),
  source_channel: "spain_granitsa+valenforum+spainchats",
  source_label: "editorial:spain-exchange-merge-rub-eur-2026",
  pillar_guide_slug: "vnj-ispaniya-2026",
};