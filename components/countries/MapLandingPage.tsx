import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteLayout";
import type { Lang } from "@/lib/countries/copy";
import { COPIES } from "@/lib/countries/copy";
import { mapLandingCopy } from "@/lib/countries/map-landing-copy";
import { countriesMapLandingPath, mapLandingStoryPreview } from "@/lib/countries/map-landing";

export function MapLandingPage({ lang }: { lang: Lang }) {
  const copy = mapLandingCopy(lang);
  const mini = COPIES[lang];
  const storyCard = mapLandingStoryPreview(lang);
  const otherLang = lang === "en" ? "ru" : "en";

  return (
    <>
      <SiteHeader locale={lang === "ru" ? "ru" : "en"} />
      <main className="mx-auto max-w-3xl px-4 pb-16 pt-8 text-corridor-900 sm:px-6">
        <p className="text-sm font-medium text-corridor-600">
          <Link href={countriesMapLandingPath(otherLang)} className="underline underline-offset-2">
            {mini.otherLang}
          </Link>
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-corridor-950 sm:text-4xl">{copy.h1}</h1>
        <p className="mt-4 text-lg leading-relaxed text-corridor-800">{copy.lead}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <a
            href={mini.botLink}
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-corridor-800 px-6 text-base font-semibold text-white hover:bg-corridor-900"
          >
            {copy.cta}
          </a>
          <span className="text-sm text-corridor-600">{copy.ctaHint}</span>
        </div>

        <section className="mt-14">
          <h2 className="text-xl font-bold">{copy.stepsTitle}</h2>
          <ol className="mt-4 space-y-6">
            {copy.steps.map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-azulejo-100 text-lg font-bold text-azulejo-800">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold">{step.title}</h3>
                  <p className="mt-1 text-corridor-700">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-14">
          <h2 className="text-xl font-bold">{copy.cardsTitle}</h2>
          <p className="mt-2 text-corridor-700">{copy.cardsLead}</p>
          <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-start">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={storyCard}
              alt={copy.storyAlt}
              width={270}
              height={480}
              className="w-[min(270px,70vw)] rounded-2xl shadow-lg ring-1 ring-corridor-200"
            />
            <div className="max-w-sm text-sm text-corridor-700">
              <p>{lang === "en" ? "Strangers scan the QR or tap the link to land here first, then open the bot." : "Незнакомцы сканируют QR или переходят по ссылке сюда, затем — в бота."}</p>
              <p className="mt-3">
                <Link href={`/${lang}/countries`} className="font-medium text-corridor-800 underline underline-offset-2">
                  {copy.alsoLink}
                </Link>
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter locale={lang === "ru" ? "ru" : "en"} />
    </>
  );
}