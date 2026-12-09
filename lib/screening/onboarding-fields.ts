import { optionsOf } from "@/lib/screening/onboarding-fields-helpers";

export type OnboardingFieldDef = {
  id: string;
  label: string;
  question: string;
  store: "answers" | "onboarding";
  options?: readonly string[];
  otherLabel?: string;
};

export const ONBOARDING_DESTINATIONS = [
  "Португалия",
  "Испания",
  "Италия",
  "Германия",
  "Чехия",
  "Польша",
  "Таиланд",
  "ОАЭ",
] as const;

/** One tap: citizenship + residence country + «гражданин» status. */
export const ORIGIN_PRESET_OPTIONS = [
  "Казахстан: гражданин, живу в Казахстане",
  "Россия: гражданин, живу в России",
  "Беларусь: гражданин, живу в Беларуси",
  "Украина: гражданин, живу в Украине",
  "Другое",
] as const;

export const ORIGIN_PRESET_MAP: Record<
  string,
  { citizenship: string; residence_country: string; residence_status: string }
> = {
  "Казахстан: гражданин, живу в Казахстане": {
    citizenship: "Казахстан",
    residence_country: "Казахстан",
    residence_status: "Гражданин",
  },
  "Россия: гражданин, живу в России": {
    citizenship: "Россия",
    residence_country: "Россия",
    residence_status: "Гражданин",
  },
  "Беларусь: гражданин, живу в Беларуси": {
    citizenship: "Беларусь",
    residence_country: "Беларусь",
    residence_status: "Гражданин",
  },
  "Украина: гражданин, живу в Украине": {
    citizenship: "Украина",
    residence_country: "Украина",
    residence_status: "Гражданин",
  },
};

export const FAMILY_SPONSOR_OPTIONS = [
  "Супруг(а) — ВНЖ",
  "Супруг(а) — ПМЖ",
  "Супруг(а) — гражданство",
  "Супруг(а) — долгосрочная виза",
  "Ребёнок или родитель — ВНЖ",
  "Другое",
] as const;

export const ONBOARDING_FIELD_ORDER: OnboardingFieldDef[] = [
  {
    id: "origin_preset",
    label: "Паспорт и где живёте",
    question:
      "Начнём с базового: где ваш паспорт и где вы сейчас живёте как гражданин? Выберите вариант или «Другое».",
    store: "onboarding",
    options: ORIGIN_PRESET_OPTIONS,
  },
  {
    id: "citizenship",
    label: "Гражданство",
    question: "Ваше гражданство (основной паспорт)?",
    store: "answers",
    options: ["Россия", "Беларусь", "Украина", "Казахстан"],
    otherLabel: "Другое или несколько",
  },
  {
    id: "residence_country",
    label: "Страна проживания",
    question: "В какой стране вы сейчас живёте? Достаточно названия страны, без города.",
    store: "answers",
  },
  {
    id: "residence_status",
    label: "Статус в стране",
    question: "Какой у вас статус в этой стране?",
    store: "answers",
    options: optionsOf("residence_status"),
  },
  {
    id: "destination",
    label: "Куда переезжаете",
    question: "В какую страну планируете переехать?",
    store: "answers",
    options: ONBOARDING_DESTINATIONS,
    otherLabel: "Другая страна или пока не знаю",
  },
  {
    id: "goal",
    label: "Цель",
    question: "Что для вас главная цель переезда?",
    store: "answers",
    options: optionsOf("goal"),
  },
  {
    id: "timeline",
    label: "Сроки",
    question: "Когда хотите переехать по плану?",
    store: "answers",
    options: optionsOf("timeline"),
  },
  {
    id: "household",
    label: "Кто едет",
    question: "Кто переезжает вместе с вами?",
    store: "answers",
    options: optionsOf("household"),
  },
  {
    id: "family_sponsor",
    label: "Родственник в стране назначения",
    question: "Кто из близких уже в стране назначения и на каком статусе?",
    store: "onboarding",
    options: FAMILY_SPONSOR_OPTIONS,
    otherLabel: "Другое — напишу текстом",
  },
  {
    id: "income_source",
    label: "Источник дохода",
    question: "Откуда основной доход сейчас?",
    store: "answers",
    options: optionsOf("income_source"),
  },
  {
    id: "income_monthly",
    label: "Доход в месяц",
    question: "Сколько в месяц на семью после налогов, в евро?",
    store: "answers",
    options: optionsOf("income_monthly"),
  },
  {
    id: "refusals",
    label: "Отказы",
    question: "Были отказы в визах или ВНЖ?",
    store: "answers",
    options: optionsOf("refusals"),
  },
  {
    id: "final_notes",
    label: "Документы и помощь",
    question:
      "Последний шаг: какие документы уже есть; если были отказы — кратко где и когда; чем помочь в первую очередь (документы, подача, где застряли).",
    store: "onboarding",
  },
];