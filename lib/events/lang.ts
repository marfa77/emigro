/** Language an event is held in. Stored in outdoor_events.lang, shown on calendar cards. */
export type EventLang = "pt" | "en" | "pt+en" | "ru";

const PT_WORDS = /\b(de|para|com|não|uma|um|dos|das|na|no|em|que|ao|às|sessão|inscrição|entrada|grátis|gratuito|encontro|conversa|palestra|oficina)\b|ção\b|ções\b/gi;
const EN_WORDS = /\b(the|and|for|with|your|you|join|our|free|meetup|night|talk|event|will|this|from|about|come)\b/gi;

/**
 * Original (untranslated) title and description. Explicit mentions win; otherwise
 * Portuguese vs English function words decide. Returns null when the text is too thin.
 */
export function detectEventLang(text: string): EventLang | null {
  const t = text.toLowerCase();
  const saysEn = /in english|english[- ]speaking|em inglês|\(en\)|english only/.test(t);
  const saysPt = /em português|in portuguese|portuguese only|\(pt\)/.test(t);
  const saysBoth = /bilingu|pt\s*[/&+]\s*en|en\s*[/&+]\s*pt|english (and|&) portuguese|portuguese (and|&) english/.test(t);
  if (saysBoth || (saysEn && saysPt)) return "pt+en";
  if (saysEn) return "en";
  if (saysPt) return "pt";
  if (/[а-яё]{4,}/i.test(t) && /русск/.test(t)) return "ru";
  const pt = (t.match(PT_WORDS) || []).length;
  const en = (t.match(EN_WORDS) || []).length;
  if (pt + en < 2) return null;
  if (pt >= en * 2) return "pt";
  if (en >= pt * 2) return "en";
  return "pt+en";
}

/** Hand-written Russian descriptions say «на португальском» / «на английском». */
export function langFromRussianDescription(description: string | null | undefined): EventLang | null {
  const t = (description || "").toLowerCase();
  const pt = /на португальском|португальск\w+ и англ|английск\w+ и португ/.test(t);
  const en = /на английском|английск\w+ и португ|португальск\w+ и англ/.test(t);
  if (/английском и португальском|португальском и английском|на английском и португальском/.test(t)) return "pt+en";
  if (pt && en) return "pt+en";
  if (pt) return "pt";
  if (en) return "en";
  return null;
}

export function langLabel(lang: string | null | undefined): string | null {
  if (lang === "pt") return "на португальском";
  if (lang === "en") return "на английском";
  if (lang === "pt+en") return "англ. и порт.";
  if (lang === "ru") return "на русском";
  return null;
}

/** Name of the language for the event page's «Язык» row. */
export function langName(lang: string | null | undefined): string | null {
  if (lang === "pt") return "португальский";
  if (lang === "en") return "английский";
  if (lang === "pt+en") return "английский и португальский";
  if (lang === "ru") return "русский";
  return null;
}
