import type { InvestLocale } from "@/lib/investment/golden-visa-2026";
import { investPagePath } from "@/lib/investment/golden-visa-2026";

/** Primary-source legal deltas for invest surfaces (checked 2026-12-22, Lisbon). */

export const INVEST_LEGAL_UPDATES_CHECKED = "2026-12-22";

export const HUNGARY_T1123_BODY: Record<InvestLocale, string> = {
  ru: "Обновление (22.12.2026): В парламенте Венгрии на финальном рассмотрении находится правительственный законопроект T/1123 о закрытии программы Guest Investor Program (визы и ВНЖ гостя-инвестора) с 01.01.2027. По проекту заявки, не рассмотренные до 31.12.2026, продолжат рассматриваться по текущим правилам только при подаче и оплате административного сбора до 31.12.2026; ранее выданные ВНЖ останутся действительными до конца срока, но без права продления. До принятия, подписания президентом и публикации в Magyar Közlöny закон не вступил в силу.",
  en: "Update (22 Dec 2026): Hungary's parliament is in final reading of government bill T/1123 to close the Guest Investor Program (guest-investor visa and residence) from 1 Jan 2027. Under the bill, applications not decided by 31 Dec 2026 would continue under current rules only if filed and the administrative fee is paid by 31 Dec 2026; permits already issued remain valid until expiry but cannot be renewed (including family permits). Until the bill is enacted, signed by the President and published in Magyar Közlöny, it is not in force.",
};

export const PORTUGAL_OE2027_BODY: Record<InvestLocale, string> = {
  ru: "Обновление (22.12.2026): Парламент Португалии одобрил бюджет на 2027 год (OE2027) 24.11.2026, однако закон ещё ожидает промульгации президента и публикации в Diário da República (пока не вступил в силу). По принятому тексту для заявок на Golden Visa через инвестиционные фонды, поданных с 01.05.2027, порог вложений фонда в компании со штаб-квартирой в Португалии повышается с 60% до 70% — причём в форме нового капитала или квазикапитала (вторичный рынок биржевых акций и облигаций перестанет засчитываться в эти 70%). Заявки, поданные до 30.04.2027 включительно, а также действующие ВНЖ и продления остаются на текущих правилах.",
  en: "Update (22 Dec 2026): Portugal's parliament approved the 2027 State Budget (OE2027) on 24 Nov 2026, but the law still awaits presidential promulgation and publication in the Diário da República (not yet in force). Under the adopted text, for Golden Visa fund applications filed from 1 May 2027, the fund's investment threshold in companies headquartered in Portugal rises from 60% to 70% — and only as new capital or quasi-capital (listed secondary-market equities and bonds would no longer count toward the 70%). Applications filed by 30 Apr 2027 inclusive, and existing permits and renewals, stay on current rules.",
};

export const GREECE_L5355_BODY: Record<InvestLocale, string> = {
  ru: "Налог на покупку жилья с 01.07.2027 (Закон № 5355/2026, ΦΕΚ Α' 188/13.11.2026): Для физических лиц — налоговых резидентов стран вне ЕС и ЕЭЗ ставка налога на переход права собственности при покупке жилой недвижимости повышается с 3% до 15% (с учётом муниципального сбора 3% от суммы налога — с 3,09% до 15,45%). Новая ставка применяется к окончательным договорам купли-продажи, подписанным с 01.07.2027, и распространяется на покупки жилья по программе Golden Visa (исключение действует только для льготников по ст. 42 Кодекса налогообложения имущества — покупка первого жилья).",
  en: "Residential property transfer tax from 1 Jul 2027 (Law 5355/2026, Government Gazette A' 188/13.11.2026): For individuals who are tax residents outside the EU and EEA, the transfer tax on residential real estate rises from 3% to 15% (with the 3% municipal surcharge on the tax, the effective rate rises from 3.09% to 15.45%). The new rate applies to final purchase deeds signed from 1 Jul 2027 (preliminary contracts or deposits do not lock in the old rate) and covers Golden Visa residential purchases (the only exception is the Art. 42 primary-residence exemption; commercial property and legal entities are not covered).",
};

export const INVEST_LEGAL_CTA: Record<
  "hungaryAlt" | "portugalDeadline" | "greeceTax",
  Record<InvestLocale, string>
> = {
  hungaryAlt: { ru: "Подобрать альтернативу", en: "Explore alternatives" },
  portugalDeadline: {
    ru: "Проверить, успеваете ли по текущим правилам",
    en: "Check if you qualify under current rules",
  },
  greeceTax: {
    ru: "Уточнить бюджет с учётом налога",
    en: "Clarify budget with the new tax",
  },
};

export const INVEST_LEGAL_HUB_TITLE: Record<InvestLocale, string> = {
  ru: "Обновления законодательства (22.12.2026)",
  en: "Legal updates (22 Dec 2026)",
};

export const INVEST_LEGAL_HUB_INTRO: Record<InvestLocale, string> = {
  ru: "Три изменения по первоисточникам — без путаницы «уже в силе» и «ещё в парламенте».",
  en: "Three primary-source changes — clearly separated between enacted law and bills not yet in force.",
};

export type InvestLegalUpdateKey = "hungary" | "portugal" | "greece";

export const INVEST_LEGAL_UPDATES_ORDER: InvestLegalUpdateKey[] = ["hungary", "portugal", "greece"];

export const INVEST_LEGAL_COMPARE_BLURB: Record<InvestLegalUpdateKey, Record<InvestLocale, string>> = {
  hungary: {
    ru: "Венгрия: законопроект T/1123 (финальное чтение) — закрытие Guest Investor с 01.01.2027, не в силе до публикации.",
    en: "Hungary: bill T/1123 (final reading) would close the Guest Investor Program from 1 Jan 2027; not in force until published.",
  },
  portugal: {
    ru: "Португалия: OE2027 одобрен парламентом, не в силе; с 01.05.2027 для фондового ARI — 70% нового/квазикапитала в PT-компаниях (сейчас 60%).",
    en: "Portugal: OE2027 approved by parliament, not in force; from 1 May 2027 fund-route ARI would require 70% new/quasi-capital in PT companies (60% today).",
  },
  greece: {
    ru: "Греция: Закон 5355/2026 в силе; с 01.07.2027 для физлиц — налоговых резидентов стран вне ЕС/ЕЭЗ налог на жилую недвижимость 15% на окончательных договорах.",
    en: "Greece: Law 5355/2026 in force; from 1 Jul 2027 non-EU/EEA individual tax residents pay 15% transfer tax on residential deeds.",
  },
};

export function investLegalUpdateHref(locale: InvestLocale, key: InvestLegalUpdateKey): string {
  return investPagePath(locale, key);
}

export function investLegalUpdateBody(key: InvestLegalUpdateKey): Record<InvestLocale, string> {
  if (key === "hungary") return HUNGARY_T1123_BODY;
  if (key === "portugal") return PORTUGAL_OE2027_BODY;
  return GREECE_L5355_BODY;
}

export function investLegalUpdateCtaKey(key: InvestLegalUpdateKey): keyof typeof INVEST_LEGAL_CTA {
  if (key === "hungary") return "hungaryAlt";
  if (key === "portugal") return "portugalDeadline";
  return "greeceTax";
}