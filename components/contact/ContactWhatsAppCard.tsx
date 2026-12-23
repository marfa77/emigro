import {
  WHATSAPP_BUSINESS_DISPLAY,
  WHATSAPP_BUSINESS_URL,
} from "@/lib/site-contact";
import type { UiLocale } from "@/lib/locale";
import { WhatsAppIcon } from "./WhatsAppIcon";

const COPY: Record<Exclude<UiLocale, "en">, { title: string; hint: string; open: string }> = {
  ru: {
    title: "WhatsApp Business",
    open: "Написать в WhatsApp",
    hint: "Португальская линия (+351) — для вопросов по сервису Emigro и направлению Португалия. Обычно отвечаем в течение 1–2 рабочих дней.",
  },
  es: {
    title: "WhatsApp Business",
    open: "Escribir por WhatsApp",
    hint: "Línea portuguesa (+351) — preguntas sobre el servicio Emigro y el corredor Portugal. Respuesta habitual en 1–2 días hábiles.",
  },
  fr: {
    title: "WhatsApp Business",
    open: "Écrire sur WhatsApp",
    hint: "Ligne portugaise (+351) — questions sur le service Emigro et le corridor Portugal. Réponse habituelle sous 1–2 jours ouvrés.",
  },
};

export function ContactWhatsAppCard({ locale }: { locale: Exclude<UiLocale, "en"> }) {
  const t = COPY[locale];

  return (
    <div className="mt-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="rounded-lg bg-emerald-100 p-3 text-emerald-700">
          <WhatsAppIcon className="h-6 w-6" />
        </div>
        <div>
          <p className="font-medium text-slate-900">{t.title}</p>
          <a
            href={WHATSAPP_BUSINESS_URL}
            className="mt-1 inline-block text-lg text-corridor-600 hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            {WHATSAPP_BUSINESS_DISPLAY}
          </a>
          <p className="mt-3 text-sm text-slate-600">{t.hint}</p>
          <a
            href={WHATSAPP_BUSINESS_URL}
            className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.open}
          </a>
        </div>
      </div>
    </div>
  );
}