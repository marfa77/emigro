/**
 * Spain satellite — consolidated Telegram / grey exchanger risks (Dec 2026).
 */
import { flattenBodySections } from "@/lib/community-notes/editorial-quality";
import { buildNoteHashtags } from "@/lib/community-notes/hashtags";
import { BANK_IBAN_SLUG } from "@/lib/community-notes/guides/spain-bank-iban-nerezident";
import type { CommunityNoteFaq, ContentKind, NoteBodySection } from "@/lib/community-notes/types";

export const SPAIN_TELEGRAM_OBMEN_SLUG = "telegram-serye-obmenniki-ispaniya-2026";

const bodySections: NoteBodySection[] = [
  {
    heading: "Nota Emigro (fact-check)",
    section_kind: "official",
    paragraphs: [
      "Слияние 15 дублей о «обменниках» в Telegram (декабрь 2026). **OK** = Banco de España (надзор кредитных организаций), SEPBLAC (AML); **soft** = истории из @spain_granitsa / @valenforum; **fixed** = убраны неподтверждённые штрафы и сроки блокировок.",
    ],
    bullets: [
      "OK: обмен валют для публики — деятельность под надзором Banco de España; «серые» курьеры не заменяют лицензию ([BDE](https://www.bde.es/)).",
      "OK: банки обязаны мониторить подозрительные операции (PBC/AML) — SEPBLAC ([sepblac.es](https://www.sepblac.es/)).",
      "Dropped: «штраф до 25%» / «заморозка ровно 60 дней» — в донорах без первичного источника.",
    ],
  },
  {
    heading: "Что происходит в чатах Валенсии и Барселоны",
    section_kind: "practice",
    paragraphs: [
      "С начала 2026 года в русскоязычных Telegram-чатах релокантов (Валенсия, Барселона, Costa Blanca) снова плотная реклама «проверенных» обменников: RUB/UAH/USDT → наличные EUR, доставка курьером, «пополнение любой карты без вопросов».",
      "Обещают выгодный курс, отсутствие комиссии и анонимность — особенно для паспортов RU/BY, чьи карты плохо работают в ЕС. За удобством скрывается нерегулируемый оборот: вы не знаете контрагента, нет договора, нет исписимой жалобы в Banco de España.",
    ],
    bullets: [
      "Типичная схема: перевод на карту/кошелёк → встреча с курьером или «точка» без вывески.",
      "В чатах периодически всплывают истории «исчез после перевода» — доказать сложно, деньги не вернуть через банк.",
      "Реклама часто маскируется под «помощь соотечественнику», не как финансовая услуга.",
    ],
  },
  {
    heading: "Почему это не «обменник», а серый рынок",
    section_kind: "official",
    paragraphs: [
      "В Испании профессиональный обмен валют и платёжные услуги для клиентов выполняют учреждения под надзором Banco de España с требованиями AML/KYC. Частное лицо или анонимный Telegram-бот эти правила не закрывает.",
      "Деньги, полученные таким путём, не сопровождаются банковской выпиской с понятным origin. Для extranjería и Hacienda прозрачность важнее «выгодного курса сегодня».",
    ],
    bullets: [
      "Нет лицензии → нет защиты потребителя как у clientе bancario.",
      "Нельзя приложить к TIE/No Lucrativa документ, подтверждающий legal origin средств.",
      "Смешение схем (крипта + наличные + чужие карты) повышает AML-риск.",
    ],
  },
  {
    heading: "Риски для релоканта: деньги, банк, ВНЖ",
    section_kind: "gap",
    paragraphs: [
      "Потеря перевода — только один сценарий. Гораздо чаще проблема начинается при попытке положить наличные на испанский счёт, оплатить fianza переводом или показать «подушку» при продлении autorización.",
      "CaixaBank, BBVA, Santander и Sabadell усиливают compliance для новых TIE/NIE. Нетипичные входящие переводы, пополнения через третьих лиц и крупные cash deposits без origen de fondos запускают блокировку до выяснения — сроки зависят от банка (soft, не фиксируем в днях).",
    ],
    bullets: [
      "Скриншот переписки с «обменником» редко принимают как justificante в compliance.",
      "Для teletrabajo/DNV и No Lucrativa нужна прослеживаемая финансовая история, не «мешок наличных».",
      "См. также канон по крипте/P2P и по наличным лимитам — ссылки в конце.",
    ],
  },
  {
    heading: "Что делать вместо чатового обмена",
    section_kind: "practice",
    paragraphs: [
      "Срочные евро на первые дни лучше планировать до перелёта: легальный перевод, карта SEPA с прозрачными поступлениями, наличные с декларацией на границе при необходимости (см. [Ley 7/2012 / Reg. 2018/1672](/notes/nalichnye-ley-7-2012-ispaniya-2026)).",
      "Если уже потерялись в схеме — не вносите «серый» кэш крупными пакетами на счёт; консультируйтесь с gestoría/asesor **до** крупных операций.",
    ],
    bullets: [
      "Игнорировать анонимные «курьеры» и пополнение карты третьим лицом.",
      "Вести выписки по легальным каналам (Wise, SWIFT где доступен, зарплата EU) — см. [перевод RUB→EUR](/notes/perevod-rub-eur-legal-ispaniya-2026).",
      "Открыть/сохранить счёт SEPA — [банк и IBAN](/notes/" + BANK_IBAN_SLUG + ").",
    ],
  },
];

const faq: CommunityNoteFaq[] = [
  {
    q: "Можно ли «просто потратить наличные с курьера» без банка?",
    a: "Мелкий розничный кэш в магазине — да. Проблема начинается при fianza, renta, SS, Hacienda и крупных депозитах без документов.",
  },
  {
    q: "Есть ли «белый список» Telegram-обменников?",
    a: "Нет. Banco de España не ведёт список частных курьеров в чатах. Доверяйте только regulated entidades.",
  },
  {
    q: "Что если уже перевёл обменнику?",
    a: "Не повторять; не заводить непрозрачные суммы на ES счёт; при крупной сумме — юрист/gestoría. Полиции обычно нечего доказать без контракта.",
  },
  {
    q: "Связано ли это с криптой?",
    a: "Часто рекламируют USDT в тех же чатах — риски AML описаны в отдельном каноне по крипте/P2P и банкам.",
  },
  {
    q: "Где жаловаться на мошенника в чате?",
    a: "На мошенничество — Policía / denuncia; на незаконную финдеятельность — не «чат-админ», а официальные каналы Banco de España / SEPBLAC по сути деятельности.",
  },
];

export const SPAIN_TELEGRAM_OBMEN_GUIDE = {
  slug: SPAIN_TELEGRAM_OBMEN_SLUG,
  category: "Финансы",
  content_kind: "guide" as ContentKind,
  title: "Telegram-обменники в Испании: риски серого рынка 2026",
  excerpt:
    "«Проверенные» обмены RUB/USDT→EUR в чатах Валенсии и Барселоны: мошенничество, отсутствие лицензии и угроза банковскому счёту.",
  seo_title: "Telegram-обменники Испания 2026 — риски",
  seo_description:
    "Серые обменники в Telegram (Валенсия, Барселона) 2026: нет лицензии Banco de España, AML SEPBLAC, блокировка счёта. Альтернативы для RU/BY релокантов.",
  quick_answer:
    "Обмен рублей или USDT на наличные евро через Telegram в Валенсии/Барселоне — не лицензированная услуга: деньги можно потерять, а прозрачность счёта — для TIE и Hacienda. Banco de España надзирает легальный обмен; SEPBLAC требует AML у банков. Легальные переводы и счёт SEPA важнее «выгодного курса в чате».",
  body_sections: bodySections,
  body_paragraphs: flattenBodySections(bodySections),
  key_takeaways: [
    "OK: валютный/платёжный сервис для публики — под надзором Banco de España; Telegram-курьер не заменяет.",
    "OK: SEPBLAC требует AML у банков — нет «белого списка» частных курьеров в чатах.",
    "Soft: истории блокировок счёта после непрозрачных поступлений — типичны в @spain_granitsa, сроки у каждого банка свои.",
    "Действие: не пополнять ES карту через третьих лиц; готовить легальный перевод до релокации.",
  ],
  faq,
  official_links: [
    { title: "Banco de España", url: "https://www.bde.es/" },
    { title: "SEPBLAC", url: "https://www.sepblac.es/" },
    { title: "Agencia Tributaria", url: "https://www.agenciatributaria.gob.es/" },
  ],
  topic_tags: ["bank", "valencia", "spain"],
  hashtags: buildNoteHashtags({
    topicTags: ["bank", "valencia"],
    contentKind: "guide",
    extra: ["telegram", "obmen", "finanzas"],
  }),
  source_channel: "spain_granitsa+valenforum+spainchats",
  source_label: "editorial:spain-exchange-merge-telegram-2026",
  pillar_guide_slug: "vnj-ispaniya-2026",
};