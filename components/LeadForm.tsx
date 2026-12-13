"use client";

import Link from "next/link";
import { useState } from "react";
import { trackEvent } from "@/lib/analytics/client";
import { LeadEmailWithTelegramCta } from "@/components/leads/LeadEmailWithTelegramCta";
import { leadEmailErrorMessage, validateLeadEmail } from "@/lib/leads/contact-validation";
import { webLeadBotDeepLink } from "@/lib/telegram/deep-link";
import { formField } from "@/lib/ui/mobile";

interface LeadFormProps {
  corridorSlug: string;
  sessionId?: string;
  programSlugs: string[];
  defaultPassport?: string;
  countryRu?: string;
}

export function LeadForm({ corridorSlug, sessionId, programSlugs, defaultPassport, countryRu = "Португалии" }: LeadFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>(programSlugs.slice(0, 2));
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setEmailError(null);
    const validated = validateLeadEmail(email);
    if (!validated.ok) {
      setEmailError(leadEmailErrorMessage(validated.code, "ru"));
      setStatus("idle");
      return;
    }
    try {
      const res = await fetch(`/api/v1/corridors/${corridorSlug}/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId,
          name,
          email: validated.email,
          notes,
          passport_iso2: defaultPassport ?? "RU",
          selected_program_slugs: selected,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      trackEvent("lead_submitted", {
        corridor_slug: corridorSlug,
        session_id: sessionId ?? "",
        programs: selected.join(","),
      });
      setStatus("done");
      setMessage("Заявка отправлена. Мы свяжемся с выбранными фирмами из справочника.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Ошибка";
      trackEvent("lead_error", { corridor_slug: corridorSlug, message: msg });
      setStatus("error");
      setMessage(msg);
    }
  }

  if (status === "done") {
    return <p className="rounded-lg bg-green-50 p-4 text-green-800">{message}</p>;
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
      <h3 className="text-lg font-semibold">Запросить контакты из справочника</h3>
      <p className="text-sm text-slate-600">
        Список фирм из справочника после подбора маршрута. Нужен специалист под ваш случай —{" "}
        <Link href="/ru/assist" className="text-corridor-600 hover:underline">
          подберём бесплатно
        </Link>
        .
      </p>

      <input
        required
        placeholder="Имя"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className={formField}
      />
      <LeadEmailWithTelegramCta
        email={email}
        onEmailChange={setEmail}
        telegramHref={webLeadBotDeepLink({ source: `corridor_${corridorSlug}` })}
        error={emailError}
        inputClassName={formField}
      />
      <textarea
        placeholder="Комментарий"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        className={formField}
        rows={3}
      />

      <fieldset>
        <legend className="text-sm font-medium">Интересующие маршруты</legend>
        <div className="mt-2 space-y-1">
          {programSlugs.map((slug) => (
            <label key={slug} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={selected.includes(slug)}
                onChange={(e) => {
                  setSelected((prev) =>
                    e.target.checked ? [...prev, slug] : prev.filter((s) => s !== slug)
                  );
                }}
              />
              {slug}
            </label>
          ))}
        </div>
      </fieldset>

      {status === "error" && <p className="text-sm text-red-600">{message}</p>}

      <button
        type="submit"
        disabled={status === "loading"}
        className="w-full rounded-lg bg-corridor-600 py-3 font-medium text-white hover:bg-corridor-700 disabled:opacity-60"
      >
        {status === "loading" ? "Отправка..." : "Запросить контакты"}
      </button>
      <p className="text-xs text-slate-500">
        Отправляя форму, вы соглашаетесь с{" "}
        <Link href="/ru/privacy" className="text-corridor-600 hover:underline">
          политикой конфиденциальности
        </Link>{" "}
        и передачей контактов выбранным фирмам из справочника для обработки заявки.
      </p>
    </form>
  );
}
