import { optionsOf } from "@/lib/screening/onboarding-fields-helpers";

export type OnboardingFieldDef = {
  id: string;
  label: string;
  question: string;
  store: "answers" | "onboarding";
  /** When set, show inline buttons; otherwise free text. */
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

export const ONBOARDING_CITIZENSHIPS = ["Россия", "Беларусь", "Украина", "Казахстан"] as const;

export const HELP_TYPE_OPTIONS = [
  "Документы и подача заявления",
  "Подбор маршрута и специалиста",
  "Проверить готовность кейса",
  "Пока не знаю",
] as const;

export const ONBOARDING_FIELD_ORDER: OnboardingFieldDef[] = [
  {
    id: "citizenship",
    label: "Гражданство",
    question: "Подскажите, какое у вас гражданство? Если паспортов несколько — выберите основной для поездки.",
    store: "answers",
    options: ONBOARDING_CITIZENSHIPS,
    otherLabel: "Другое или несколько",
  },
  {
    id: "residence_country",
    label: "Страна проживания",
    question: "В какой стране вы сейчас живёте?",
    store: "answers",
  },
  {
    id: "residence_status",
    label: "Статус в стране",
    question: "Какой у вас сейчас статус в этой стране?",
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
    id: "family_in_destination",
    label: "Родственник в стране назначения",
    question: "Кто из близких уже в стране назначения и на каком статусе? Напишите коротко.",
    store: "onboarding",
  },
  {
    id: "family_member_status",
    label: "Статус родственника",
    question: "Уточните статус родственника (ВНЖ, гражданство, национальная виза и т.д.).",
    store: "onboarding",
  },
  {
    id: "income_source",
    label: "Доход",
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
    question: "Были ли отказы в визах или ВНЖ?",
    store: "answers",
    options: optionsOf("refusals"),
  },
  {
    id: "refusals_details",
    label: "Детали отказов",
    question: "Кратко: где и когда был отказ и по какой причине, если знаете.",
    store: "onboarding",
  },
  {
    id: "documents_on_hand",
    label: "Документы",
    question: "Какие документы уже есть на руках (паспорт, справки, договор, апостиль и т.д.)?",
    store: "onboarding",
  },
  {
    id: "help_type",
    label: "Нужна помощь",
    question: "С чем важнее всего помочь на первом шаге?",
    store: "onboarding",
    options: HELP_TYPE_OPTIONS,
  },
  {
    id: "main_blocker",
    label: "Застряли",
    question: "Что сейчас главный стоппер или вопрос — в двух предложениях?",
    store: "onboarding",
  },
];