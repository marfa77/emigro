/**
 * Spain satellite — crypto, cash-in, P2P and bank AML (Dec 2026 merge).
 */
import { flattenBodySections } from "@/lib/community-notes/editorial-quality";
import { buildNoteHashtags } from "@/lib/community-notes/hashtags";
import { BANK_IBAN_SLUG } from "@/lib/community-notes/guides/spain-bank-iban-nerezident";
import type { CommunityNoteFaq, ContentKind, NoteBodySection } from "@/lib/community-notes/types";

export const SPAIN_KRIPTO_P2P_SLUG = "kripto-nalichnye-p2p-banki-ispaniya-2026";

const bodySections: NoteBodySection[] = [
  {
    heading: "Nota Emigro (fact-check)",
    section_kind: "official",
    paragraphs: [
      "Слияние 11 дублей о крипте, P2P и блокировках банков. **OK** = SEPBLAC, Banco de España, MiCA (EU crypto regulation framework); **dropped** = «150% штраф», лимиты «500 € в банкомате» как универсальный закон.",
    ],
    bullets: [
      "OK: банки должны сообщать SEPBLAC о подозрительных операциях (Ley 10/2010 de PBC).",
      "OK: крипто-провайдеры в ЕС — лицензия/регистрация по MiCA (переходный период до полной применимости — сверяйте [ESMA MiCA](https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica)).",
      "Dropped: «автоблок после 500 € в ATM» — пороги internal fraud, не BOE.",
    ],
  },
  {
    heading: "P2P и курьеры: USDT, рубли, «пополнение карты»",
    section_kind: "practice",
    paragraphs: [
      "В 2026 в чатах Барселоны и Валенсии активны предложения P2P: купить USDT у анонима, отдать рубли «на Сбер» и получить EUR курьером или через cash-in в банкомате на чужую карту.",
      "Для банка это выглядит как смесь непрозрачного origin, third-party transfers и структурирование — типичный AML red flag.",
    ],
    bullets: [
      "Пополнение чужими деньгами и немедленный cash-out — высокий риск блокировки.",
      "P2P без KYC на нерегулируемой площадке не даёт paper trail для Hacienda.",
      "Криптобиржи без EU-регистрации — повышенный правовой риск.",
    ],
  },
  {
    heading: "SEPBLAC и банковский compliance",
    section_kind: "official",
    paragraphs: [
      "SEPBLAC (испанская FIUSU) координирует меры по отмыванию денег вместе с Banco de España. Кредитные организации обязаны знать клиента (KYC) и отслеживать нетипичные паттерны: внезапные крупные cash deposits, входящие от не связанных физлиц, частые conversion crypto→fiat без налоговой декларации.",
      "Регулятор **не запрещает** владеть криптоактивами, но требует прозрачности при конвертации в евро на счёте в Испании.",
    ],
    bullets: [
      "Банк может запросить origen de fondos и contratos — отвечайте письменно.",
      "TIE/NIE не «страхует» от PBC: наоборот, свежий резидент в зоне повышенного внимания.",
      "Blanqueo de capitales — уголовная плоскость; civil — заморозка счёта.",
    ],
  },
  {
    heading: "Легальный crypto→SEPA контур",
    section_kind: "practice",
    paragraphs: [
      "Если нужен крипто-трек: используйте провайдеров, зарегистрированных в ЕС по MiCA (или прежний национальный режим до полного MiCA), с KYC на ваше имя, вывод только на **ваш** IBAN.",
      "Сохраняйте PDF-выписки биржи и налоговые модели, если декларируете gains — к gestoría с вопросами о IRPF/IRNR.",
    ],
    bullets: [
      "Имя на бирже = имя на банковском счёте.",
      "Не принимать «чужие» SEPA с P2P-сделок на ваш счёт.",
      "Лимиты наличных при обналичивании — см. [наличные Ley 7/2012](/notes/nalichnye-ley-7-2012-ispaniya-2026).",
    ],
  },
  {
    heading: "После блокировки счёта (soft)",
    section_kind: "gap",
    paragraphs: [
      "В чатах пишут о месяцах переписки с compliance и traductor jurado. Официальных «60 дней» в BOE нет — сроки vary по entidad.",
      "Восстановление без origen документов часто невозможно; проще не создавать паттерн.",
    ],
    bullets: [
      "Запросите письменно причину блокировки (motivo).",
      "Подготовьте nóminas, sales contracts, tax returns, exchange statements.",
      "[Банк и IBAN](/notes/" + BANK_IBAN_SLUG + ") — профилактика до крупных сумм.",
    ],
  },
];

const faq: CommunityNoteFaq[] = [
  {
    q: "Можно ли покупать USDT на Binance и вывести на CaixaBank?",
    a: "Технически возможно при прохождении KYC биржи и если банк не блокирует контрагента. Риск — если средства выглядят как P2P-цепочка без декларации; сверяйте MiCA-статус платформы и налоги с gestoría.",
  },
  {
    q: "P2P на бирже безопаснее курьера?",
    a: "Юридически прозрачнее при KYC и выписке, но AML-риск на **вашем** счёте остаётся, если сделки выглядят как обналичивание без origin.",
  },
  {
    q: "Банк обязан принять крипто-вывод?",
    a: "Банк не обязан обслуживать каждого контрагента, но не может дискриминировать IBAN ЕС (art. 9 Reg. 260/2012). Отказ — письменно; основание часто AML, не «крипта запрещена».",
  },
  {
    q: "Нужно ли декларировать крипто в Испании?",
    a: "Есть обязанности по modelo 721/итоговому IRPF при определённых активах/приросте — уточняйте в Agencia Tributaria и у asesor; Emigro не налоговый совет.",
  },
  {
    q: "Где отдельно про Telegram-курьеров?",
    a: "Схемы «курьер + аноним» — в каноне [Telegram-обменники](/notes/telegram-serye-obmenniki-ispaniya-2026).",
  },
];

export const SPAIN_KRIPTO_P2P_GUIDE = {
  slug: SPAIN_KRIPTO_P2P_SLUG,
  category: "Финансы",
  content_kind: "guide" as ContentKind,
  title: "Крипта, P2P и банки в Испании: AML и блокировки 2026",
  excerpt:
    "USDT, P2P и cash-in на карту в Валенсии/Барселоне: SEPBLAC, KYC банков, MiCA и как не потерять счёт SEPA.",
  seo_title: "Крипта и P2P Испания 2026 — AML банки",
  seo_description:
    "Криптообмен и P2P в Испании 2026: SEPBLAC, блокировка CaixaBank/BBVA, MiCA, легальный вывод на свой IBAN. Для RU/BY в Valencia и Barcelona, SEPA.",
  quick_answer:
    "Обмен USDT/рублей через P2P и пополнение испанской карты «чужими» переводами в 2026 запускают AML-проверку: SEPBLAC и банки отслеживают нетипичные cash и third-party transfers. Крипта легальна с прозрачным KYC и выводом на свой счёт; курьеры и чатовые схемы — нет. MiCA задаёт рамку для crypto-провайдеров в ЕС.",
  body_sections: bodySections,
  body_paragraphs: flattenBodySections(bodySections),
  key_takeaways: [
    "OK: PBC/AML через SEPBLAC + банковский KYC.",
    "OK: вывод crypto→**свой** IBAN с EU-регистрированного провайдера — базовый легальный контур.",
    "Действие: имя на бирже совпадает с titular банковского счёта.",
    "Dropped: фиксированные пороги ATM 500 € и штраф 150% из доноров без BOE.",
  ],
  faq,
  official_links: [
    { title: "SEPBLAC", url: "https://www.sepblac.es/" },
    { title: "Banco de España", url: "https://www.bde.es/" },
    { title: "ESMA — MiCA", url: "https://www.esma.europa.eu/esmas-activities/digital-finance-and-innovation/markets-crypto-assets-regulation-mica" },
    { title: "Ley 10/2010 (BOE)", url: "https://www.boe.es/buscar/doc.php?id=BOE-A-2010-6265" },
  ],
  topic_tags: ["bank", "valencia", "spain"],
  hashtags: buildNoteHashtags({
    topicTags: ["bank", "valencia"],
    contentKind: "guide",
    extra: ["crypto", "p2p", "sepblac"],
  }),
  source_channel: "spain_granitsa+valenforum+spainchats",
  source_label: "editorial:spain-exchange-merge-crypto-2026",
  pillar_guide_slug: "vnj-ispaniya-2026",
};