import type { SignalCluster } from "@/lib/community-notes/draft-from-signals";
import { looksLikeEphemeralPolitics } from "@/lib/community-notes/politics-news";
import type { ContentKind } from "@/lib/community-notes/types";

/** Topics auto-published from Telegram clusters (Portugal). */
export const CORE_RELOC_TOPICS = new Set([
  "nif",
  "aima",
  "arenda",
  "bank",
  "sns",
  "ciple",
  "transport",
  "sim",
  "pets",
]);

/** Topics auto-published from Telegram clusters (Spain). */
export const SPAIN_CORE_RELOC_TOPICS = new Set([
  "nie",
  "tie",
  "extranjeria",
  "empadronamiento",
  "arenda",
  "alquiler",
  "bank",
  "dnv",
  "teletrabajo",
  "autonomo",
  "valencia",
]);

const TOPIC_PATTERNS: Array<{ topic: string; re: RegExp }> = [
  { topic: "bank", re: /\b(bank|банк|сч[её]т|conta|кредитн|cart[aã]o)\b/i },
  { topic: "nif", re: /\b(nif|finanças|financas|e-fatura|e fatura|налог)\b/i },
  { topic: "aima", re: /\b(aima|agora|vng|внж|миграц)\b/i },
  { topic: "arenda", re: /\b(arenda|аренд|arrendamento|cau[cç][aã]o|fiador)\b/i },
  { topic: "sns", re: /\b(sns|utente|здоров|centro de sa[uú]de)\b/i },
  { topic: "ciple", re: /\b(ciple|caple|a2|гражданств)\b/i },
  { topic: "sim", re: /\b(sim|интернет|internet|anacom|связ)\b/i },
  { topic: "pets", re: /\b(pets|питом|dgav|собак|кошк)\b/i },
  { topic: "transport", re: /\b(metro|cp|транспорт|comboios)\b/i },
];

export const SPAIN_TOPIC_PATTERNS: Array<{ topic: string; re: RegExp }> = [
  { topic: "nie", re: /\b(nie|empadronamiento|padron|ex-15|agencia tributaria)\b/i },
  { topic: "tie", re: /\b(tie|huellas|resguardo|tarjeta de identidad)\b/i },
  { topic: "extranjeria", re: /\b(extranjer[ií]a|cita previa|sede)\b/i },
  { topic: "bank", re: /\b(bank|банк|iban|caixabank|santander|сч[её]t)\b/i },
  { topic: "arenda", re: /\b(arenda|аренд|alquiler|idealista|fianza)\b/i },
  { topic: "dnv", re: /\b(dnv|teletrabajo|digital nomad|uge|startups)\b/i },
  { topic: "autonomo", re: /\b(aut[oó]nomo|beckham|impatriado|seguridad social)\b/i },
  { topic: "valencia", re: /\b(valencia|валенс|comunidad valenciana)\b/i },
];

export const ITALY_CORE_RELOC_TOPICS = new Set([
  "codice-fiscale",
  "permesso",
  "arenda",
  "bank",
  "ssn",
  "sim",
  "milano",
]);

export const ITALY_TOPIC_PATTERNS: Array<{ topic: string; re: RegExp }> = [
  { topic: "codice-fiscale", re: /\b(codice fiscale|codice-fiscale|aa4|agenzia entrate)\b/i },
  { topic: "permesso", re: /\b(permesso|questura|kit postale|soggiorno)\b/i },
  { topic: "bank", re: /\b(bank|банк|iban|intesa|unicredit|сч[её]t)\b/i },
  { topic: "arenda", re: /\b(arenda|аренд|affitto|idealista|caparra)\b/i },
  { topic: "ssn", re: /\b(ssn|tessera sanitaria|ats|medico di base)\b/i },
  { topic: "sim", re: /\b(sim|интернет|luce|gas|arera|iliad)\b/i },
  { topic: "milano", re: /\b(milan|milano|милан|como|комо)\b/i },
];

export const THAILAND_CORE_RELOC_TOPICS = new Set([
  "dtv",
  "ltr",
  "tm30",
  "arenda",
  "bank",
  "health",
  "sim",
  "phuket",
]);

export const THAILAND_TOPIC_PATTERNS: Array<{ topic: string; re: RegExp }> = [
  { topic: "dtv", re: /\b(dtv|destination thailand visa|thai e-visa)\b/i },
  { topic: "ltr", re: /\b(ltr|long-term resident|boi thailand)\b/i },
  { topic: "tm30", re: /\b(tm30|уведомлени\w*.{0,20}прожив|immigration)\b/i },
  { topic: "bank", re: /\b(bank|банк|bangkok bank|kasikorn|сч[её]т)\b/i },
  { topic: "arenda", re: /\b(arenda|аренд|rent|lease|deposit)\b/i },
  { topic: "health", re: /\b(health|медицин|hospital|страхов)\b/i },
  { topic: "sim", re: /\b(sim|интернет|ais|dtac|true move)\b/i },
  { topic: "phuket", re: /\b(phuket|пхукет|ภูเก็ต)\b/i },
];

/** Tangential chat topics — skip auto-publish unless manually curated. */
export const SKIP_AUTO_PUBLISH_TOPICS = new Set(["school", "food"]);

/**
 * Thin / one-shot household notes — archived and never re-publish as guides.
 * Fold into a system guide (AIMA, portagens, first month) or skip entirely.
 */
export const ARCHIVE_SLUGS = new Set([
  "bank-account-portugal-2026",
  "detskiy-tort-lisabon-zakaz-2026",
  "restaurantes-condimentos-guide-2026",
  // Thin household / one-fact — removed Sep 2026
  "vozvrat-remont-tovarov-portugaliya-2026",
  "porto-free-public-transport-guide",
  "via-verde-transponder-replacement-portugal",
  "smena-adresa-nif-financas-2026",
  // Lisboa-centric NIF note → Porto guide
  "nif-lissabon-chto-puutayut",
  // Expired news / one-shot / duplicates — Oct 2026 (301 map in next.config.mjs)
  "greve-geral-portugal-aima-2026",
  "politicheskiy-krizis-ministr-neves-portugalia",
  "algarve-border-control-news-2026",
  "portugal-spain-border-control-proposal-2026",
  "lisbon-metro-cais-sodre-closure-august-2026",
  "pogodnye-preduprezhdeniya-portugalia-znoj",
  "iva-climatizacao-portugal-2026",
  "free-museums-portugal-changes-2026",
  "car-child-safety-rules-portugal-2026",
  "novye-pravila-bezopasnosti-avto-portugalia-2026",
  "ipoteka-portugal-stavki-rastut-2026",
  "mercado-imobiliario-2026-impacto-arrendamento",
  "arrendamento-jovem-porto-2026",
  "banco-de-portugal-deposit-comparator-2026",
  "portugal-justice-system-fines-2026",
  "apostille-notaries-portugal-2027",
  "maternity-care-law-change-portugal-2026",
  "abono-prenatal-automatico-portugal-2026",
  "pets-civil-protection-portugal-2026",
  "portuguese-passport-ranking-2026",
  // Misleading one-shot claims / polluted copy — fold into the maintained guides
  "sns-registration-changes-2026",
  "aima-centro-aristides-de-sousa-mendes-porto-2026",
  "social-security-contributions-portugal-risk-2026",
  "festivali-portugalii-2026-muzyka-porto-norte",
  // One-off request for event space, not a guide — Dec 2026
  "short-term-space-rental-braga-porto",
  // Week-3 merge (Dec 2026): text moved whole into the canon — scripts/portugal-merge-duplicates-2026-12.ts
  "arenda-kvartiry-braga-porto-guide",
  "how-to-rent-apartment-north-portugal-2026",
  "arenda-braga-sever-portugalii",
  "arenda-studenty-braga-guimaraes-2026",
  "utente-sns-permanente-guia-norte",
  "aima-reschedule-portugal-2026",
  "aima-residence-card-sent-abroad-2026",
  "kak-otkryt-schet-v-banke-portugalia",
  "sim-card-portugal-norte-guide-2026",
  "beauty-services-braga-porto-2026",
  "arenda-portugal-shum-i-kholod-2026",
  // Same intent as www /ru/guides/prodlenie-vnzh-portugaliya-aima-2026
  "prodlenie-vnzh-portugaliya-aima-2026",
  // Spain exchange cluster merge (Dec 2026) → lib/spain-consolidation/exchange-merge-redirects.json
  "crypto-obmen-nalichnye-ispaniya-riski-2026",
  "kriptoobmen-nalichnye-banki-ispanii-riski-2026",
  "nalichnye-obmen-kripta-ispaniya-riski-2026",
  "nalichnye-obmen-valyuty-kripta-ispaniya-riski-2026",
  "neoficialnye-obmenniki-valyut-v-ispanii-riski-2026",
  "neoficialnyi-obmen-valyut-v-ispanii-riski-2026",
  "obmen-kripto-nalichnye-banki-ispaniya-2026",
  "obmen-kriptovalyut-i-nalichnye-v-ispanii-riski-2026",
  "obmen-kripty-i-nalichnyh-v-ispanii-riski-2026",
  "obmen-kripty-i-p2p-v-ispanii-riski-2026",
  "obmen-kripty-nalichnye-banki-ispaniya-2026",
  "obmen-rub-eur-spain-risks-2026",
  "obmen-valyut-kripta-nalichnye-ispaniya-2026",
  "obmen-valyut-kripto-p2p-ispaniya-2026",
  "obmen-valyut-kriptovalyut-telegram-ispaniya-2026",
  "obmen-valyut-kripta-ispaniya-2026",
  "obmen-valyut-kriptovalyut-ispaniya-2026",
  "obmen-valyut-nalichnye-ispaniya-2026",
  "obmen-valyut-nalichnye-ispaniya-riski-2026",
  "obmen-valyut-nalichnye-kripta-ispaniya-riski-2026",
  "obmen-valyut-telegram-ispaniya-2026",
  "obmen-valyut-telegram-ispaniya-riski-2026",
  "obmen-valyut-v-ispanii-cherez-telegram-2026",
  "obmen-valyut-v-telegram-ispaniya-2026",
  "obmen-valyuty-telegram-ispania-riski-2026",
  "obmenniki-v-ispanii-riski-2026",
  "p2p-obmen-valyut-v-ispanii-riski-2026",
  "serye-obmenniki-valyut-kripta-ispaniya-2026",
  "serye-obmenniki-valyut-v-ispanii-riski-2026",
  "telegram-obmenniki-valyuty-ispaniya-2026",
  // Mis-titled preview slug (Ley 10/2010) → nalichnye-ley-7-2012-ispaniya-2026
  "nalichnye-ley-10-2010-ispaniya-2026",
]);

/**
 * Reject auto-drafts that would recreate archived thin topics.
 * Manual publish of a real system guide on related themes is still OK
 * (e.g. portagens guide, first-month checklist mentioning morada).
 */
const THIN_TOPIC_SKIP_RE =
  /возврат.{0,40}товар|гарантия.{0,40}товар|devoluç[aã]o|бесплатн\w*\s+транспорт.{0,20}порт|porto.?free.?public.?transport|via\s*verde.{0,30}(не\s+работ|broken|замен|transponder)|смен[аы]\s+адрес\w*\s+nif|smena-adresa-nif|vozvrat-remont-tovarov/i;

export function isThinHouseholdTopic(title: string, slug = ""): boolean {
  return THIN_TOPIC_SKIP_RE.test(`${title} ${slug}`);
}

/** Infer primary topic from title/slug when parser topic_hints are wrong. */
export function reconcileTopic(
  topic: string,
  title: string,
  slug: string,
  countryKey: "portugal" | "spain" | "italy" | "thailand" = "portugal"
): string {
  const text = `${title} ${slug}`;
  const patterns =
    countryKey === "spain"
      ? SPAIN_TOPIC_PATTERNS
      : countryKey === "italy"
        ? ITALY_TOPIC_PATTERNS
        : countryKey === "thailand"
          ? THAILAND_TOPIC_PATTERNS
          : TOPIC_PATTERNS;
  for (const { topic: inferred, re } of patterns) {
    if (re.test(text)) return inferred;
  }
  return topic;
}

/** Chat fluff / off-topic posts wrongly tagged as news by the parser. */
const NEWS_NOISE_RE =
  /турагент|ниче не продаю|экскурсия в ссср|утопить щенк|коробк[иае]\s+передач|bmw\s*x\d|механическ\w*\s+разблок|ikea|шампунь|отельн\w*\s+косметик|посуд[аыеу]|флакон/i;

/** Civic / relocant-relevant news worth a satellite + Threads post. */
const NEWS_RELOC_RE =
  /закон\s+о\s+граждан|aima|внж|\bvng\b|\bnif\b|гражданств|национал|транспорт|бесплатн|\bsns\b|utente|finanç|financas|миграц|виз[аыуе]|multa|штраф|метро|residenc|imigr|\bd8\b|\bd7\b|паспорт|консул|\biban\b|банк(?:овск|ир|ов)|аренд|arrendamento|номер\s+utente|agora\.imigrante|portal-renov|министерств\w*\s+внутрен|administração interna|\bmai\b/i;

/** Ignore stale channel digests sitting in status=new for months. */
const NEWS_MAX_AGE_DAYS = 45;

/** Single-signal channel digests can become news notes (unlike practice guides). */
export function isPublishableNewsCluster(
  cluster: SignalCluster,
  countryKey: "portugal" | "spain" | "italy" | "thailand" = "portugal"
): boolean {
  if (cluster.contentKind !== "news") return false;
  if (cluster.signals.length < 1) return false;

  const newest = cluster.signals
    .map((s) => new Date(s.posted_at).getTime())
    .filter((t) => Number.isFinite(t))
    .sort((a, b) => b - a)[0];
  if (newest && Date.now() - newest > NEWS_MAX_AGE_DAYS * 86_400_000) return false;

  const text = cluster.signals.map((s) => s.text).join("\n");
  if (NEWS_NOISE_RE.test(text)) return false;
  // Text must match — parser topic_hints often false-positive (auto/food on lifestyle posts).
  if (!NEWS_RELOC_RE.test(text)) return false;

  const coreTopics =
    countryKey === "spain"
      ? SPAIN_CORE_RELOC_TOPICS
      : countryKey === "italy"
        ? ITALY_CORE_RELOC_TOPICS
        : countryKey === "thailand"
          ? THAILAND_CORE_RELOC_TOPICS
        : CORE_RELOC_TOPICS;
  if (SKIP_AUTO_PUBLISH_TOPICS.has(cluster.topic) && !coreTopics.has(cluster.topic)) {
    return false;
  }
  return true;
}

export function shouldAutoPublishCluster(
  cluster: SignalCluster,
  countryKey: "portugal" | "spain" | "italy" | "thailand" = "portugal"
): boolean {
  const text = cluster.signals.map((s) => s.text).join("\n");
  if (isThinHouseholdTopic(text, cluster.topic)) {
    return false;
  }
  // Ephemeral politics/scandal → news only (never guide/tip padding).
  if (looksLikeEphemeralPolitics(text) && cluster.contentKind !== "news") {
    return false;
  }
  if (cluster.contentKind === "news") {
    return isPublishableNewsCluster(cluster, countryKey);
  }
  if (SKIP_AUTO_PUBLISH_TOPICS.has(cluster.topic)) return false;
  if (cluster.signals.length < 2) return false;
  const coreTopics =
    countryKey === "spain"
      ? SPAIN_CORE_RELOC_TOPICS
      : countryKey === "italy"
        ? ITALY_CORE_RELOC_TOPICS
        : countryKey === "thailand"
          ? THAILAND_CORE_RELOC_TOPICS
        : CORE_RELOC_TOPICS;
  if (cluster.topic === "general") return cluster.signals.length >= 5;
  return coreTopics.has(cluster.topic) || cluster.topic === "general";
}

export function isDuplicateTopic(
  topic: string,
  existingTopics: Set<string>,
  title: string
): boolean {
  if (topic !== "bank") return false;
  if (!existingTopics.has("bank")) return false;
  return /\b(bank|банк|сч[её]т|conta)\b/i.test(title);
}

export function latestSignalPostedAt(signals: { posted_at: string }[]): string {
  const sorted = signals.map((s) => s.posted_at).sort();
  return sorted[sorted.length - 1] ?? new Date().toISOString();
}

export function spotlightEligibleKinds(): ContentKind[] {
  return ["news", "lifehack", "tip", "qa", "guide"];
}
