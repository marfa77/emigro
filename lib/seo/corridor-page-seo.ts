import { withPeriod } from "@/lib/text/sentence";
import {
  EMIGRO_PORTUGAL_D7_D8_SERVICE_FAQ_ANSWER,
  EMIGRO_PORTUGAL_D7_D8_SERVICE_FAQ_QUESTION,
} from "@/lib/emigro/portugal-d7-d8-service-answer-en";
import type { Metadata } from "next";
import type { Corridor, DigestItem, ProgramDetail } from "@/lib/types";
import type { NewsTopicConfig } from "@/lib/news/topics";
import { countryCardImage, countryOgImage } from "@/lib/brand/country-accents";
import { fitMetaDescription, fitSeoTitlePart, hreflangAlternates, pageMetadata, pageUrl } from "@/lib/seo";
import { getLongTailByProgramSlug } from "@/lib/seo/query-longtail";
import { EMIGRO_PUBLISHER, emigroAuthorOrg, schemaImage } from "@/lib/seo/schema";
import { stripInlineMarkdown } from "@/lib/markdown/inline";
import { ruCountryDative, ruCountryGenitive, ruCountryIn, ruCountryTo } from "@/lib/ru-country-cases";
import {
  DENMARK_WORK_BADGE,
  PAY_LIMIT_QUICK_LEAD,
  isDenmarkEmploymentSlug,
} from "@/lib/corridor/denmark-siri";

const SCHEMA_DATE_FALLBACK = "2026-06-01T00:00:00.000Z";

/** Latest verification date from source/digest fields; deterministic fallback when absent. */
export function latestVerifiedIso(dates: (string | null | undefined)[]): string {
  const valid = dates.filter((d): d is string => Boolean(d)).sort();
  const latest = valid.at(-1);
  if (!latest) return SCHEMA_DATE_FALLBACK;
  const parsed = new Date(latest);
  return Number.isNaN(parsed.getTime()) ? SCHEMA_DATE_FALLBACK : parsed.toISOString();
}

export function corridorDigestLastModified(corridor: Corridor): string {
  return latestVerifiedIso(corridor.digest.map((item) => item.last_verified));
}

export function programLastModified(program: ProgramDetail): string {
  return latestVerifiedIso(program.sources.map((source) => source.last_verified));
}

export function verifiedDateToLastModified(iso: string): Date | undefined {
  if (iso === SCHEMA_DATE_FALLBACK) return undefined;
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export type FaqItem = { question: string; answer: string };

const PASSPORT_LABELS: Record<string, string> = {
  RU: "Россия",
  BY: "Беларусь",
  UA: "Украина",
  KZ: "Казахстан",
};

const PROGRAM_TYPE_LABELS: Record<string, string> = {
  LABOR: "работа / удалёнка",
  CAPITAL: "капитал / пассивный доход",
  BOND: "семья / воссоединение",
  STUDY: "учёба / студенческая виза",
};

const PASSPORT_STATUS_LABELS: Record<string, string> = {
  eligible: "подача доступна",
  partial: "зависит от консульства подачи",
  ineligible: "маршрут недоступен",
};

function fitDescription(text: string, min = 120, max = 160): string {
  return fitMetaDescription(text, min, max);
}

function fitTitle(text: string, max = 52): string {
  return fitSeoTitlePart(text, max);
}

function programTypeLabel(type: string, slug?: string): string {
  if (slug && isDenmarkEmploymentSlug(slug)) return DENMARK_WORK_BADGE;
  return PROGRAM_TYPE_LABELS[type] ?? type.toLowerCase();
}

function passportLabel(iso2: string): string {
  return PASSPORT_LABELS[iso2] ?? iso2;
}

export function keyRequirement(program: ProgramDetail): string | null {
  const income = program.requirements.find((r) =>
    /доход|средств|зарплат|income|salary/i.test(r.label_ru)
  );
  return income?.value_text ?? income?.label_ru ?? program.requirements[0]?.value_text ?? null;
}

export function timelineSummary(program: ProgramDetail): string | null {
  if (program.timeline.length === 0) return null;
  if (isDenmarkEmploymentSlug(program.slug)) {
    return program.timeline
      .map((step) => (step.duration_text ? `${step.title_ru}: ${step.duration_text}` : step.title_ru))
      .join(" → ");
  }
  const parts = program.timeline
    .map((s) => s.duration_text)
    .filter(Boolean)
    .slice(0, 3);
  return parts.length > 0 ? parts.join(" → ") : program.timeline.map((s) => s.title_ru).join(" → ");
}

function passportSummary(program: ProgramDetail): string {
  if (program.passportEligibility.length === 0) {
    return "Подача зависит от паспорта и юрисдикции консульства; официальные требования программы сверяются с источниками на странице.";
  }
  const statuses = program.passportEligibility
    .map((p) => `${passportLabel(p.passport_iso2)}: ${PASSPORT_STATUS_LABELS[p.status] ?? p.status}`)
    .join("; ");
  const lastVerified = program.sources
    .map((source) => source.last_verified)
    .filter(Boolean)
    .sort()
    .at(-1);
  const verification = lastVerified
    ? ` Проверено по официальным требованиям: ${lastVerified}; консульская юрисдикция остаётся операционным ограничением.`
    : " Проверено по официальным требованиям программы; консульская юрисдикция остаётся операционным ограничением.";
  const denmark =
    isDenmarkEmploymentSlug(program.slug)
      ? " Заявление в SIRI, биометрия, консульство по месту законного проживания и въезд проверяют отдельно."
      : "";
  return `${statuses}.${verification}${denmark}`;
}

export function programPagePath(topic: NewsTopicConfig, programSlug: string): string {
  return `${topic.sitePaths!.landing}/programs/${programSlug}`;
}

export function digestPagePath(topic: NewsTopicConfig): string {
  return topic.sitePaths!.guide!;
}

export function buildProgramQuickAnswer(program: ProgramDetail, topic: NewsTopicConfig): string {
  if (program.slug === "cyprus-family-reunification") {
    return [
      "Воссоединение семьи на Кипре (Migration Department): присоединение к супругу, ребёнку или другому иждивенцу, когда спонсор уже имеет легальный residence permit. Подача в CRMD (Никосия); нужны документы о родстве, страховка, подтверждение жилья и содержания спонсора.",
      "Кипрский ВНЖ не равен безвизовому Шенгену — для поездок по ЕС нужна отдельная шенгенская виза.",
      "Подробный чек-лист и ссылки — в блоке «Воссоединение семьи» на этой странице; сверяйте gov.cy/mip-md.",
    ].join(" ");
  }
  if (program.slug === "norway-family-reunification") {
    return [
      "Воссоединение семьи в Норвегии (UDI family immigration): присоединение к супругу, партнёру, ребёнку или другому родственнику, который уже легально живёт в Норвегии. Категория заявителя и страна паспорта определяют, нужен residence permit или схема регистрации.",
      "Пороги содержания, жильё и основания родства берутся из правил UDI по конкретному типу семьи — сверяйте страницу family immigration на udi.no.",
      "Для сравнения с Данией и Швецией — гайд «ВНЖ Скандинавия 2026» и подбор маршрута по Норвегии на Emigro.",
    ].join(" ");
  }
  if (isDenmarkEmploymentSlug(program.slug)) {
    const lead =
      program.slug === "denmark-work-permit"
        ? "Denmark work permit при оффере датского работодателя: Pay Limit Scheme — зарплата не ниже DKK 552 000 в 2026 году и DKK 571 000 с 1 января 2027 года (SIRI). Тот же маршрут возможен как Fast-track scheme у сертифицированного работодателя; при нижнем пороге — Supplementary Pay Limit; при должности в списке дефицита — Positive List."
        : program.summary_ru;
    const siblings =
      program.slug === "denmark-work-permit"
        ? "Fast-track, Supplementary Pay Limit (DKK 446 000, с 2027 года 462 000) и Positive List — отдельные схемы SIRI; удалённая работа на иностранную компанию их не открывает."
        : "Pay Limit (DKK 552 000, с 2027 года 571 000), Supplementary Pay Limit, Positive List и Fast-track — разные схемы SIRI.";
    return [
      lead,
      "Для паспортов RU, BY, UA и KZ заявление в SIRI, биометрия, консульство по месту законного проживания и въезд — отдельные шаги.",
      siblings,
      "Оффер работодателя проверяется отдельно: зарплата, должность и тип контракта.",
    ].join(" ");
  }
  const threshold = keyRequirement(program);
  const type = programTypeLabel(program.program_type, program.slug);
  const parts = [
    `${program.title_ru} — маршрут ВНЖ ${ruCountryTo(topic.countryRu)} для русскоязычных с паспортами RU/BY/UA/KZ (${type}).`,
    threshold ? withPeriod(`Ключевой порог: ${threshold}`) : program.summary_ru,
  ];
  return parts.join(" ");
}

export function buildProgramFaq(program: ProgramDetail, topic: NewsTopicConfig): FaqItem[] {
  const threshold = keyRequirement(program);
  const timeline = timelineSummary(program);
  const costs = program.costs
    .slice(0, 3)
    .map((c) => `${c.label_ru}: ${c.amount_text ?? (c.amount_eur ? `€${c.amount_eur}` : "уточняйте")}`)
    .join("; ");

  const employmentRule = program.requirements.find((r) =>
    /работ|employment|трудов|удалён/i.test(r.label_ru)
  );

  const items: FaqItem[] = [
    {
      question: `Кому подходит ${program.title_ru}?`,
      answer: `${program.summary_ru} Программа относится к типу «${programTypeLabel(program.program_type, program.slug)}» в коридоре ${topic.countryRu}.`,
    },
    {
      question:
        program.slug === "germany-eu-blue-card"
          ? `Какой финансовый порог для ${ruCountryGenitive(topic.countryRu)} в 2026 и 2027 году?`
          : `Какой финансовый порог для ${ruCountryGenitive(topic.countryRu)} в 2026?`,
      answer: threshold
        ? `${withPeriod(threshold)} ${program.slug === "germany-eu-blue-card" ? "Источник: BMI, Bundesanzeiger от 22.12.2026 (BAnz AT 22.12.2026 B2); проверено 31.12.2026." : "Точные расчёты зависят от состава семьи и требований консульства — сверяйте с официальными источниками на странице."}`
        : `Смотрите блок «Требования» и официальные источники — пороги обновляются индексами и правилами ${ruCountryGenitive(topic.countryRu)}.`,
    },
    {
      question: `Сколько занимает оформление ВНЖ по этой программе?`,
      answer: timeline
        ? isDenmarkEmploymentSlug(program.slug)
          ? `${withPeriod(timeline)} Это сроки решения SIRI и отдельные шаги после него. Подготовка досье зависит от кейса. Биометрия, виза и карта в срок рассмотрения SIRI не входят.`
          : `Типичные этапы: ${withPeriod(timeline)} Сроки консульства и выдачи карты резидента добавляют 1–6 месяцев.`
        : `Срок зависит от подготовки досье и очереди консульства; закладывайте от 3 до 9 месяцев на первичный маршрут.`,
    },
    {
      question: `С какими паспортами можно подавать?`,
      answer: passportSummary(program),
    },
    {
      question: isDenmarkEmploymentSlug(program.slug)
        ? "Это виза для удалённой работы на иностранную компанию?"
        : employmentRule
          ? `Можно ли работать или удалённо по этому маршруту?`
          : `Какие ограничения по деятельности ${ruCountryIn(topic.countryRu)}?`,
      answer: employmentRule?.value_text
        ? `${employmentRule.label_ru}: ${employmentRule.value_text}`
        : `Смотрите требования программы и официальные источники — ограничения по работе различаются по типу ВНЖ.`,
    },
    {
      question: `Какие расходы заложить на старт?`,
      answer: costs || `Смотрите блок «Ориентировочные расходы» — консульские сборы, страховка и продления зависят от семьи.`,
    },
  ];

  if (program.slug === "denmark-work-permit") {
    const denmarkFaqs: FaqItem[] = [
      {
        question: "What is the Denmark Fast-track scheme (work permit)?",
        answer:
          "Fast-track scheme — маршрут SIRI для датских работодателей, сертифицированных SIRI: заявление обычно подаёт работодатель. Pay limit track требует годовую зарплату не ниже DKK 552 000 (571 000 с 2027 года), как Pay Limit Scheme; supplementary pay limit track — от DKK 446 000 (462 000 с 2027 года). Обычное рассмотрение pay limit track — 1 месяц, до 2 месяцев; supplementary track — обычно 2 месяца, до 4. Сбор DKK 6 810. Карточка Fast-track на Emigro.",
      },
      {
        question: "Pay Limit Scheme vs Positive List — какой Denmark work permit?",
        answer:
          "Pay Limit Scheme — отдельная схема при зарплате от DKK 552 000 (571 000 с 2027 года) без списка профессий. Positive List — отдельные списки SIRI для высшего образования и skilled work: порог Pay Limit не нужен, но должность должна быть в актуальном списке и соответствовать правилам схемы. Supplementary Pay Limit (DKK 446 000, с 2027 года 462 000) — третья зарплатная схема с дополнительными условиями.",
      },
    ];
    const fastTrack: FaqItem = {
      question: "Что такое Fast-track scheme в Дании?",
      answer:
        "Fast-track — схема SIRI для работодателей, сертифицированных SIRI: заявление обычно подаёт работодатель. Pay limit track требует годовую зарплату не ниже DKK 552 000 (571 000 с 2027 года), как в Pay Limit Scheme; supplementary pay limit track — от DKK 446 000 (462 000 с 2027 года). Обычное рассмотрение pay limit track — 1 месяц, до 2 месяцев при запросе дополнительных сведений; supplementary track — обычно 2 месяца, до 4. Сбор DKK 6 810. Отдельная карточка Fast-track на Emigro.",
    };
    return [...denmarkFaqs, fastTrack, ...items].slice(0, 7);
  }

  if (program.slug === "cyprus-family-reunification") {
    const cyprusFamily: FaqItem[] = [
      {
        question: "Кто может подать на воссоединение семьи на Кипре?",
        answer:
          "Иждивенцы (супруг, дети и другие категории по правилам CRMD), когда спонсор легально проживает на Кипре. Точные категории родства — на портале Migration Department (gov.cy/mip-md).",
      },
      {
        question: "Какие документы нужны для воссоединения семьи на Кипре?",
        answer:
          "Паспорт, документ о родстве, справка о несудимости, медстраховка, подтверждение легального статуса спонсора и жилья. Списки различаются по категории — сверяйте CRMD до подачи.",
      },
      {
        question: "Это тот же маршрут, что Digital Nomad или Category F?",
        answer:
          "Нет. Family reunification — отдельная программа для иждивенцев резидента. Digital Nomad и Category F оформляют самого заявителя, а не присоединение к уже живущему родственнику.",
      },
      {
        question: "Даёт ли кипрский ВНЖ через семью право ездить в Шенген?",
        answer:
          "Нет. Кипрский residence permit не заменяет шенгенскую визу — для поездок по Шенгену нужна отдельная виза, если это требуется вашему паспорту.",
      },
    ];
    return [...cyprusFamily, ...items].slice(0, 8);
  }

  if (program.slug === "norway-family-reunification") {
    const familyFaq: FaqItem[] = [
      {
        question: "Кто может подать на воссоединение семьи в Норвегии?",
        answer:
          "UDI описывает family immigration для супруга/партнёра, ребёнка, родителей, помолвленных, приёмных детей и полнородных братьев/сестёр при законном пребывании спонсора в Норвегии. Категория родства и паспорт заявителя определяют permit или registration scheme.",
      },
      {
        question: "Это тот же маршрут, что рабочий Skilled Worker?",
        answer:
          "Нет. Family immigration — отдельный трек UDI с правилами содержания, жилья и оснований. Skilled Worker требует оффер норвежского работодателя и зарплатных порогов UDI.",
      },
    ];
    return [...familyFaq, ...items].slice(0, 7);
  }

  if (program.slug === "portugal-d8-digital-nomad") {
    const d8Extras: FaqItem[] = [
      {
        question: EMIGRO_PORTUGAL_D7_D8_SERVICE_FAQ_QUESTION,
        answer: EMIGRO_PORTUGAL_D7_D8_SERVICE_FAQ_ANSWER,
      },
      {
        question: "Какой доход нужен для D8 в 2026?",
        answer:
          "Средний ежемесячный доход за последние 3 месяца не ниже 4× RMMG. RMMG 2026 = €920 (Decreto-Lei 139/2025) → минимум €3 680/мес (Decreto Regulamentar 84/2007, art. 31.º-A, в ред. DR 4/2022).",
      },
      {
        question: "Считается ли доход до или после налогов?",
        answer:
          "В опубликованных текстах MNE и Diário da República не указано, gross или net. Уточняйте в консульстве подачи по чек-листу на vistos.mne.gov.pt.",
      },
      {
        question: "Можно ли оформить D8 с семьёй?",
        answer:
          "Члены семьи подтверждают средства по шкале Portaria 1563/2007: +50% = €460 на второго взрослого, +30% = €276 на ребёнка. Тексты не уточняют, суммируются ли доли с 4× €920 — сверьте с консульством.",
      },
    ];
    return [...d8Extras, ...items].slice(0, 8);
  }

  if (program.slug === "portugal-d7-passive-income") {
    const d7Savings: FaqItem = {
      question: "Сколько сбережений нужно для D7?",
      answer:
        "Отдельной нормы «сбережений» нет: средства должны покрывать ≥12 месяцев (Portaria 1563/2007, art. 5.º(6)). Ориентир для одного взрослого: 12× €920 = €11 040 при RMMG 2026 (Decreto-Lei 139/2025).",
    };
    return [d7Savings, ...items].slice(0, 7);
  }

  return items.slice(0, 6);
}

export function buildProgramLlmFacts(program: ProgramDetail, topic: NewsTopicConfig): string[] {
  const facts = [
    `Программа: ${program.title_ru} (${topic.countryRu}, 2026).`,
    `Тип маршрута: ${programTypeLabel(program.program_type, program.slug)}.`,
    program.summary_ru,
    keyRequirement(program) ? `Порог: ${keyRequirement(program)}.` : null,
    timelineSummary(program) ? `Этапы: ${timelineSummary(program)}.` : null,
    program.sources.length > 0
      ? `Официальные источники: ${program.sources
          .slice(0, 3)
          .map((s) => s.label_ru ?? s.source_url)
          .join(", ")}.`
      : null,
    `Паспорта: ${passportSummary(program)}`,
    `На Emigro есть подбор маршрута ${ruCountryTo(topic.countryRu)} и общий подбор по всем странам.`,
  ];
  return facts.filter((f): f is string => Boolean(f));
}

export function buildProgramAiDescription(program: ProgramDetail, topic: NewsTopicConfig): string {
  return [
    buildProgramQuickAnswer(program, topic),
    "Emigro сопоставляет паспорт, доход, семью и сроки с программами ВНЖ без обещания гарантированного статуса.",
  ].join(" ");
}

function buildProgramDescriptionFallback(program: ProgramDetail, topic: NewsTopicConfig): string {
  const threshold = keyRequirement(program);
  const timeline = timelineSummary(program);
  const parts = [program.summary_ru];
  if (threshold) parts.push(`Ключевой порог: ${threshold}.`);
  if (timeline) parts.push(`Ориентир по срокам: ${timeline}.`);
  parts.push(`Официальные источники на странице; подбор маршрута ${ruCountryTo(topic.countryRu)} для паспортов RU/BY/UA/KZ.`);
  return parts.join(" ");
}

export function buildProgramMetadata(
  program: ProgramDetail,
  topic: NewsTopicConfig
): Metadata {
  const path = programPagePath(topic, program.slug);
  const longTail = getLongTailByProgramSlug(program.slug);
  const seoTitle = longTail?.seoTitle ?? fitTitle(`${program.title_ru} — ВНЖ ${topic.countryRu} 2026`);
  const description = fitDescription(
    longTail?.seoDescription ?? buildProgramDescriptionFallback(program, topic),
  );
  const keywords = [
    `ВНЖ ${topic.countryRu}`,
    program.title_ru,
    programTypeLabel(program.program_type, program.slug),
    "русскоязычные",
    "паспорт RU",
    "релокация 2026",
    ...(longTail?.queries ?? []),
    ...(topic.seoTags ?? []).slice(0, 3),
  ];

  const base = pageMetadata({
    title: seoTitle,
    description,
    path,
    ogImage: countryOgImage(topic.urlSegment),
    ogImageAlt: `${topic.countryRu}: ${program.title_ru}`,
  });
  return {
    ...base,
    keywords,
    alternates: hreflangAlternates(path, topic.urlSegment),
  };
}

function findDigestItem(digest: DigestItem[], ...categories: string[]): DigestItem | undefined {
  return digest.find((item) => categories.includes(item.category.toLowerCase()));
}

export function buildDigestQuickAnswer(topic: NewsTopicConfig, corridor: Corridor): string {
  const citizenship = findDigestItem(corridor.digest, "citizenship", "timeline");
  const programs = corridor.programs.map((p) => p.title_ru).slice(0, 3).join(", ");
  return [
    `Справочник Emigro по коридору ${topic.countryRu}: проверенные факты о ВНЖ, гражданстве, языке и административных шагах для русскоязычных (RU/BY/UA/KZ).`,
    citizenship ? stripInlineMarkdown(citizenship.body_ru.split("\n")[0]) : topic.focusHintRu,
    programs ? `Программы коридора: ${programs}.` : null,
    "Актуальные изменения законов — в еженедельных новостях Emigro; подбор маршрута — в квизе на сайте.",
  ]
    .filter(Boolean)
    .join(" ");
}

export function buildDigestFaq(topic: NewsTopicConfig, corridor: Corridor): FaqItem[] {
  const citizenship = findDigestItem(corridor.digest, "citizenship", "timeline");
  const language = findDigestItem(corridor.digest, "exam", "language", "citizenship");
  const practical = findDigestItem(corridor.digest, "practical");
  const tax = findDigestItem(corridor.digest, "tax", "taxes");
  const programList =
    corridor.programs.length > 0
      ? corridor.programs.map((p) => p.title_ru).join(", ")
      : `программы коридора ${topic.countryRu} в разработке`;

  return [
    {
      question: `Сколько лет до гражданства ${ruCountryGenitive(topic.countryRu)} в 2026?`,
      answer:
        citizenship?.body_ru ??
        `Срок натурализации зависит от типа ВНЖ и интеграции; смотрите разделы справочника и официальные источники ${ruCountryGenitive(topic.countryRu)}.`,
    },
    {
      question: `Какой язык нужен для ВНЖ и гражданства ${ruCountryIn(topic.countryRu)}?`,
      answer:
        language?.body_ru ??
        `Требования к языку различаются по этапу (ВНЖ vs гражданство); проверьте экзамены и уровли в справочнике и на сайтах миграционных служб.`,
    },
    {
      question: `Какие налоги учитывать при релокации ${ruCountryTo(topic.countryRu)}?`,
      answer:
        tax?.body_ru ??
        `Налоговый режим зависит от статуса резидента, источника дохода и договоров об избежании двойного налогообложения — это не юридическая консультация, сверяйте с консультантом.`,
    },
    {
      question: `Какие программы ВНЖ есть в коридоре ${topic.countryRu}?`,
      answer: `${programList}. Детальные требования, пороги и источники — на страницах программ и в подборе маршрута.`,
    },
    {
      question: `Как отслеживать изменения миграционного законодательства ${ruCountryGenitive(topic.countryRu)}?`,
      answer:
        practical?.body_ru ??
        `Подпишитесь на еженедельный дайджест Emigro по ${ruCountryDative(topic.countryRu)} и сверяйте решения с официальными публикациями (BOE, MFA, миграционные порталы).`,
    },
    {
      question: `Чем справочник отличается от новостей Emigro?`,
      answer:
        "Справочник — статический intelligence-слой с проверенными фактами и сроками; новости — еженедельные изменения законов и практики консульств с источниками.",
    },
  ];
}

export function buildDigestLlmFacts(topic: NewsTopicConfig, corridor: Corridor): string[] {
  return [
    `Справочник коридора Emigro: ${topic.countryRu} (2026).`,
    topic.focusHintRu,
    `Аудитория: ${corridor.audience_description_ru}`,
    corridor.programs.length > 0
      ? `Программы: ${corridor.programs.map((p) => p.title_ru).join("; ")}.`
      : null,
    ...corridor.digest.slice(0, 5).map(
      (item) =>
        `${item.title_ru}: ${stripInlineMarkdown(item.body_ru).replace(/\s+/g, " ").slice(0, 200)}`,
    ),
    "На Emigro есть подбор маршрута ВНЖ — общий по всем странам и по каждой стране отдельно.",
  ].filter((f): f is string => Boolean(f));
}

export function buildDigestAiDescription(topic: NewsTopicConfig, corridor: Corridor): string {
  return [
    buildDigestQuickAnswer(topic, corridor),
    "Emigro объединяет справочник, программы ВНЖ, подбор маршрута и еженедельные новости для русскоязычных релокантов.",
  ].join(" ");
}

export function buildDigestMetadata(topic: NewsTopicConfig): Metadata {
  const path = digestPagePath(topic);
  const seoTitle = fitTitle(`Справочник ВНЖ ${topic.countryRu} — факты 2026`);
  const description = fitDescription(
    `Проверенные факты по ВНЖ, гражданству, языку и срокам ${ruCountryIn(topic.countryRu)} для паспортов RU/BY/UA/KZ. Программы, подбор маршрута и еженедельные новости Emigro.`
  );
  const keywords = [
    `ВНЖ ${topic.countryRu}`,
    `справочник ${topic.countryRu}`,
    "гражданство",
    "релокация 2026",
    "русскоязычные",
    ...(topic.seoTags ?? []).slice(0, 4),
  ];

  const base = pageMetadata({
    title: seoTitle,
    description,
    path,
    ogImage: countryOgImage(topic.urlSegment),
    ogImageAlt: `Справочник ВНЖ ${topic.countryRu} — Emigro`,
  });
  return {
    ...base,
    keywords,
    alternates: hreflangAlternates(path, topic.urlSegment),
  };
}

export function buildBreadcrumbSchema(
  items: { name: string; item?: string }[]
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      ...(entry.item ? { item: entry.item } : {}),
    })),
  };
}

/** Matches visible `CorridorBreadcrumb`: hub → country → current page (≤3 items for Yandex). */
export function buildCorridorBreadcrumbSchema(
  topic: Pick<NewsTopicConfig, "countryRu" | "urlSegment"> & {
    sitePaths?: NewsTopicConfig["sitePaths"];
  },
  currentLabel: string,
  currentUrl?: string
): Record<string, unknown> {
  const landingPath = topic.sitePaths?.landing ?? `/ru/${topic.urlSegment}`;
  const items: { name: string; item?: string }[] = [
    { name: "Все направления", item: pageUrl("/ru") },
    { name: topic.countryRu, item: pageUrl(landingPath) },
  ];
  if (currentUrl) {
    items.push({ name: currentLabel, item: currentUrl });
  } else {
    items.push({ name: currentLabel });
  }
  return buildBreadcrumbSchema(items);
}

/** Hub section pages: section index → current (no homepage label — Yandex skips it). */
export function buildHubBreadcrumbSchema(
  sectionLabel: string,
  sectionPath: string,
  currentLabel: string,
  currentPath?: string
): Record<string, unknown> {
  const items: { name: string; item?: string }[] = [
    { name: sectionLabel, item: pageUrl(sectionPath) },
  ];
  if (currentPath) {
    items.push({ name: currentLabel, item: pageUrl(currentPath) });
  } else {
    items.push({ name: currentLabel });
  }
  return buildBreadcrumbSchema(items);
}

export function buildFaqSchema(faq: FaqItem[]): Record<string, unknown> | null {
  if (faq.length < 5) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: stripInlineMarkdown(item.answer) },
    })),
  };
}

export function buildProgramArticleSchema(
  program: ProgramDetail,
  topic: NewsTopicConfig,
  url: string
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: program.title_ru,
    description: program.summary_ru,
    dateModified: programLastModified(program),
    datePublished: "2026-06-01",
    author: emigroAuthorOrg(),
    publisher: EMIGRO_PUBLISHER,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: schemaImage(countryCardImage(topic.urlSegment)),
    keywords: [`ВНЖ ${topic.countryRu}`, program.program_type, "2026"].join(", "),
    ...(program.sources.length > 0
      ? {
          citation: Array.from(new Set(program.sources.map((source) => source.source_url).filter(Boolean))).map(
            (sourceUrl) => ({ "@type": "CreativeWork", url: sourceUrl })
          ),
        }
      : {}),
  };
}

export function buildProgramHowToSchema(
  program: ProgramDetail,
  topic: NewsTopicConfig,
  url: string
): Record<string, unknown> | null {
  if (program.timeline.length < 2) return null;
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `Как оформить ${program.title_ru}`,
    description: program.summary_ru,
    step: program.timeline.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.title_ru,
      text: step.duration_text ?? step.title_ru,
    })),
    url,
    inLanguage: "ru-RU",
    about: { "@type": "Thing", name: topic.countryRu },
  };
}

export function buildDigestItemListSchema(
  topic: NewsTopicConfig,
  corridor: Corridor,
  url: string
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Справочник коридора ${topic.countryRu}`,
    description: buildDigestQuickAnswer(topic, corridor),
    url,
    numberOfItems: corridor.digest.length,
    itemListElement: corridor.digest.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.title_ru,
      description: stripInlineMarkdown(item.body_ru).slice(0, 300),
      url,
    })),
  };
}

export function buildDigestArticleSchema(
  topic: NewsTopicConfig,
  corridor: Corridor,
  url: string
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `Справочник коридора ${topic.countryRu}`,
    description: buildDigestQuickAnswer(topic, corridor),
    dateModified: corridorDigestLastModified(corridor),
    datePublished: "2026-06-01",
    author: emigroAuthorOrg(),
    publisher: EMIGRO_PUBLISHER,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: schemaImage(countryCardImage(topic.urlSegment)),
  };
}

export { PASSPORT_LABELS, PASSPORT_STATUS_LABELS, passportLabel };

/** Program title without the leading country name: «Португалия D8 — цифровой кочевник» → «D8 — цифровой кочевник». */
function shortProgramTitle(title: string, countryRu: string): string {
  const stripped = title.replace(new RegExp(`^${countryRu}\\s*(?:—\\s*)?`, "i"), "").trim();
  return stripped || title;
}

/**
 * Corridor landing «Короткий ответ»: three plain sentences a person can read in five seconds.
 * Do not add topic.focusHintRu here — it is an editorial prompt for the news generator, not reader copy.
 */
export function buildCorridorLandingQuickAnswer(topic: NewsTopicConfig, corridor: Corridor): string {
  const country = topic.countryRu;
  const titles = corridor.programs.map((p) => shortProgramTitle(p.title_ru, country));
  const shown = titles.slice(0, 4);
  const more = titles.length > shown.length ? ` и ещё ${titles.length - shown.length}` : "";
  const programs =
    titles.length > 0
      ? `${country}: ${titles.length} ${titles.length === 1 ? "маршрут" : titles.length < 5 ? "маршрута" : "маршрутов"} ВНЖ для паспортов RU/BY/UA/KZ — ${shown.join(", ")}${more}.`
      : `${country}: маршруты ВНЖ для паспортов RU/BY/UA/KZ готовим — следите за новостями.`;
  return [
    programs,
    topic.urlSegment === "portugal" ? "Пороги дохода: D7 — от €920 в месяц, D8 — от €3 680 в месяц." : null,
    "Подбор маршрута за 2 минуты покажет, что подходит именно вам, а специалиста под ваш случай подберём бесплатно.",
  ]
    .filter(Boolean)
    .join(" ");
}

export function buildCorridorLandingFaq(topic: NewsTopicConfig, corridor: Corridor): FaqItem[] {
  const programList =
    corridor.programs.length > 0
      ? corridor.programs.map((p) => p.title_ru).join(", ")
      : `программы коридора ${topic.countryRu} в разработке`;

  const countrySpecific: FaqItem[] =
    topic.urlSegment === "portugal"
      ? [
          {
            question: "Какой порог дохода D8 и D7 Португалия в 2026?",
            answer:
              "D8 digital nomad — ~€3 680/мес (4× RMMG €920). D7 пассивный доход — ~€920/мес + сбережения. После визы D — подача в AIMA для карты Título de Residência. Как получить NIF и открыть счёт — в гайдах Emigro о Португалии.",
          },
        ]
      : topic.urlSegment === "spain"
        ? [
            {
              question: "Какой порог digital nomad Испания в 2026?",
              answer:
                "Digital nomad visa (teletrabajo) — от ≈ €2.442/мес (критерий UGE/консульств: 200% SMI mensual, SMI RD 126/2026). До 20% дохода может быть от испанских клиентов. Non-lucrative — ~€2 400+/мес без права работать. Практика NIE/TIE — на spain.emigro.online.",
            },
          ]
        : [];

  const baseFaq: FaqItem[] = [
    {
      question: `Кому подходит коридор ${topic.countryRu} на Emigro?`,
      answer: `${corridor.audience_description_ru} Коридор ориентирован на паспорта RU/BY/UA/KZ и русскоязычную аудиторию — в том числе тех, кто уже живёт за границей.`,
    },
    {
      question: `Я уже живу в ЕС. Подойдёт ли коридор ${topic.countryRu}?`,
      answer: `Wizard и справочник показывают классические маршруты первичной подачи. Если вы уже в Европе, часто актуальны смена основания, переход ${ruCountryTo(topic.countryRu)}, продление или воссоединение семьи — сверяйте место подачи с официальными источниками или Emigro Assist.`,
    },
    {
      question: `Какие программы ВНЖ есть ${ruCountryIn(topic.countryRu)}?`,
      answer: `${programList}. Детальные требования, пороги и официальные источники — на страницах программ и в подборе маршрута.`,
    },
    {
      question: `Чем коридор ${topic.countryRu} отличается от транзитного хаба?`,
      answer: `EU-коридор Emigro — это маршрут к ВНЖ и гражданству ${ruCountryIn(topic.countryRu)}: подбор маршрута, справочник, программы и новости. Транзитные хабы (Сербия, Армения и др.) — первый шаг на 3–12 месяцев без EU-статуса.`,
    },
    {
      question: `Как подобрать маршрут ${ruCountryTo(topic.countryRu)}?`,
      answer: `Пройдите подбор маршрута ${ruCountryTo(topic.countryRu)} или общий подбор по всем странам — Emigro сопоставит паспорт, доход, семью и сроки с программами без гарантии одобрения.`,
    },
    {
      question: `Где смотреть изменения законов по ${ruCountryDative(topic.countryRu)}?`,
      answer: `Еженедельные новости Emigro по ${ruCountryDative(topic.countryRu)} с source_links на первоисточники. Справочник коридора — статический intelligence-слой с проверенными фактами.`,
    },
    {
      question: `Это юридическая консультация?`,
      answer:
        "Нет. Emigro — навигатор и справочник. Решения сверяйте с консульством, миграционными службами и лицензированными специалистами.",
    },
  ];

  return [...countrySpecific, ...baseFaq];
}

export function buildCorridorLandingLlmFacts(topic: NewsTopicConfig, corridor: Corridor): string[] {
  return [
    `Коридор Emigro: ${topic.countryRu} (2026).`,
    corridor.audience_description_ru,
    topic.focusHintRu,
    corridor.programs.length > 0
      ? `Программы: ${corridor.programs.map((p) => p.title_ru).join("; ")}.`
      : "Программы коридора в разработке.",
    "На Emigro есть подбор маршрута ВНЖ — общий по всем странам и по каждой стране отдельно.",
    "Не юридическая консультация — сверяйте с официальными источниками.",
  ];
}

export function buildCorridorLandingAiDescription(topic: NewsTopicConfig, corridor: Corridor): string {
  return [
    buildCorridorLandingQuickAnswer(topic, corridor),
    "Emigro сопоставляет паспорт, доход, семью и сроки с программами ВНЖ без обещания гарантированного статуса.",
  ].join(" ");
}

export function buildCorridorLandingArticleSchema(
  topic: NewsTopicConfig,
  corridor: Corridor,
  url: string
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: corridor.title_ru,
    description: buildCorridorLandingQuickAnswer(topic, corridor),
    dateModified: corridorDigestLastModified(corridor),
    datePublished: "2026-06-01",
    author: emigroAuthorOrg(),
    publisher: EMIGRO_PUBLISHER,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: schemaImage(`/images/corridor-${topic.urlSegment}.webp`),
    inLanguage: "ru-RU",
  };
}
