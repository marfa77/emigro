import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { GuideOfficialSources } from "@/components/guides/GuideOfficialSources";
import { formatGuideAsOfDate } from "@/lib/guides/guide-dates";
import type { GuideTocItem } from "@/lib/guides/readable-html";
import type { GuideOfficialSource } from "@/lib/guides/types";
import type { GuideLocale } from "@/lib/locale";

const UI = {
  ru: {
    back: "Все гайды",
    updated: "Обновлено",
    minutes: (n: number) => `${n} мин чтения`,
    answer: "Короткий ответ",
    toc: "Содержание",
    related: "Читайте также",
    more: "Ещё по теме",
    wizard: "Подобрать маршрут",
    help: "Найти специалиста",
  },
  es: {
    back: "Todas las guías",
    updated: "Actualizado el",
    minutes: (n: number) => `${n} min de lectura`,
    answer: "Respuesta rápida",
    toc: "Contenido",
    related: "Guías relacionadas",
    more: "Más sobre el tema",
    wizard: "Evaluar mi ruta",
    help: "Encontrar especialista",
  },
  fr: {
    back: "Tous les guides",
    updated: "Mis à jour le",
    minutes: (n: number) => `${n} min de lecture`,
    answer: "Réponse rapide",
    toc: "Sommaire",
    related: "Guides liés",
    more: "Pour aller plus loin",
    wizard: "Évaluer mon parcours",
    help: "Trouver un spécialiste",
  },
  en: {
    back: "All guides",
    updated: "Updated",
    minutes: (n: number) => `${n} min read`,
    answer: "Quick answer",
    toc: "Contents",
    related: "Related guides",
    more: "More on this topic",
    wizard: "Check my route",
    help: "Find a specialist",
  },
} as const;

function GuideToc({ items, className }: { items: GuideTocItem[]; className?: string }) {
  return (
    <ol className={className}>
      {items.map((item) => (
        <li key={item.id}>
          <a href={`#${item.id}`} className="block py-1.5 leading-snug text-slate-700 hover:text-corridor-700">
            {item.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

type Props = {
  locale: GuideLocale;
  title: string;
  backHref: string;
  /** Country page of this guide, next to the back link. */
  hub?: { href: string; label: string };
  asOfIso?: string;
  minutes?: number;
  imagePath: string;
  /** Shown under the title, e.g. the year transition note. */
  notice?: ReactNode;
  quickAnswerBlocks: string[];
  toc: GuideTocItem[];
  articleHtml: string;
  /** Wraps the answer and the article, e.g. to track partner links inside the text. */
  wrapProse?: (prose: ReactNode) => ReactNode;
  sources?: GuideOfficialSource[];
  sourceNotes?: string[];
  /** Request form after the article, plus at most one topical offer. */
  nextStep: ReactNode;
  related: Array<{ href: string; title: string }>;
  /** Secondary blocks, collapsed. */
  more?: ReactNode;
  /** Feedback, sharing, disclaimer. */
  footer?: ReactNode;
  wizardHref?: string;
  /** Anchor of the request form on this page. */
  helpHref?: string;
  /** RU ↔ EN (or other) language link shown in the header. */
  languageAlternate?: { href: string; label: string };
};

/** Shared reading frame of RU, ES and FR guides: answer, contents, text, sources, one next step, related. */
export function GuideArticleLayout({
  locale,
  title,
  backHref,
  hub,
  asOfIso,
  minutes,
  imagePath,
  notice,
  quickAnswerBlocks,
  toc,
  articleHtml,
  wrapProse = (prose) => prose,
  sources = [],
  sourceNotes,
  nextStep,
  related,
  more,
  footer,
  wizardHref,
  helpHref,
  languageAlternate,
}: Props) {
  const t = UI[locale];
  return (
    <main className="bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <header className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div>
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium text-corridor-700">
              <Link href={backHref} className="hover:underline">
                ← {t.back}
              </Link>
              {hub ? (
                <Link href={hub.href} className="hover:underline">
                  {hub.label}
                </Link>
              ) : null}
              {languageAlternate ? (
                <Link href={languageAlternate.href} className="hover:underline" hrefLang="alternate">
                  {languageAlternate.label}
                </Link>
              ) : null}
            </p>
            <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight text-slate-950 sm:text-4xl lg:text-5xl">
              {title}
            </h1>
            <p className="mt-3 text-sm text-slate-600">
              {asOfIso ? (
                <>
                  {t.updated} <time dateTime={asOfIso}>{formatGuideAsOfDate(asOfIso, locale)}</time>
                </>
              ) : null}
              {asOfIso && minutes ? " · " : null}
              {minutes ? t.minutes(minutes) : null}
            </p>
            {notice}
          </div>
          <div className="relative hidden aspect-[16/10] overflow-hidden rounded-2xl lg:block">
            <Image src={imagePath} alt={title} fill sizes="300px" className="object-cover" />
          </div>
        </header>

        <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_260px]">
          <div className="min-w-0">
            {wrapProse(
              <>
                {quickAnswerBlocks.length > 0 && (
                  <section className="rounded-2xl border border-corridor-200 bg-corridor-50 p-5 sm:p-7">
                    <p className="text-sm font-semibold text-corridor-700">{t.answer}</p>
                    {quickAnswerBlocks.map((html) => (
                      <p
                        key={html.slice(0, 48)}
                        className="mt-2 text-lg leading-8 text-slate-800 [&_strong]:font-semibold [&_strong]:text-slate-950"
                        dangerouslySetInnerHTML={{ __html: html }}
                      />
                    ))}
                  </section>
                )}
                {toc.length > 1 && (
                  <details className="mt-4 rounded-2xl border border-slate-200 bg-white px-5 lg:hidden">
                    <summary className="cursor-pointer py-4 font-semibold text-slate-900">{t.toc}</summary>
                    <GuideToc items={toc} className="pb-4 text-base" />
                  </details>
                )}
                <article
                  className="guide-article prose prose-lg prose-slate mt-8 max-w-none prose-strong:text-slate-950 sm:rounded-2xl sm:border sm:border-slate-200 sm:bg-white sm:p-8 lg:p-10"
                  dangerouslySetInnerHTML={{ __html: articleHtml }}
                />
              </>
            )}

            <GuideOfficialSources sources={sources} notes={sourceNotes} locale={locale} />

            <div className="mt-8">{nextStep}</div>

            {related.length > 0 && (
              <section className="mt-10">
                <h2 className="text-xl font-semibold text-slate-950">{t.related}</h2>
                <ul className="mt-3 divide-y divide-slate-200 border-y border-slate-200">
                  {related.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="block py-3.5 font-medium leading-snug text-slate-900 hover:text-corridor-700"
                      >
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {more ? (
              <details className="mt-6 rounded-2xl border border-slate-200 bg-white px-5">
                <summary className="cursor-pointer py-4 font-semibold text-slate-900">{t.more}</summary>
                <div className="pb-5">{more}</div>
              </details>
            ) : null}

            {footer}
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto">
              {toc.length > 1 && (
                <nav aria-label={t.toc}>
                  <p className="font-semibold text-slate-900">{t.toc}</p>
                  <GuideToc items={toc} className="mt-2 text-sm" />
                </nav>
              )}
              {helpHref ? (
                <a
                  href={helpHref}
                  className="mt-5 block rounded-lg bg-corridor-600 px-4 py-3 text-center text-sm font-medium text-white hover:bg-corridor-700"
                >
                  {t.help}
                </a>
              ) : null}
              {wizardHref ? (
                <Link
                  href={wizardHref}
                  className="mt-2 block rounded-lg border border-corridor-200 bg-white px-4 py-3 text-center text-sm font-medium text-corridor-700 hover:bg-corridor-50"
                >
                  {t.wizard}
                </Link>
              ) : null}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
