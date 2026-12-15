"use client";

import type { LeadEmailLocale } from "@/lib/leads/contact-validation";

type Props = {
  id?: string;
  email: string;
  onEmailChange: (value: string) => void;
  telegramHref: string;
  locale?: LeadEmailLocale;
  label?: string;
  required?: boolean;
  error?: string | null;
  className?: string;
  inputClassName?: string;
  /** Off when the form shows its own, quieter Telegram link. */
  showTelegram?: boolean;
};

const LABELS: Record<
  LeadEmailLocale,
  { telegramTitle: string; telegramButton: string; telegramHint: string; emailHint: string }
> = {
  ru: {
    emailHint: "Только настоящий email — не @username и не телефон.",
    telegramTitle: "Или напишите в Telegram",
    telegramButton: "Открыть @emigro_chat_bot",
    telegramHint: "Нажмите Start в боте — так мы сможем ответить в личные сообщения. Ник в поле выше не работает.",
  },
  en: {
    emailHint: "A real email only — not @username or a phone number.",
    telegramTitle: "Or use Telegram",
    telegramButton: "Open @emigro_chat_bot",
    telegramHint: "Tap Start in the bot so we can reply in DM. A typed @username does not work.",
  },
  es: {
    emailHint: "Solo email real — no @username ni teléfono.",
    telegramTitle: "O por Telegram",
    telegramButton: "Abrir @emigro_chat_bot",
    telegramHint: "Pulse Start en el bot para que podamos responder en privado.",
  },
  fr: {
    emailHint: "Email réel uniquement — pas de @username ni téléphone.",
    telegramTitle: "Ou via Telegram",
    telegramButton: "Ouvrir @emigro_chat_bot",
    telegramHint: "Appuyez sur Start dans le bot pour recevoir une réponse en privé.",
  },
};

export function LeadEmailWithTelegramCta({
  id = "lead-email",
  email,
  onEmailChange,
  telegramHref,
  locale = "ru",
  label,
  required = true,
  error,
  className = "",
  inputClassName = "",
  showTelegram = true,
}: Props) {
  const copy = LABELS[locale];
  const emailLabel =
    label ??
    (locale === "en"
      ? "Email"
      : locale === "es"
        ? "Email"
        : locale === "fr"
          ? "Email"
          : "Email для ответа");

  return (
    <div className={`space-y-3 ${className}`}>
      <label className="block text-sm font-medium text-slate-800" htmlFor={id}>
        {emailLabel}
        {required ? <span className="text-red-600"> *</span> : null}
        <input
          id={id}
          type="email"
          required={required}
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          placeholder="name@mail.com"
          className={inputClassName}
        />
        <span className="mt-1 block text-xs font-normal text-slate-500">{copy.emailHint}</span>
        {error ? <p className="mt-1 text-sm text-red-700">{error}</p> : null}
      </label>

      {showTelegram ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
          <p className="text-sm font-medium text-slate-900">{copy.telegramTitle}</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">{copy.telegramHint}</p>
          <a
            href={telegramHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-corridor-600 bg-white px-4 py-2.5 text-sm font-semibold text-corridor-700 shadow-sm hover:bg-corridor-50 sm:w-auto"
          >
            {copy.telegramButton}
          </a>
        </div>
      ) : null}
    </div>
  );
}