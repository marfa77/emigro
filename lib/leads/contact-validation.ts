/**
 * Web lead forms: reachable only via a valid email or @emigro_chat_bot /start (chat_id).
 * Typed @username and phone numbers are rejected in the email field.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Loose phone / messenger digit patterns users paste into the contact field. */
const PHONE_LIKE_RE = /^\+?[0-9][0-9\s().-]{6,24}$/;

export type LeadEmailRejectCode = "empty" | "telegram_handle" | "phone" | "invalid";

export type LeadEmailValidation =
  | { ok: true; email: string }
  | { ok: false; code: LeadEmailRejectCode };

export function looksLikeTelegramHandle(value: string): boolean {
  const v = value.trim();
  if (v.startsWith("@")) return true;
  if (/^tg:\/\//i.test(v)) return true;
  return /(?:^|\/\/)(?:t\.me|telegram\.me)\//i.test(v);
}

export function looksLikePhoneContact(value: string): boolean {
  const v = value.trim();
  if (!v || v.includes("@")) return false;
  return PHONE_LIKE_RE.test(v);
}

/** Server and client: reject @username / phone / garbage; accept a real email. */
export function validateLeadEmail(raw: string): LeadEmailValidation {
  const value = raw.trim();
  if (!value) return { ok: false, code: "empty" };
  if (looksLikeTelegramHandle(value)) return { ok: false, code: "telegram_handle" };
  if (looksLikePhoneContact(value)) return { ok: false, code: "phone" };
  if (!EMAIL_RE.test(value)) return { ok: false, code: "invalid" };
  return { ok: true, email: value };
}

export type LeadEmailLocale = "ru" | "en" | "es" | "fr";

const EMAIL_ERRORS: Record<LeadEmailLocale, Record<LeadEmailRejectCode, string>> = {
  ru: {
    empty: "Укажите email, чтобы мы могли ответить.",
    telegram_handle:
      "Ник @username в поле email не подходит — бот не может написать первым. Нажмите кнопку «Написать @emigro_chat_bot» и нажмите Start в Telegram, либо введите настоящий email.",
    phone: "Телефон нам не нужен — укажите email или откройте @emigro_chat_bot через кнопку ниже.",
    invalid: "Похоже, это не email. Пример: name@mail.com",
  },
  en: {
    empty: "Enter your email so we can reply.",
    telegram_handle:
      "A @username is not a valid email — bots cannot DM first. Use the @emigro_chat_bot button and tap Start, or enter a real email.",
    phone: "We do not need a phone number — use email or open @emigro_chat_bot via the button below.",
    invalid: "This does not look like an email. Example: name@mail.com",
  },
  es: {
    empty: "Indique su email para poder responderle.",
    telegram_handle:
      "Un @username no vale como email — el bot no puede escribirle primero. Use el botón de @emigro_chat_bot y pulse Start, o escriba un email real.",
    phone: "No necesitamos teléfono — use email o abra @emigro_chat_bot con el botón.",
    invalid: "No parece un email. Ejemplo: name@mail.com",
  },
  fr: {
    empty: "Indiquez votre email pour que nous puissions répondre.",
    telegram_handle:
      "Un @username n'est pas un email — le bot ne peut pas vous écrire en premier. Utilisez le bouton @emigro_chat_bot et Start, ou saisissez un vrai email.",
    phone: "Pas besoin de téléphone — email ou @emigro_chat_bot via le bouton ci-dessous.",
    invalid: "Cela ne ressemble pas à un email. Ex. : name@mail.com",
  },
};

export function leadEmailErrorMessage(code: LeadEmailRejectCode, locale: LeadEmailLocale = "ru"): string {
  return EMAIL_ERRORS[locale][code];
}

/** API helpers return plain Russian unless the route is locale-aware. */
export function assertValidLeadEmail(raw: string): { email: string } | { error: string; code: LeadEmailRejectCode } {
  const result = validateLeadEmail(raw);
  if (!result.ok) {
    return { error: leadEmailErrorMessage(result.code, "ru"), code: result.code };
  }
  return { email: result.email };
}