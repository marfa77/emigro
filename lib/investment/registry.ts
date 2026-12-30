export type InvestmentAsset = "property" | "fund" | "business" | "bonds" | "donation" | "membership";
export type InvestmentOutcome = "residence" | "permanent_residence" | "citizenship_path";
export type InvestmentRouteStatus = "active" | "closing" | "review_required" | "closed" | "comparison_only";
export type InvestmentMatch = "likely" | "review" | "budget_gap" | "blocked" | "not_property" | "closed";
/** What happens to the applicant's capital in the typical structure. */
export type CapitalFate = "preserved" | "at_risk" | "partially_consumed" | "spent";
export type ExpenseKind = "investment" | "non_refundable" | "combination";
export type LiquidityBand = "liquid" | "locked" | "partially_liquid" | "illiquid";

export type InvestmentRoute = {
  country: string;
  /** Unique program id when one country has several routes. Defaults to country. */
  slug?: string;
  countryRu: string;
  destinationIso2: string;
  flag: string;
  title: string;
  status: InvestmentRouteStatus;
  outcome: InvestmentOutcome;
  /** Lead-screening floor, not a legal quotation. Exact route tests remain in program versions. */
  screeningFloorEur: number;
  assets: InvestmentAsset[];
  programSlug?: string;
  corridorSlug?: string;
  publicPath: string;
  summary: string;
  caveat: string;
  officialUrl: string;
  restrictedPassports?: string[];
  /** Signed property partner, if any. Never implies automatic contact sharing. */
  providerId?: string;
  /** False for funds, bonds and other non-property routes. */
  propertyLinked: boolean;
  /** Typical capital fate — migration UX, not an investment recommendation. */
  capitalFate: CapitalFate;
  /** How the spend is framed commercially. */
  expenseKind: ExpenseKind;
  liquidity: LiquidityBand;
  /** Unique decision question for this route (anti-template). */
  decisionHook: string;
  /** Optional primary threshold label (e.g. AED / USD) — EUR floor stays for qualifier math. */
  screeningPrimaryLabel?: string;
  /** Secondary FX / package note under the primary label. */
  screeningSecondaryLabel?: string;
  /** Extra line under screening amount (special-case floors, package cost). */
  screeningFloorNote?: string;
  /** Holding / lock-up hint for cards. */
  lockupNote?: string;
  /** Semantic route class when not classic investment residence. */
  routeKindLabel?: string;
  priority: number;
};

export const INVESTMENT_ROUTES: readonly InvestmentRoute[] = [
  {
    slug: "thailand-property-stay",
    country: "thailand",
    countryRu: "Таиланд",
    destinationIso2: "TH",
    flag: "🇹🇭",
    title: "Таиланд: временное пребывание и недвижимость",
    status: "review_required",
    outcome: "residence",
    screeningFloorEur: 75_000,
    assets: ["property"],
    corridorSlug: "ru-speaking-to-thailand",
    publicPath: "/ru/thailand",
    summary: "Пхукет — коммерческий пилот. €75k — порог интереса к объекту, не юридический порог визы.",
    caveat:
      "Приказы Immigration 237/2568 и 238/2568 не выдают визу автоматически с покупкой. Это не LTR и не Privilege; применимость проверяется вручную.",
    officialUrl: "https://www.immigration.go.th/?p=34090",
    providerId: "empyreal-estate-phuket",
    propertyLinked: true,
    capitalFate: "at_risk",
    expenseKind: "investment",
    liquidity: "illiquid",
    decisionHook: "Понимаете ли вы, что покупка объекта сама по себе не выдаёт визу по приказам Immigration?",
    routeKindLabel: "Commercial pilot — ручной review",
    priority: 100,
  },
  {
    slug: "thailand-ltr",
    country: "thailand",
    countryRu: "Таиланд",
    destinationIso2: "TH",
    flag: "🇹🇭",
    title: "Таиланд: LTR Wealthy Global Citizen",
    status: "review_required",
    outcome: "residence",
    screeningFloorEur: 920_000,
    assets: ["property", "business", "bonds"],
    corridorSlug: "ru-speaking-to-thailand",
    publicPath: "/ru/thailand",
    summary: "BOI LTR: инвестиция в Таиланде от USD 500k и глобальные активы от USD 1m.",
    caveat:
      "Недвижимость может быть частью тайской инвестиции, но сама по себе не заменяет USD 1m активов, страховку и endorsement BOI. Инвестиция должна уже быть на имя заявителя.",
    officialUrl: "https://ltr.boi.go.th/",
    propertyLinked: true,
    capitalFate: "preserved",
    expenseKind: "investment",
    liquidity: "partially_liquid",
    decisionHook: "Готовы ли вы подтвердить глобальные активы от USD 1m и инвестицию в Таиланде от USD 500k на своё имя?",
    screeningPrimaryLabel: "USD 500k + USD 1m assets",
    screeningSecondaryLabel: "≈ €920k ориентир FX, не котировка",
    priority: 99,
  },
  {
    slug: "thailand-privilege",
    country: "thailand",
    countryRu: "Таиланд",
    destinationIso2: "TH",
    flag: "🇹🇭",
    title: "Таиланд: Privilege membership",
    status: "review_required",
    outcome: "residence",
    screeningFloorEur: 18_000,
    assets: ["membership"],
    corridorSlug: "ru-speaking-to-thailand",
    publicPath: "/ru/thailand",
    summary: "Платная membership-виза. Входной ориентир — Bronze THB 650 000; покупка недвижимости её не заменяет.",
    caveat:
      "Сборы и пакеты меняются. Сверяйте thailandprivilege.co.th. Это не property→documents и не LTR.",
    officialUrl: "https://www.thailandprivilege.co.th/thailandprivilegecard",
    propertyLinked: false,
    capitalFate: "spent",
    expenseKind: "non_refundable",
    liquidity: "illiquid",
    decisionHook: "Готовы ли вы к невозвратному membership fee вместо инвестиционного актива?",
    screeningPrimaryLabel: "THB 650 000 (Bronze)",
    screeningSecondaryLabel: "≈ €18k — membership fee, не investment",
    routeKindLabel: "Paid long-stay membership",
    priority: 98,
  },
  {
    country: "uae",
    countryRu: "ОАЭ",
    destinationIso2: "AE",
    flag: "🇦🇪",
    title: "ОАЭ: Golden Residence через недвижимость (AED 2M)",
    status: "active",
    outcome: "residence",
    screeningFloorEur: 545_000,
    assets: ["property", "business"],
    publicPath: "/ru/guides/kupit-nedvizhimost-dubaj-rossiyane-2026-visa-banki-dld",
    summary:
      "ВНЖ на 10 лет (Golden Visa), если у вас недвижимость в ОАЭ общей стоимостью от AED 2 000 000. Если дешевле — есть отдельная 2-летняя виза инвестора (Taskeen), но это не Golden Visa.",
    caveat:
      "Считается стоимость, зарегистрированная на ваше имя, а не цена из рекламы. Ипотека через одобренный местный банк допускается. Строящийся объект подходит, только если застройщик одобрен.",
    officialUrl: "https://icp.gov.ae/en/services/uae-golden-residency/",
    propertyLinked: true,
    capitalFate: "preserved",
    expenseKind: "investment",
    liquidity: "illiquid",
    decisionHook: "Вам нужна недвижимость и статус вместе — или только виза, без покупки объекта?",
    screeningPrimaryLabel: "AED 2 000 000",
    screeningSecondaryLabel: "≈ €545 000 по курсу",
    priority: 95,
  },
  {
    country: "greece",
    countryRu: "Греция",
    destinationIso2: "GR",
    flag: "🇬🇷",
    title: "Греция Golden Visa",
    status: "active",
    outcome: "residence",
    screeningFloorEur: 250_000,
    assets: ["property", "fund"],
    programSlug: "greece-golden-visa",
    corridorSlug: "ru-speaking-to-greece",
    publicPath: "/ru/greece/programs/greece-golden-visa",
    summary: "Недвижимость и альтернативные инвестиции; стандартные зоны €400k / €800k, €250k — special categories.",
    caveat: "€250k относится не ко всем зонам и объектам. Новые заявки граждан РФ и Беларуси приостановлены.",
    officialUrl: "https://migration.gov.gr/en/golden-visa/",
    restrictedPassports: ["RU", "BY"],
    propertyLinked: true,
    capitalFate: "preserved",
    expenseKind: "investment",
    liquidity: "illiquid",
    decisionHook: "Вам нужна именно недвижимость — и подходит ли ваш паспорт (RU/BY сейчас ограничены)?",
    screeningFloorNote: "€250k — special; стандарт €400k / €800k",
    priority: 90,
  },
  {
    country: "portugal",
    countryRu: "Португалия",
    destinationIso2: "PT",
    flag: "🇵🇹",
    title: "Португалия ARI / Golden Visa",
    status: "active",
    outcome: "citizenship_path",
    screeningFloorEur: 500_000,
    assets: ["fund", "business", "donation"],
    programSlug: "portugal-golden-visa",
    corridorSlug: "ru-speaking-to-portugal",
    publicPath: "/ru/portugal/programs/portugal-golden-visa",
    summary: "ARI после закрытия прямого real-estate маршрута: несколько qualifying routes (фонды, компания+jobs, research, culture).",
    caveat: "Покупка недвижимости больше не является самостоятельным основанием ARI.",
    officialUrl: "https://aima.gov.pt/pt/viver/autorizacao-de-residencia-para-investimento-art-90-o-a",
    propertyLinked: false,
    capitalFate: "preserved",
    expenseKind: "investment",
    liquidity: "locked",
    decisionHook: "Готовы ли вы держать qualifying fund (недвижимость больше не основание ARI)?",
    screeningFloorNote: "Several qualifying routes — не только «пожертвование»",
    lockupNote: "Fund/company holding — по правилам выбранного ARI-трека",
    priority: 85,
  },
  {
    country: "hungary",
    countryRu: "Венгрия",
    destinationIso2: "HU",
    flag: "🇭🇺",
    title: "Венгрия Guest Investor",
    status: "closing",
    outcome: "residence",
    screeningFloorEur: 250_000,
    assets: ["fund", "donation"],
    programSlug: "hungary-guest-investor",
    corridorSlug: "ru-speaking-to-hungary",
    publicPath: "/ru/hungary/programs/hungary-guest-investor",
    summary: "Инвестиционный фонд или пожертвование по правилам Guest Investor Programme.",
    caveat: "Фонд и посредник должны соответствовать венгерским требованиям; обычный ETF не подходит автоматически.",
    officialUrl: "https://oif.gov.hu/en/residence-permit-for-guest-investor",
    propertyLinked: false,
    capitalFate: "partially_consumed",
    expenseKind: "combination",
    liquidity: "locked",
    decisionHook: "Готовы ли вы к qualifying fund или к donation — а не к покупке квартиры?",
    lockupNote: "Fund hold ≥5 years (OIF / fund rules)",
    priority: 80,
  },
  {
    country: "malta",
    countryRu: "Мальта",
    destinationIso2: "MT",
    flag: "🇲🇹",
    title: "Мальта MPRP",
    status: "active",
    outcome: "permanent_residence",
    screeningFloorEur: 500_000,
    assets: ["property", "donation"],
    programSlug: "malta-mprp",
    corridorSlug: "ru-speaking-to-malta",
    publicPath: "/ru/malta/programs/malta-mprp",
    summary: "Постоянная резиденция через комбинированный пакет: assets + property + contribution + donation.",
    caveat: "MPRP — постоянная резиденция, не продажа гражданства; считать нужно полный пакет семьи. RU/BY сейчас not eligible.",
    officialUrl: "https://residencymalta.gov.mt/legal-framework-mprp-2/",
    restrictedPassports: ["RU", "BY"],
    propertyLinked: true,
    capitalFate: "partially_consumed",
    expenseKind: "combination",
    liquidity: "illiquid",
    decisionHook: "Готовы ли вы к комбинированному cost structure (property + contribution + donation) и проверке паспорта?",
    screeningFloorNote: "Assets from €500k ≠ полная стоимость route (property/contribution/fees отдельно)",
    priority: 75,
  },
  {
    country: "italy",
    countryRu: "Италия",
    destinationIso2: "IT",
    flag: "🇮🇹",
    title: "Инвесторская виза Италии 2026",
    status: "active",
    outcome: "residence",
    screeningFloorEur: 250_000,
    assets: ["business", "bonds", "donation"],
    programSlug: "italy-investor-visa",
    corridorSlug: "ru-speaking-to-italy",
    publicPath: "/ru/italy/programs/italy-investor-visa",
    summary: "Стартап, итальянская компания, государственные облигации или пожертвование.",
    caveat:
      "Минимальный уровень относится к категории стартапа; у остальных активов пороги выше. Программа официально приостановлена для граждан РФ/РБ, включая затронутое двойное гражданство.",
    officialUrl: "https://investorvisa.mise.gov.it/index.php/en/",
    restrictedPassports: ["RU", "BY"],
    propertyLinked: false,
    capitalFate: "at_risk",
    expenseKind: "investment",
    liquidity: "locked",
    decisionHook: "Готовы ли вы инвестировать в итальянский business/startup — и подходит ли паспорт (RU/BY ограничены)?",
    lockupNote: "Program-specific holding / project risk",
    priority: 70,
  },
  {
    country: "spain",
    countryRu: "Испания",
    destinationIso2: "ES",
    flag: "🇪🇸",
    title: "Испания: виза инвестора закрыта",
    status: "closed",
    outcome: "residence",
    screeningFloorEur: 500_000,
    assets: ["property", "business", "bonds"],
    publicPath: "/ru/guides/vnj-ispaniya-2026",
    summary: "Golden Visa / виза инвестора по Ley 14/2013 не принимается для новых заявок с 3 апреля 2025.",
    caveat:
      "Ley Orgánica 1/2025 оставила без содержания статьи 63–67 Ley 14/2013. Недвижимость, фонды и депозиты больше не открывают новый инвесторский ВНЖ.",
    officialUrl: "https://www.boe.es/eli/es/lo/2025/01/02/1",
    propertyLinked: true,
    capitalFate: "spent",
    expenseKind: "investment",
    liquidity: "illiquid",
    decisionHook: "Программа закрыта для новых заявок — это архив для сравнения, не маршрут к подаче.",
    screeningPrimaryLabel: "Новые заявки закрыты",
    screeningSecondaryLabel: "с 03.04.2025 · исторический порог €500k RE",
    priority: 40,
  },
];

export const INVESTMENT_PROGRAM_NOTES: Record<string, readonly string[]> = {
  thailand: [
    "Временное пребывание по приказам 237/2568 и 238/2568 проверяется отдельно от сделки. €75k — коммерческий ориентир пилота, не порог Immigration.",
    "LTR Wealthy Global Citizen (BOI): инвестиция в Таиланде от USD 500k на имя заявителя и активы от USD 1m. Объект может входить в инвестицию, но не заменяет остальные условия.",
    "Thailand Privilege — membership от Bronze THB 650 000 на официальной карточке. Покупка недвижимости membership не заменяет.",
  ],
  uae: [
    "Golden Visa на 10 лет: один или несколько объектов на ваше имя общей стоимостью от AED 2 000 000. Ипотека через одобренный местный банк допускается — нужно письмо банка (NOC) о выплаченной сумме.",
    "Строящийся объект (off-plan): подходит, если застройщик одобрен и сделка зарегистрирована в Oqood. Перед покупкой сверьте актуальный список документов Земельного департамента Дубая (DLD).",
    "Дешевле AED 2 млн: 2-летняя виза инвестора (Taskeen). С весны 2026 года минимальной стоимости для единственного владельца нет, у совладельцев — доля от AED 400 000. Нужен готовый объект со свидетельством о собственности (title deed). Это не Golden Visa.",
    "Golden Visa через бизнес или депозит — отдельные категории со своими условиями. Цену, которую называет брокер, сверяйте с реальными сделками DLD (например, на uaeproperty.vip), а не с рекламой.",
    "Пошагово — виза, проверка банком, проверка предложения: гид «Купить недвижимость в Дубае с паспортом РФ».",
  ],
  greece: [
    "Порог €250k не универсален: для большинства новых объектов действуют €400k или €800k.",
    "Новые заявки граждан РФ и Беларуси остаются приостановленными, пока официальное уведомление не снято.",
  ],
  portugal: [
    "Прямая покупка недвижимости больше не является самостоятельным основанием ARI.",
    "Скрининг €500k относится к оставшимся вариантам (фонды и иные допуски AIMA), не к квартире.",
  ],
  hungary: [
    "Guest Investor — фонд или пожертвование по правилам программы, не покупка квартиры.",
    "Обычный ETF не подходит автоматически: фонд и посредник должны соответствовать венгерским требованиям.",
    "Qualifying real-estate fund: типичный holding ≥5 лет — сверяйте OIF / правила фонда на дату.",
  ],
  malta: [
    "MPRP — постоянная резиденция пакетом (property, contribution, donation), не продажа гражданства.",
    "Residency Malta FAQ: заявки от РФ и Беларуси сейчас not eligible. Считать нужно полный пакет семьи, не только assets €500k.",
  ],
  italy: [
    "Недвижимость не является основанием Investor Visa. Активы: стартап, компания, гособлигации или пожертвование.",
    "€250k — ориентир категории стартапа; у остальных активов пороги выше. Для граждан РФ/РБ программа приостановлена.",
  ],
  spain: [
    "С 3 апреля 2025 новые визы и ВНЖ инвестора не выдаются: LO 1/2025 (BOE-A-2025-76) опустошила статьи 63–67 Ley 14/2013.",
    "Закрыты все инвестиционные пути этой программы, включая недвижимость от €500k. Это не активный маршрут для партнёра.",
  ],
};

export function routeKey(route: Pick<InvestmentRoute, "country" | "slug">): string {
  return route.slug ?? route.country;
}

export function investmentCountryRoutes(country: string | undefined | null): InvestmentRoute[] {
  const key = country?.trim().toLowerCase();
  if (!key) return [];
  const byCountry = INVESTMENT_ROUTES.filter((route) => route.country === key);
  if (byCountry.length) return [...byCountry].sort((a, b) => b.priority - a.priority);
  return INVESTMENT_ROUTES.filter((route) => route.slug === key);
}

export function uniqueInvestmentCountries(): InvestmentRoute[] {
  const seen = new Set<string>();
  return INVESTMENT_ROUTES.filter((route) => {
    if (seen.has(route.country)) return false;
    seen.add(route.country);
    return true;
  });
}

export function routeStatusLabel(status: InvestmentRouteStatus): string {
  if (status === "active") return "В реестре";
  if (status === "closing") return "Закрывается 01.01.2027";
  if (status === "closed") return "Закрыта для новых заявок";
  if (status === "comparison_only") return "Только для сравнения";
  return "Нужен ручной review";
}

/** Programmes that still accept (or transitional) applications before full closure. */
export function investmentRouteOpenForScreening(status: InvestmentRouteStatus): boolean {
  return status === "active" || status === "closing";
}

export function passportRestrictionLabel(route: Pick<InvestmentRoute, "restrictedPassports">): string | null {
  const passports = route.restrictedPassports ?? [];
  if (passports.includes("RU") && passports.includes("BY")) {
    return "RU/BY: новые заявки ограничены или приостановлены — порог € ниже не означает доступность.";
  }
  if (passports.length) return "Для части паспортов программа ограничена — смотрите eligibility раньше порога.";
  return null;
}

/** True when Emigro treats the route as blocked for typical RU/BY audience. */
export function hasRuByPassportRestriction(
  route: Pick<InvestmentRoute, "restrictedPassports">
): boolean {
  const passports = route.restrictedPassports ?? [];
  return passports.includes("RU") && passports.includes("BY");
}

export function investmentRoute(country: string | undefined | null): InvestmentRoute | undefined {
  return investmentCountryRoutes(country)[0];
}

export function investmentAssetLabel(asset: InvestmentAsset): string {
  return {
    property: "Недвижимость",
    fund: "Фонд",
    business: "Бизнес / стартап",
    bonds: "Гособлигации",
    donation: "Пожертвование",
    membership: "Long-stay membership",
  }[asset];
}

export function outcomeLabel(outcome: InvestmentOutcome): string {
  return {
    residence: "ВНЖ / долгосрочный статус",
    permanent_residence: "ПМЖ",
    citizenship_path: "ВНЖ с паспортным горизонтом",
  }[outcome];
}

export function capitalFateLabel(fate: CapitalFate): string {
  return {
    preserved: "Капитал в активе (сохранён)",
    at_risk: "Капитал под риском проекта",
    partially_consumed: "Часть капитала потребляется",
    spent: "Капитал расходуется / fee",
  }[fate];
}

export function expenseKindLabel(kind: ExpenseKind): string {
  return {
    investment: "Инвестиция",
    non_refundable: "Невозвратный взнос",
    combination: "Комбинация",
  }[kind];
}

export function liquidityLabel(band: LiquidityBand): string {
  return {
    liquid: "Ликвидный",
    locked: "Заблокирован на срок программы",
    partially_liquid: "Частично ликвиден",
    illiquid: "Низкая ликвидность",
  }[band];
}

const PASSPORT_ALIASES: Record<string, string> = {
  RU: "RU",
  RUSSIA: "RU",
  "РОССИЯ": "RU",
  "РОССИЙСКАЯ ФЕДЕРАЦИЯ": "RU",
  BY: "BY",
  BELARUS: "BY",
  "БЕЛАРУСЬ": "BY",
  UA: "UA",
  UKRAINE: "UA",
  "УКРАИНА": "UA",
  KZ: "KZ",
  KAZAKHSTAN: "KZ",
  "КАЗАХСТАН": "KZ",
  AM: "AM",
  ARMENIA: "AM",
  "АРМЕНИЯ": "AM",
  GE: "GE",
  GEORGIA: "GE",
  "ГРУЗИЯ": "GE",
};

export function normalizeInvestmentPassport(value: string | undefined | null): string | undefined {
  const normalized = value?.trim().toUpperCase();
  if (!normalized) return undefined;
  if (PASSPORT_ALIASES[normalized]) return PASSPORT_ALIASES[normalized];
  return /^[A-Z]{2}$/.test(normalized) ? normalized : undefined;
}

export function qualifyInvestmentRoutes(input: {
  budgetEur: number;
  asset: InvestmentAsset | "any";
  outcome: InvestmentOutcome | "any";
  passportIso2?: string;
}): Array<InvestmentRoute & { match: InvestmentMatch; reason: string }> {
  return INVESTMENT_ROUTES.map((route) => {
    const assetMatches = input.asset === "any" || route.assets.includes(input.asset);
    const propertyIntent = input.asset === "property";
    const outcomeMatches = input.outcome === "any" || route.outcome === input.outcome;
    const budgetMatches = input.budgetEur >= route.screeningFloorEur;
    const passportRestricted =
      Boolean(input.passportIso2) &&
      route.restrictedPassports?.includes(input.passportIso2!.trim().toUpperCase());

    if (route.status === "closed") {
      return { ...route, match: "closed" as const, reason: "Программа закрыта для новых заявок и не передаётся партнёру." };
    }
    if (propertyIntent && !route.propertyLinked) {
      return {
        ...route,
        match: "not_property" as const,
        reason: "Покупка недвижимости сама по себе не является основанием этой программы.",
      };
    }
    if (passportRestricted) {
      return {
        ...route,
        match: "blocked" as const,
        reason: "Для указанного паспорта программа ограничена или приостановлена.",
      };
    }
    if (!budgetMatches) {
      return { ...route, match: "budget_gap" as const, reason: "Ниже предварительного бюджета этого маршрута." };
    }
    if (!assetMatches || !outcomeMatches || !investmentRouteOpenForScreening(route.status)) {
      return {
        ...route,
        match: "review" as const,
        reason: route.status === "review_required"
          ? "Нужна ручная проверка программы, актива и документов до любого партнёра."
          : "Бюджет проходит, но цель или тип актива требуют сверки.",
      };
    }
    return { ...route, match: "likely" as const, reason: "Предварительно совпадают бюджет, актив и цель. Это не подтверждение eligibility." };
  }).sort((a, b) => {
    const rank: Record<InvestmentMatch, number> = {
      likely: 0,
      review: 1,
      budget_gap: 2,
      blocked: 3,
      not_property: 4,
      closed: 5,
    };
    return rank[a.match] - rank[b.match] || b.priority - a.priority;
  });
}
