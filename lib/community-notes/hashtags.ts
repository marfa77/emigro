export type ContentKind = "news" | "lifehack" | "tip" | "guide" | "qa";

export const CONTENT_KIND_LABELS: Record<ContentKind, string> = {
  news: "Новости",
  lifehack: "Лайфхак",
  tip: "Совет",
  guide: "Гайд",
  qa: "Вопрос–ответ",
};

export const CONTENT_KIND_EMOJI: Record<ContentKind, string> = {
  news: "📰",
  lifehack: "⚡",
  tip: "💡",
  guide: "📋",
  qa: "❓",
};

/** Curated navigation tags (shown first on hub). */
export const FEATURED_HASHTAGS = [
  "nif",
  "aima",
  "arenda",
  "bank",
  "sns",
  "лайфхак",
  "совет",
  "новости",
  "транспорт",
  "auto",
  "imt",
  "sim",
  "школа",
  "porto",
  "lisboa",
] as const;

export const SPAIN_FEATURED_HASHTAGS = [
  "nie",
  "tie",
  "extranjeria",
  "arenda",
  "bank",
  "valencia",
  "madrid",
  "barcelona",
  "лайфхак",
  "совет",
  "новости",
  "транспорт",
  "auto",
  "sim",
] as const;

export const ITALY_FEATURED_HASHTAGS = [
  "codice-fiscale",
  "permesso",
  "questura",
  "arenda",
  "bank",
  "milano",
  "como",
  "ssn",
  "лайфхак",
  "совет",
  "новости",
  "транспорт",
  "sim",
] as const;

export const THAILAND_FEATURED_HASHTAGS = [
  "dtv",
  "ltr",
  "tm30",
  "arenda",
  "bank",
  "phuket",
  "медицина",
  "лайфхак",
  "совет",
  "новости",
  "транспорт",
  "sim",
] as const;

export function featuredHashtagsForCountry(
  countryKey: "portugal" | "spain" | "italy" | "thailand" = "portugal"
): readonly string[] {
  if (countryKey === "spain") return SPAIN_FEATURED_HASHTAGS;
  if (countryKey === "italy") return ITALY_FEATURED_HASHTAGS;
  if (countryKey === "thailand") return THAILAND_FEATURED_HASHTAGS;
  return FEATURED_HASHTAGS;
}

export const HASHTAG_LABELS: Record<string, string> = {
  nif: "NIF",
  aima: "AIMA",
  arenda: "Аренда",
  bank: "Банк",
  банк: "Банк",
  sns: "SNS",
  ciple: "CIPLE",
  lifehack: "Лайфхак",
  лайфхак: "Лайфхак",
  tip: "Совет",
  совет: "Совет",
  news: "Новости",
  новости: "Новости",
  guide: "Гайд",
  гайд: "Гайд",
  qa: "Q&A",
  transport: "Транспорт",
  транспорт: "Транспорт",
  auto: "Авто",
  imt: "IMT",
  водительские: "Права",
  sim: "SIM",
  school: "Школа",
  школа: "Школа",
  food: "Еда",
  еда: "Еда",
  pets: "Питомцы",
  portugal: "Португалия",
  porto: "Порту",
  norte: "Norte",
  braga: "Брага",
  lisboa: "Лиссабон",
  lisbon: "Лиссабон",
  nie: "NIE",
  tie: "TIE",
  extranjeria: "Extranjería",
  valencia: "Валенсия",
  madrid: "Мадрид",
  barcelona: "Барселона",
  "codice-fiscale": "Codice fiscale",
  permesso: "Permesso",
  questura: "Questura",
  milano: "Milano",
  como: "Como",
  ssn: "SSN",
  thailand: "Таиланд",
  phuket: "Пхукет",
  dtv: "DTV",
  ltr: "LTR",
  tm30: "TM30",
  медицина: "Медицина",
};

/** Cyrillic duplicates of Latin tags → one tag page each (audit Dec 2026). */
const TAG_ALIASES: Record<string, string> = {
  аренда: "arenda",
  школа: "school",
  жильё: "zhile",
  жилье: "zhile",
  машина: "auto",
  новостройка: "novostrojka",
};

export function normalizeHashtag(raw: string): string {
  const key = raw.replace(/^#/, "").trim().toLowerCase().replace(/\s+/g, "-");
  return TAG_ALIASES[key] ?? key;
}

/**
 * Next may pass tag route params already decoded or still percent-encoded
 * (esp. Cyrillic). Decode safely before normalizeHashtag so filters and
 * robots match published hashtags.
 */
export function resolveTagParam(raw: string): string {
  let value = raw.trim();
  for (let i = 0; i < 2; i++) {
    if (!/%[0-9A-Fa-f]{2}/.test(value)) break;
    try {
      const decoded = decodeURIComponent(value);
      if (decoded === value) break;
      value = decoded;
    } catch {
      break;
    }
  }
  return normalizeHashtag(value);
}

export function hashtagLabel(tag: string): string {
  const key = normalizeHashtag(tag);
  return HASHTAG_LABELS[key] ?? key.replace(/-/g, " ");
}

export function hashtagHref(tag: string): string {
  return `/tag/${encodeURIComponent(normalizeHashtag(tag))}`;
}

const KIND_TAG: Record<ContentKind, string> = {
  news: "новости",
  lifehack: "лайфхак",
  tip: "совет",
  guide: "гайд",
  qa: "вопрос",
};

/** English content_kind aliases — never store alongside Russian kind tag. */
const KIND_ALIASES = new Set(["news", "lifehack", "tip", "guide", "qa", "новости", "лайфхак", "совет", "гайд", "вопрос"]);

/** Geo tags belong in page header, not in every card pill list. */
const GEO_TAGS = new Set([
  "portugal",
  "porto",
  "norte",
  "braga",
  "lisboa",
  "lisbon",
  "spain",
  "valencia",
  "madrid",
  "barcelona",
  "italy",
  "milano",
  "como",
  "thailand",
  "phuket",
]);

/** Merge topic hints + content kind + inline #tags into deduped list. */
export function buildNoteHashtags(input: {
  topicTags?: string[];
  contentKind?: ContentKind;
  extra?: string[];
}): string[] {
  const set = new Set<string>();

  for (const t of input.topicTags ?? []) {
    const key = normalizeHashtag(t);
    if (key && !GEO_TAGS.has(key) && !KIND_ALIASES.has(key)) set.add(key);
  }

  for (const t of input.extra ?? []) {
    const key = normalizeHashtag(t);
    if (key && !GEO_TAGS.has(key) && !KIND_ALIASES.has(key)) set.add(key);
  }

  if (input.contentKind) set.add(KIND_TAG[input.contentKind]);

  set.delete("");
  return Array.from(set).slice(0, 8);
}

export function collectHashtagCounts(notes: Array<{ hashtags: string[] }>): Map<string, number> {
  const counts = new Map<string, number>();
  for (const note of notes) {
    for (const tag of note.hashtags ?? []) {
      const key = normalizeHashtag(tag);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return counts;
}
