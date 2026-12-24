/**
 * CAPLE / CIPLE facts shared with Prep2Go marketing surfaces.
 * LAPE-FLUL 2027 calendar source: https://www.iclp.letras.ulisboa.pt/calendario-de-exames-caple/
 * Registration fee source: https://caple.letras.ulisboa.pt/inscricao.json (CIPLE preco)
 */

export const CIPLE_CAPLE_OFFICIAL_URL = "https://caple.letras.ulisboa.pt/";
export const CIPLE_LAPE_FLUL_CALENDAR_URL =
  "https://www.iclp.letras.ulisboa.pt/calendario-de-exames-caple/";
export const CIPLE_VAGAS_ALERTS_URL = "https://www.prep2go.study/ciple-a2/vagas";

/** Official CAPLE registration fee for CIPLE (EUR), verified 2026-12-24 */
export const CIPLE_REGISTRATION_FEE_EUR = 100;

export type LapeFlulCipleSession2027 = {
  /** DD.MM.YYYY — LAPE-FLUL centre exam day */
  examDate: string;
  /** DD.MM.YYYY — last day to register at LAPE-FLUL */
  registrationDeadline: string;
  /** May exam date not yet confirmed on LAPE calendar */
  examDateTbc?: boolean;
  /** CIPLE on a different day than the national CAPLE page (May, Jul, Nov at LAPE-FLUL) */
  lapeDateDiffersFromCaplePage?: boolean;
};

/** LAPE-FLUL (Lisbon FLUL centre) CIPLE A2 sessions 2027 */
export const LAPE_FLUL_CIPLE_SESSIONS_2027: LapeFlulCipleSession2027[] = [
  { examDate: "06.02.2027", registrationDeadline: "25.01.2027" },
  { examDate: "13.03.2027", registrationDeadline: "01.03.2027" },
  { examDate: "17.04.2027", registrationDeadline: "05.04.2027" },
  { examDate: "15.05.2027", registrationDeadline: "26.04.2027", examDateTbc: true, lapeDateDiffersFromCaplePage: true },
  { examDate: "19.06.2027", registrationDeadline: "04.06.2027" },
  { examDate: "17.07.2027", registrationDeadline: "29.06.2027", lapeDateDiffersFromCaplePage: true },
  { examDate: "18.09.2027", registrationDeadline: "06.09.2027" },
  { examDate: "16.10.2027", registrationDeadline: "04.10.2027" },
  { examDate: "13.11.2027", registrationDeadline: "19.10.2027", lapeDateDiffersFromCaplePage: true },
];

export const LAPE_FLUL_REGISTRATION_2027_OPENS = "5 января 2027 в 15:00 (по Лиссабону)";
export const LAPE_FLUL_REGISTRATION_2027_OPENS_EN = "5 January 2027 at 15:00 (Lisbon time)";

export function prep2GoVagasUrl(utmContent: string, medium = "guide"): string {
  const u = new URL(CIPLE_VAGAS_ALERTS_URL);
  u.searchParams.set("utm_source", "emigro");
  u.searchParams.set("utm_medium", medium);
  u.searchParams.set("utm_campaign", "ciple_vagas_alerts");
  u.searchParams.set("utm_content", utmContent);
  return u.toString();
}

/** Markdown table fragment (RU) for LAPE-FLUL 2027 CIPLE dates */
export function lapeFlulCiple2027TableMarkdownRu(): string {
  const rows = LAPE_FLUL_CIPLE_SESSIONS_2027.map((s) => {
    const exam = s.examDateTbc ? `${s.examDate}*` : s.examDate;
    const flag = s.lapeDateDiffersFromCaplePage ? " †" : "";
    return `| ${exam}${flag} | ${s.registrationDeadline} |`;
  }).join("\n");
  return `| Дата экзамена (LAPE-FLUL) | Последний день записи |\n| --- | --- |\n${rows}\n\n*15.05.2027 — data a confirmar на [календаре LAPE-FLUL](${CIPLE_LAPE_FLUL_CALENDAR_URL}). † В мае, июле и ноябре LAPE-FLUL проводит CIPLE в другой день, чем на общей странице CAPLE — это даты лиссабонского центра, не всех центров.`;
}

/** Short overlay for guides that already have a CIPLE registration block (RU markdown). */
export function lapeFlulCiple2027RegistrationOverlayRu(vagasUtmContent: string): string {
  const vagas = prep2GoVagasUrl(vagasUtmContent);
  return `**Календарь CIPLE 2027 — центр LAPE-FLUL (Лиссабон).** Проверено 24.12.2026 по [официальному календарю](${CIPLE_LAPE_FLUL_CALENDAR_URL}). Регистрация на экзамены 2027 открывается **${LAPE_FLUL_REGISTRATION_2027_OPENS}**. Сбор за регистрацию по [тарифу CAPLE](${CIPLE_CAPLE_OFFICIAL_URL}) — **€${CIPLE_REGISTRATION_FEE_EUR}** (CIPLE).

${lapeFlulCiple2027TableMarkdownRu()}

[Бесплатные оповещения Prep2Go](${vagas}) по-прежнему пригодятся для Porto, Braga и других центров — у них свои окна и даты.`;
}