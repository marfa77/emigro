import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Globe2, Sparkles } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/SiteLayout";
import { EmigroDepthStrip } from "@/components/EmigroDepthStrip";
import { RelocatorChatPromo } from "@/components/community/RelocatorChatPromo";
import { NewsBotSubscribeCta } from "@/components/news/NewsBotSubscribeCta";
import { TrackedAssistLink } from "@/components/assist/TrackedAssistLink";
import { assistBotDeepLink } from "@/lib/telegram/deep-link";
import { HubDestinationsSectionSuspense } from "@/components/hub/HubDestinationsSection";
import { WizardPulseSectionSuspense } from "@/components/wizard/WizardPulseSectionSuspense";
import { WizardNudgeBlock, WizardNudgeFloating } from "@/components/wizard/WizardNudge";
import { HeroShell } from "@/components/visuals/HeroShell";
import { HUB_WIZARD_PATH } from "@/lib/corridor/paths";
import { guidePath } from "@/lib/guides/paths";
import { listPillarGuides } from "@/lib/guides/pillar-guides";
import { getActiveNewsTopics, newsIndexPath } from "@/lib/news/topics";
import { pageMetadata, pageUrl } from "@/lib/seo";
import { buildCollectionPageItemListSchema } from "@/lib/seo/collection-schema";
import { emigroServiceJsonLd } from "@/lib/seo/global-schema";
import { PORTUGAL_FEATURED_NOTES } from "@/lib/portugal/featured-notes";
import { portugalSatellitePublicUrl, portugalSatelliteUrl, spainSatelliteUrl } from "@/lib/site-url";
import { TRANSIT_HUBS, hubKindLabel } from "@/lib/transit-hubs";
import { heroTitle } from "@/lib/ui/mobile";
import { EmigroEsimPromo } from "@/components/sponsors/EmigroEsimPromo";
import { ReadMoreFirstScreen } from "@/components/hub/ReadMoreFirstScreen";
import { resolveReadMoreLinks, RU_HUB_READ_MORE_SLUGS } from "@/lib/hub/read-more-first-screen";

export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: "Подбор ВНЖ в Европе для русскоязычных — Emigro",
  titleAbsolute: true,
  description:
    "ВНЖ и визы в Европе: подберите маршрут по паспорту, доходу и семье. Сравните инвест-программы и изучите практические гайды с официальными источниками.",
  path: "/ru",
});

export default async function RuHubPage() {
  const topics = await getActiveNewsTopics();
  const pillarGuides = listPillarGuides().slice(0, 8);
  const destinationCount = topics.length;
  const fullCorridors = topics.filter((t) => t.status === "active" && t.sitePaths);
  const developingCorridors = topics.filter((t) => t.status === "in_development" && t.sitePaths);
  const newsOnly = topics.filter((t) => t.status === "news_only");

  const itemListElements = [
    ...topics.map((t) => ({
      name: t.countryRu,
      url: pageUrl(t.sitePaths?.landing ?? newsIndexPath(t.urlSegment)),
    })),
    ...TRANSIT_HUBS.map((hub) => ({
      name: `${hub.countryRu} — ${hubKindLabel(hub.kind).toLowerCase()}`,
      url: pageUrl(hub.path),
    })),
  ];

  const readMoreLinks = resolveReadMoreLinks(RU_HUB_READ_MORE_SLUGS);
  const hubUrl = pageUrl("/ru");
  const collectionSchema = buildCollectionPageItemListSchema({
    name: "Направления релокации Emigro",
    url: hubUrl,
    description:
      "Навигатор релокации для русскоязычных: европейские коридоры ВНЖ, страны для жизни вне ЕС, транзитные хабы, wizard подбора и еженедельные новости.",
    inLanguage: "ru-RU",
    items: itemListElements.map((item) => ({ url: item.url, name: item.name })),
  });

  return (
    <>
      <SiteHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(emigroServiceJsonLd({ inLanguage: "ru-RU" })) }} />
      {collectionSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }} />
      )}
      <main className="mx-auto max-w-5xl px-4 py-10">
        <HeroShell>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm text-corridor-100">
            <Globe2 className="h-4 w-4" />
            {destinationCount} направлений
          </div>
          <h1 className={`mt-4 ${heroTitle}`}>Подбор ВНЖ в Европе по паспорту и вашей ситуации</h1>
          <p className="mt-4 max-w-2xl text-lg text-corridor-100 line-clamp-3 sm:line-clamp-none">
            Сопоставьте гражданство, доход, работу и состав семьи с программами переезда. Emigro объединяет подбор маршрута,
            сравнение инвестиционных программ и практические инструкции по странам.
          </p>
          <ReadMoreFirstScreen links={readMoreLinks} compact onHero className="mt-5 max-w-2xl" />
          <div className="mt-5 flex flex-wrap gap-3 sm:mt-8">
            <Link
              href="/ru/portugal/wizard"
              data-placement="ru_hero_portugal_wizard"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 font-medium text-corridor-900 hover:bg-corridor-50"
            >
              Португалия D8/D7 — подобрать маршрут
            </Link>
            <Link
              href={HUB_WIZARD_PATH}
              data-placement="ru_hero_hub_wizard"
              className="rounded-lg border border-white/40 px-5 py-3 font-medium text-white hover:bg-white/10"
            >
              Все страны — hub wizard
            </Link>
            <Link
              href="/ru/invest?utm_source=home&utm_medium=internal&utm_campaign=hero"
              data-placement="ru_hero_invest"
              className="rounded-lg border border-amber-200/70 bg-amber-300/10 px-5 py-3 font-medium text-amber-100 hover:bg-amber-300/20"
            >
              Есть капитал — инвест-маршруты
            </Link>
          </div>
        </HeroShell>

        <EmigroDepthStrip locale="ru" className="mt-8" />

        <EmigroEsimPromo contentId="hub_ru" compact className="mt-6" />

        <WizardNudgeBlock placement="ru_home" className="mt-8" />

        <section className="mt-10 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 sm:p-8">
          <div className="flex flex-wrap items-start gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
              <Sparkles className="h-3.5 w-3.5" />
              Коридор №1
            </span>
            <h2 className="text-2xl font-bold text-slate-900">Португалия — самый проработанный маршрут</h2>
          </div>
          <p className="mt-3 max-w-2xl text-slate-700">
            D8 digital nomad и D7 пассивный доход: pillar-гид, wizard, новости AIMA и{" "}
            <strong>живая практика</strong> (NIF, банк, аренда, биометрия) — то, чего нет
            у других коридоров.
          </p>
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            <li>
              <Link
                href={guidePath("vnj-portugaliya-d8-d7-grazhdanstvo-2026")}
                className="block rounded-lg border border-emerald-100 bg-white px-4 py-3 text-sm font-medium text-emerald-900 hover:border-emerald-300"
              >
                D8 и D7 Португалия 2026 — pillar-гид
              </Link>
            </li>
            <li>
              <Link
                href={guidePath("pervye-30-dnej-v-portugalii-2026")}
                className="block rounded-lg border border-emerald-100 bg-white px-4 py-3 text-sm font-medium text-emerald-900 hover:border-emerald-300"
              >
                Первые 30 дней: NIF, банк, AIMA
              </Link>
            </li>
            <li>
              <a
                href={portugalSatelliteUrl("/")}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-900 hover:border-teal-400"
              >
                Практика — porto.emigro.online
              </a>
            </li>
            <li>
              <Link
                href="/ru/portugal"
                className="block rounded-lg border border-emerald-100 bg-white px-4 py-3 text-sm font-medium text-emerald-900 hover:border-emerald-300"
              >
                Коридор Португалия — обзор
              </Link>
            </li>
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-slate-700">
            <span className="font-medium text-slate-900">Практика Porto / Norte:</span>{" "}
            {PORTUGAL_FEATURED_NOTES.slice(0, 6).map((note, index) => (
              <span key={note.slug}>
                {index > 0 && " · "}
                <a
                  href={portugalSatellitePublicUrl(`/notes/${note.slug}`)}
                  className="text-teal-800 underline hover:text-teal-950"
                >
                  {note.title}
                </a>
              </span>
            ))}
          </p>
        </section>

        <section className="mt-10 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-orange-50 p-6 sm:p-8">
          <div className="flex flex-wrap items-start gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-600 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
              <Sparkles className="h-3.5 w-3.5" />
              Коридор №2
            </span>
            <h2 className="text-2xl font-bold text-slate-900">Испания — digital nomad ≈ €2.442/мес (200% SMI mensual)</h2>
          </div>
          <p className="mt-3 max-w-2xl text-slate-700">
            Digital nomad visa (teletrabajo), non-lucrative, Beckham 24%: pillar-гид, wizard, новости extranjería и{" "}
            <strong>практика</strong> (NIE, TIE, аренда Valencia) на spain.emigro.online.
          </p>
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            <li>
              <Link
                href={guidePath("vnj-ispaniya-2026")}
                className="block rounded-lg border border-amber-100 bg-white px-4 py-3 text-sm font-medium text-amber-950 hover:border-amber-300"
              >
                Digital nomad Испания 2026 — pillar-гид
              </Link>
            </li>
            <li>
              <Link
                href={guidePath("pervye-30-dnej-v-ispanii-2026")}
                className="block rounded-lg border border-amber-100 bg-white px-4 py-3 text-sm font-medium text-amber-950 hover:border-amber-300"
              >
                Первые 30 дней: NIE, TIE, extranjería
              </Link>
            </li>
            <li>
              <a
                href={spainSatelliteUrl("/")}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-950 hover:border-amber-400"
              >
                Практика — spain.emigro.online
              </a>
            </li>
            <li>
              <Link
                href="/ru/spain"
                className="block rounded-lg border border-amber-100 bg-white px-4 py-3 text-sm font-medium text-amber-950 hover:border-amber-300"
              >
                Коридор Испания — обзор
              </Link>
            </li>
          </ul>
        </section>

        <WizardPulseSectionSuspense />

        <section className="mt-10">
          <h2 className="text-xl font-semibold text-slate-900">Выберите ваш паспорт</h2>
          <p className="mt-1 text-sm text-slate-500">
            Emigro — для русскоязычных за рубежом и в СНГ: смена статуса, новая страна ЕС или первый переезд.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/ru/rossiyane"
              className="group flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-corridor-300 hover:shadow-md"
            >
              <span className="text-2xl" aria-hidden>🇷🇺</span>
              <div>
                <p className="font-semibold text-slate-900">Граждане РФ</p>
                <p className="mt-0.5 text-xs text-slate-500">Origin hub — EU-коридоры, пороги, консульства</p>
              </div>
            </Link>
            <Link
              href="/ru/wizard?interest=poland,czechia,germany"
              data-placement="ru_passport_ua_wizard"
              className="group flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-corridor-300 hover:shadow-md"
            >
              <span className="text-2xl" aria-hidden>🇺🇦</span>
              <div>
                <p className="font-semibold text-slate-900">Граждане Украины</p>
                <p className="mt-0.5 text-xs text-slate-500">Wizard: TP vs ВНЖ · PL, CZ, DE</p>
              </div>
            </Link>
            <Link
              href={guidePath("belorusy-v-evropu-vnj-2026")}
              className="group flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-corridor-300 hover:shadow-md"
            >
              <span className="text-2xl" aria-hidden>🇧🇾</span>
              <div>
                <p className="font-semibold text-slate-900">Беларусь</p>
                <p className="mt-0.5 text-xs text-slate-500">ВНЖ без TP — Польша, Германия, D7/D8</p>
              </div>
            </Link>
            <Link
              href="/ru/wizard"
              data-placement="ru_passport_kz_wizard"
              className="group flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-corridor-300 hover:shadow-md"
            >
              <span className="text-2xl" aria-hidden>🇰🇿</span>
              <div>
                <p className="font-semibold text-slate-900">Казахстан</p>
                <p className="mt-0.5 text-xs text-slate-500">Wizard подбора маршрута ВНЖ</p>
              </div>
            </Link>
          </div>
        </section>

        <HubDestinationsSectionSuspense
          fullCorridors={fullCorridors}
          developingCorridors={developingCorridors}
          newsOnly={newsOnly}
        />

        {pillarGuides.length > 0 && (
          <section className="mt-14">
            <h2 className="text-2xl font-semibold text-slate-900">Гайды по релокации</h2>
            <p className="mt-2 max-w-2xl text-slate-600">
              Начните с Португалии D8/D7 — дальше pillar-разборы по digital nomad, семье, отказам и бюджету.{" "}
              <Link href="/ru/rossiyane" className="text-corridor-600 hover:underline">
                Origin hub для россиян
              </Link>
              {" · "}
              <Link href="/ru/wizard" className="text-corridor-600 hover:underline">
                Hub wizard
              </Link>
              .
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {pillarGuides.map((guide) => (
                <li key={guide.slug}>
                  <Link
                    href={guidePath(guide.slug)}
                    className="block rounded-xl border border-slate-200 bg-white px-5 py-4 text-slate-800 transition hover:border-corridor-400 hover:shadow-sm"
                  >
                    {guide.title}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/ru/guides" className="mt-4 inline-block text-sm font-medium text-corridor-600 hover:underline">
              Все гайды →
            </Link>
          </section>
        )}

        <section className="mt-14 rounded-2xl border border-corridor-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-corridor-700">Короткий ответ</p>
          <p className="mt-3 text-lg leading-relaxed text-slate-800">
            D7 от €920/мес, D8 €3 680/мес, подбор специалиста — бесплатно.{" "}
            <Link href="/ru/portugal" className="font-medium text-corridor-700 hover:underline">
              Коридор Португалии
            </Link>
            {" · "}
            <Link href="/ru/assist" className="font-medium text-corridor-700 hover:underline">
              Подбор специалиста
            </Link>
            {" · "}
            <Link href="/ru/nalogi" className="font-medium text-corridor-700 hover:underline">
              Налоги / дни
            </Link>
            .
          </p>
        </section>
        <NewsBotSubscribeCta source="homepage" className="mt-8" />
        <RelocatorChatPromo source="homepage" className="mt-8" />

        <section className="mt-14 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">Tax Year Cockpit · бесплатно</p>
              <h2 className="mt-1.5 text-xl font-bold text-slate-900">Где вы налоговый резидент в 2026?</h2>
              <p className="mt-2 max-w-lg text-slate-600">
                Дни по билетам → светофор PT/AE/IT/UK/US → сценарии и рычаги. В боте @emigro_chat_bot → Налоги.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-2 sm:items-end">
              <Link
                href="/ru/nalogi"
                data-placement="ru_homepage_nalogi"
                className="inline-flex items-center gap-2 rounded-lg bg-amber-700 px-5 py-3 font-medium text-white hover:bg-amber-800"
              >
                Открыть Налоги
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/ru/nalogi" className="text-sm font-medium text-amber-900 hover:underline">
                Как это работает →
              </Link>
            </div>
          </div>
        </section>

        <section className="mt-14 rounded-2xl border border-corridor-200 bg-gradient-to-br from-corridor-50 to-white p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-corridor-600">Emigro Assist</p>
              <h2 className="mt-1.5 text-xl font-bold text-slate-900">Нужна помощь с ВНЖ или визой?</h2>
              <p className="mt-2 max-w-lg text-slate-600">
                Опишите ситуацию — бесплатно подберём профильного партнёра по стране и задаче.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-2 sm:items-end">
              <TrackedAssistLink
                href={assistBotDeepLink()}
                placement="ru_homepage"
                linkLabel="Найти специалиста"
                className="inline-flex items-center gap-2 rounded-lg bg-corridor-700 px-5 py-3 font-medium text-white hover:bg-corridor-800"
              >
                Найти специалиста
                <ArrowRight className="h-4 w-4" />
              </TrackedAssistLink>
            </div>
          </div>
        </section>
      </main>
      <WizardNudgeFloating placement="ru_home" />
      <SiteFooter />
    </>
  );
}
