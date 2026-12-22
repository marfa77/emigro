import type { GuideOfficialSource } from "@/lib/guides/load";
import type { GuideLocale } from "@/lib/locale";

export function GuideOfficialSources({
  sources,
  notes = [],
  locale = "ru",
}: {
  sources: GuideOfficialSource[];
  /** Source lines without a link of their own, as inline HTML. */
  notes?: string[];
  locale?: GuideLocale;
}) {
  if (sources.length === 0 && notes.length === 0) return null;

  const title =
    locale === "es"
      ? "Fuentes oficiales"
      : locale === "fr"
        ? "Sources officielles"
        : locale === "en"
          ? "Official sources"
          : "Официальные источники";
  const blurb =
    locale === "es"
      ? "Verifique umbrales y trámites en la fecha de presentación — enlaces a las fuentes primarias:"
      : locale === "fr"
        ? "Vérifiez seuils et démarches à la date du dépôt — liens vers les sources primaires :"
        : locale === "en"
          ? "Check thresholds and procedures on the day you file — primary-source links:"
          : "Проверяйте пороги и процедуры на дату подачи — ссылки на первоисточники:";

  return (
    <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm ring-1 ring-slate-950/5">
      <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{blurb}</p>
      <ul className="mt-5 space-y-3">
        {sources.map((source) => (
          <li key={source.url}>
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-corridor-700 underline decoration-corridor-200 underline-offset-2 hover:text-corridor-900"
            >
              {source.label}
            </a>
            {source.note ? <span className="text-slate-700"> — {source.note}</span> : null}
            <span className="mt-1 block truncate text-xs text-slate-500">{source.url}</span>
          </li>
        ))}
      </ul>
      {notes.length > 0 ? (
        <ul className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm leading-relaxed text-slate-700">
          {notes.map((html) => (
            <li key={html.slice(0, 80)} dangerouslySetInnerHTML={{ __html: html }} />
          ))}
        </ul>
      ) : null}
    </section>
  );
}
