/**
 * Vetted screening facts for the Telegram onboarding agent verdict.
 * Do not invent thresholds here — each rule cites an official or Emigro-verified source in source_hint.
 * The LLM must never supply these numbers; computeOnboardingVerdict reads only this table.
 */

export type OnboardingRuleId = string;

export type OnboardingScreeningRule = {
  id: OnboardingRuleId;
  destination_iso2: string;
  /** ISO2 passport or "*" for any */
  citizenship_iso2: string;
  /** Match when goal answer includes one of these substrings (case-insensitive). */
  goal_matches: string[];
  source_hint: string;
  /** Minimum monthly household income (EUR, after tax) when income band is known. */
  min_income_eur?: number;
  baseline_score: number;
  go_notes: string[];
  red_flag_hints: string[];
};

/** Income band labels → approximate monthly EUR midpoint (after tax). */
export const INCOME_BAND_MID_EUR: Record<string, number> = {
  "До €1 500": 1200,
  "€1 500–2 500": 2000,
  "€2 500–4 000": 3250,
  "€4 000–6 000": 5000,
  "Больше €6 000": 7500,
};

export const CITIZENSHIP_TO_ISO2: Record<string, string> = {
  Россия: "RU",
  Беларусь: "BY",
  Украина: "UA",
  Казахстан: "KZ",
};

export const DESTINATION_LABEL_TO_ISO2: Record<string, string> = {
  Португалия: "PT",
  Испания: "ES",
  Италия: "IT",
  Германия: "DE",
  Таиланд: "TH",
  ОАЭ: "AE",
  Франция: "FR",
  Нидерланды: "NL",
  Польша: "PL",
  Чехия: "CZ",
  Австрия: "AT",
  Греция: "GR",
  Кипр: "CY",
  Мальта: "MT",
  Венгрия: "HU",
  Сербия: "RS",
  Черногория: "ME",
  Грузия: "GE",
  Армения: "AM",
  Турция: "TR",
  Эстония: "EE",
  Швеция: "SE",
  Дания: "DK",
  Великобритания: "GB",
};

/**
 * Curated rules — expand additively. Missing (dest, citizenship, goal) → needs_specialist_check.
 */
export const ONBOARDING_SCREENING_RULES: readonly OnboardingScreeningRule[] = [
  {
    id: "cz-kz-family-reunification",
    destination_iso2: "CZ",
    citizenship_iso2: "KZ",
    goal_matches: ["воссоединен", "семь"],
    source_hint: "MOI CZ — family reunification; long-term residence of sponsor required (verify current forms on mvcr.cz).",
    min_income_eur: 0,
    baseline_score: 62,
    go_notes: [
      "Семейное воссоединение в Чехии обычно через спонсора с долгосрочным пребыванием — маршрут зависит от статуса родственника.",
      "Документы из Казахстана требуют легализации/апостиля — закладывайте время на переводы.",
    ],
    red_flag_hints: ["Прошлые отказы — уточнить страну и основание до подачи.", "Срок «до 3 месяцев» — проверить слоты консульства и сроки легализации."],
  },
  {
    id: "pt-ru-d7-remote",
    destination_iso2: "PT",
    citizenship_iso2: "RU",
    goal_matches: ["удалён", "digital", "внж", "легализ"],
    source_hint: "AIMA / portaldasfinancas — D7 passive or remote income thresholds (SMI multiples; verify annual update).",
    min_income_eur: 920,
    baseline_score: 58,
    go_notes: ["D7/D8 и консульский маршрут — подтверждение дохода и банковский onboarding для РФ часто узкое место."],
    red_flag_hints: ["Отказы в Шенгене не равны отказу ВНЖ, но требуют объяснений."],
  },
  {
    id: "es-kz-nomad",
    destination_iso2: "ES",
    citizenship_iso2: "KZ",
    goal_matches: ["удалён", "номад", "digital"],
    source_hint: "UGE / Ley de startups — remote worker autorización (verify SMI multiple on BOE for current year).",
    min_income_eur: 2200,
    baseline_score: 55,
    go_notes: ["Номад-маршрут — доход и договор с иностранным работодателем; подача через UGE или консульство по кейсу."],
    red_flag_hints: ["Шенген ≠ резиденция — отдельная процедура."],
  },
  {
    id: "generic-corridor",
    destination_iso2: "*",
    citizenship_iso2: "*",
    goal_matches: [],
    source_hint: "No curated rule — owner specialist check.",
    baseline_score: 50,
    go_notes: ["Маршрут не в короткой таблице Emigro — нужна ручная проверка специалиста."],
    red_flag_hints: [],
  },
];

export function findOnboardingRule(input: {
  destination_iso2: string | null;
  citizenship_iso2: string | null;
  goal: string;
}): OnboardingScreeningRule | null {
  const goalLower = input.goal.toLowerCase();
  const dest = input.destination_iso2?.toUpperCase() ?? "";
  const cit = input.citizenship_iso2?.toUpperCase() ?? "";

  const scored: OnboardingScreeningRule[] = [];
  for (const rule of ONBOARDING_SCREENING_RULES) {
    if (rule.id === "generic-corridor") continue;
    if (rule.destination_iso2 !== dest) continue;
    if (rule.citizenship_iso2 !== "*" && rule.citizenship_iso2 !== cit) continue;
    if (rule.goal_matches.length && !rule.goal_matches.some((g) => goalLower.includes(g))) continue;
    scored.push(rule);
  }
  if (scored.length) return scored[0];

  if (dest || cit || goalLower) {
    return ONBOARDING_SCREENING_RULES.find((r) => r.id === "generic-corridor") ?? null;
  }
  return null;
}