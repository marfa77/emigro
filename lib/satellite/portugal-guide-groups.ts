import type { CommunityNote } from "@/lib/community-notes/types";

/**
 * Topic groups for the «Все гайды» index on porto.emigro.online.
 * First matching group wins; match runs on the slug only (hashtags are too noisy:
 * #aima sits on half the notes).
 */
export const PORTUGAL_GUIDE_GROUPS = [
  { id: "start", title: "С чего начать", match: /pervyj-mesyac|zheltye-stranitsy/ },
  { id: "vnj", title: "ВНЖ, AIMA и гражданство", match: /aima|vnzh|vnj|termo-responsabilidade|ciple|polet-bez-karty|visa|grazhdan/ },
  { id: "nif", title: "NIF, налоги и Finanças", match: /^nif-|tax-|financas|recibos-irs/ },
  { id: "bank", title: "Банк и деньги", match: /bank|schet|iban/ },
  { id: "auto", title: "Машина, дороги и транспорт", match: /mashina|elektromobil|voditelsk|platnye-dorogi|transport/ },
  { id: "leisure", title: "Досуг, еда и поездки", match: /dosug|turizm|turismo|santyago|camino|gastronom|vina|klub|cultur|lgoty|destination/ },
  { id: "places", title: "Где жить: районы и регионы", match: /rajony|regiony|matosinhos-zhizn|porto-vs-braga|klimat/ },
  { id: "housing", title: "Жильё: аренда и покупка", match: /arenda|kvartir|novostroj|zemli|terreno|zhile|shum|rent/ },
  { id: "health", title: "Медицина и SNS", match: /sns|utente|meditsina|saude/ },
  { id: "family", title: "Дети, школы и питомцы", match: /school|shkol|kindergarten|pets|pitomts/ },
  { id: "docs", title: "Паспорт, консульство и дела в РФ", match: /pasport|passport|konsulstv|doverennost/ },
  { id: "daily", title: "Быт, связь и услуги", match: /./ },
] as const;

export type PortugalGuideGroup = { id: string; title: string; notes: CommunityNote[] };

export function groupPortugalGuides(notes: CommunityNote[]): PortugalGuideGroup[] {
  const groups = PORTUGAL_GUIDE_GROUPS.map((g) => ({ id: g.id, title: g.title, notes: [] as CommunityNote[] }));
  for (const note of notes) {
    const haystack = note.slug.toLowerCase();
    const index = PORTUGAL_GUIDE_GROUPS.findIndex((g) => g.match.test(haystack));
    groups[index === -1 ? groups.length - 1 : index].notes.push(note);
  }
  for (const g of groups) g.notes.sort((a, b) => a.title.localeCompare(b.title, "ru"));
  return groups.filter((g) => g.notes.length > 0);
}
