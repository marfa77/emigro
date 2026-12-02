/**
 * The 9 Portugal pillar guides on www (/ru/guides/*). Linked from /ru/portugal
 * and, by topic, from satellite notes (audit Dec 2026: only 1 of 9 had links).
 */
export const PORTUGAL_PILLAR_GUIDES = [
  { slug: "vnj-portugaliya-d8-d7-grazhdanstvo-2026", title: "ВНЖ D8 и D7: доход, AIMA, гражданство", topic: "vnj" },
  { slug: "d7-vs-digital-nomad-visa-sravnenie", title: "D7 или D8: какую визу выбрать", topic: "vnj" },
  { slug: "portugaliya-vs-ispaniya-vnj-2026", title: "Португалия или Испания: сравнение ВНЖ", topic: "vnj" },
  { slug: "prodlenie-vnzh-portugaliya-aima-2026", title: "Продление ВНЖ через портал AIMA", topic: "renewal" },
  { slug: "pervye-30-dnej-v-portugalii-2026", title: "Первые 30 дней: NIF, банк, жильё, AIMA", topic: "first-month" },
  { slug: "registratsiya-kompanii-v-portugalii-2026", title: "Как зарегистрировать компанию", topic: "business" },
  { slug: "grazhdanstvo-portugaliya-ispaniya-2026", title: "Гражданство Португалии и Испании: сроки и язык", topic: "citizenship" },
  { slug: "grazhdanstvo-portugalii-golden-visa-ari-2021-2022-2026", title: "Гражданство через Golden Visa (ARI)", topic: "citizenship" },
  { slug: "golden-visa-portugal-rozhdenie-rebenka-grazhdanstvo-2026", title: "Golden Visa и рождение ребёнка: гражданство", topic: "citizenship" },
] as const;

export type PortugalPillarTopic = (typeof PORTUGAL_PILLAR_GUIDES)[number]["topic"];

/** Satellite note slug → pillar topic for the contextual CTA. First match wins. */
const NOTE_TOPIC_RULES: Array<[RegExp, PortugalPillarTopic]> = [
  [/ciple|pasport|passport|grazhdan|lgoty-s-vnj/, "citizenship"],
  [/aima|vnzh|polet-bez-karty|termo-responsabilidade/, "renewal"],
  [/pervyj-mesyac/, "first-month"],
  [/nif|zheltye-stranitsy|tax-|bank/, "business"],
];

export function pillarGuidesForNote(slug: string) {
  const topic = NOTE_TOPIC_RULES.find(([re]) => re.test(slug))?.[1];
  return topic ? PORTUGAL_PILLAR_GUIDES.filter((g) => g.topic === topic) : [];
}
