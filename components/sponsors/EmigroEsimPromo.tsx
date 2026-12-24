import { ArrowRight } from "lucide-react";
import { EMIGRO_ESIM_TELEGRAM_BOT_HANDLE, withEmigroEsimUtm } from "@/lib/emigro-esim";

type Props = {
  contentId: string;
  compact?: boolean;
  className?: string;
  locale?: "ru" | "es" | "fr";
};

/** Emigro eSIM — travel internet without home-SIM roaming (facts from esim.emigro.online). */
export function EmigroEsimPromo({ contentId, compact = false, className = "", locale = "ru" }: Props) {
  const href = withEmigroEsimUtm(contentId);

  if (locale === "es") {
    if (compact) {
      return (
        <aside
          className={`rounded-xl border border-corridor-200/80 bg-corridor-50/60 px-4 py-3 text-sm text-slate-700 ${className}`}
          data-product="emigro-esim"
        >
          <p>
            <a href={href} className="font-medium text-corridor-800 underline decoration-corridor-300 underline-offset-2">
              eSIM Emigro
            </a>
            {" — datos en viaje sin roaming en tu SIM habitual: eliges país, pagas con estrellas de Telegram e instalas en casa por Wi‑Fi."}
          </p>
        </aside>
      );
    }
    return (
      <aside
        className={`overflow-hidden rounded-2xl border border-corridor-200 bg-gradient-to-br from-corridor-50 via-white to-slate-50 shadow-sm ${className}`}
        data-product="emigro-esim"
      >
        <div className="px-5 py-5 sm:px-6 sm:py-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-corridor-700/90">Servicio Emigro</p>
          <h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-900">eSIM Emigro</h3>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
            Internet en el viaje sin activar roaming: eliges país en Telegram @{EMIGRO_ESIM_TELEGRAM_BOT_HANDLE}, pagas con estrellas e
            instalas la eSIM en casa con Wi‑Fi antes del vuelo. Tu número habitual sigue activo.
          </p>
          <a href={href} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-corridor-800 hover:text-corridor-950">
            Ver eSIM Emigro
            <ArrowRight className="h-4 w-4" aria-hidden />
          </a>
        </div>
      </aside>
    );
  }

  if (locale === "fr") {
    if (compact) {
      return (
        <aside
          className={`rounded-xl border border-corridor-200/80 bg-corridor-50/60 px-4 py-3 text-sm text-slate-700 ${className}`}
          data-product="emigro-esim"
        >
          <p>
            <a href={href} className="font-medium text-corridor-800 underline decoration-corridor-300 underline-offset-2">
              eSIM Emigro
            </a>
            {" — internet en voyage sans roaming : pays au choix, paiement en étoiles Telegram, installation chez vous en Wi‑Fi."}
          </p>
        </aside>
      );
    }
    return (
      <aside
        className={`overflow-hidden rounded-2xl border border-corridor-200 bg-gradient-to-br from-corridor-50 via-white to-slate-50 shadow-sm ${className}`}
        data-product="emigro-esim"
      >
        <div className="px-5 py-5 sm:px-6 sm:py-6">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-corridor-700/90">Service Emigro</p>
          <h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-900">eSIM Emigro</h3>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
            Internet en voyage sans activer le roaming sur votre SIM : boutique Telegram @{EMIGRO_ESIM_TELEGRAM_BOT_HANDLE}, paiement en
            étoiles, installation de l&apos;eSIM chez vous en Wi‑Fi avant le départ.
          </p>
          <a href={href} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-corridor-800 hover:text-corridor-950">
            Voir eSIM Emigro
            <ArrowRight className="h-4 w-4" aria-hidden />
          </a>
        </div>
      </aside>
    );
  }

  if (compact) {
    return (
      <aside
        className={`rounded-xl border border-corridor-200/80 bg-corridor-50/60 px-4 py-3 text-sm text-slate-700 ${className}`}
        data-product="emigro-esim"
      >
        <p>
          <a href={href} className="font-medium text-corridor-800 underline decoration-corridor-300 underline-offset-2">
            eSIM от Emigro
          </a>
          {" — интернет в поездке без роуминга на основной SIM: страна в Telegram @"}
          {EMIGRO_ESIM_TELEGRAM_BOT_HANDLE}, оплата звёздами, установка профиля дома по Wi‑Fi.
        </p>
      </aside>
    );
  }

  return (
    <aside
      className={`overflow-hidden rounded-2xl border border-corridor-200 bg-gradient-to-br from-corridor-50 via-white to-slate-50 shadow-sm ${className}`}
      data-product="emigro-esim"
    >
      <div className="px-5 py-5 sm:px-6 sm:py-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-corridor-700/90">Сервис Emigro</p>
        <h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-900">eSIM от Emigro</h3>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
          Интернет в поездке без роуминга: выбираете страну в боте @{EMIGRO_ESIM_TELEGRAM_BOT_HANDLE}, платите звёздами Telegram и ставите
          eSIM дома по Wi‑Fi — номер на обычной SIM остаётся, данные идут через eSIM.
        </p>
        <a href={href} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-corridor-800 hover:text-corridor-950">
          Открыть eSIM Emigro
          <ArrowRight className="h-4 w-4" aria-hidden />
        </a>
      </div>
    </aside>
  );
}