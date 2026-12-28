import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CaminoGoingSection } from "@/components/camino/CaminoGoingSection";
import { CaminoSectionHeading } from "@/components/camino/CaminoSectionHeading";
import { SiteFooter, SiteHeader } from "@/components/SiteLayout";
import { HeroShell } from "@/components/visuals/HeroShell";
import {
  CAMINO_GUIDE_SLUG,
  CAMINO_HUB_PATH,
  CAMINO_OG_IMAGE,
  CAMINO_SPRING_DAYS,
  CAMINO_TELEGRAM_GROUP_URL,
  CAMINO_VIKTORIA_STORY_SLUG,
} from "@/lib/camino/community";
import { guidePath, loadGuide } from "@/lib/guides/load";
import { STORY_GENRE_LABELS } from "@/lib/stories/genres";
import { loadStory } from "@/lib/stories/load";
import { storyPath, storySubmitPath } from "@/lib/stories/paths";
import { buildBreadcrumbSchema } from "@/lib/seo/corridor-page-seo";
import { withAiMetadata } from "@/lib/seo/llm-meta";
import { fitMetaDescription, fitSeoTitlePart, pageMetadata, pageUrl } from "@/lib/seo";

const COASTAL_MAP = "/images/community-notes/inline/camino-portugues/coastal-map.webp";

const TOC = [
  { id: "pohod", label: "1. Весенний поход" },
  { id: "guide", label: "2. Гайд" },
  { id: "stories", label: "3. Истории" },
  { id: "who", label: "4. Кто идёт" },
  { id: "chat", label: "5. Общий чат" },
] as const;

function formatRuDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

const aiDescription =
  "Сообщество весеннего Camino Português из Порту: 15–27 апреля 2027, Coastal + Variante Espiritual, гайд Emigro, истории паломников, «Я иду» через Telegram и приватный чат участников.";

export const metadata: Metadata = withAiMetadata(
  pageMetadata({
    title: fitSeoTitlePart("Камино из Порту весной 2027: сообщество"),
    description: fitMetaDescription(
      "Путь Сантьяго из Порту 15–27 апреля 2027: маршрут по дням, гайд Emigro, истории Camino, кто идёт (Telegram) и общий чат паломников."
    ),
    path: CAMINO_HUB_PATH,
    ogImage: CAMINO_OG_IMAGE,
    ogImageAlt: "Камино из Порту — карта берегового маршрута",
  }),
  { aiDescription, aiCategory: "relocation-practice", path: CAMINO_HUB_PATH }
);

export default function CaminoCommunityPage() {
  const hubUrl = pageUrl(CAMINO_HUB_PATH);
  const guide = loadGuide(CAMINO_GUIDE_SLUG);
  const guideHref = guidePath(CAMINO_GUIDE_SLUG);
  const story = loadStory(CAMINO_VIKTORIA_STORY_SLUG);
  const submitHref = storySubmitPath({ guide: CAMINO_GUIDE_SLUG });

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Emigro", item: pageUrl("/ru") },
    { name: "Камино", item: hubUrl },
  ]);

  const guideTitle =
    guide?.title?.replace(/\s+/g, " ").trim() ||
    "Путь Сантьяго из Порту: иду впервые 15–27 апреля 2027 — можно со мной";
  const guideMinutes = guide?.estimated_minutes;
  const guideModified = guide?.date_modified ? formatRuDate(guide.date_modified) : null;

  return (
    <>
      <SiteHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:py-10">
        <nav className="text-sm text-slate-500">
          <Link href="/ru" className="text-corridor-600 hover:underline">
            Emigro
          </Link>
          <span className="mx-2">/</span>
          <span>Камино</span>
        </nav>

        <HeroShell
          className="mt-5"
          visual={
            <div className="overflow-hidden rounded-xl border-4 border-white/85 bg-white shadow-lg">
              <Image
                src={COASTAL_MAP}
                alt="Карта берегового пути из Порту в Сантьяго"
                width={600}
                height={400}
                className="h-auto w-full"
                priority
              />
            </div>
          }
        >
          <span className="inline-block rounded-full border border-white/25 bg-white/15 px-3 py-0.5 text-sm font-semibold tracking-wide">
            Camino Português · весна 2027
          </span>
          <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            Камино из Порту, 15–27 апреля 2027
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-corridor-100">
            Здесь собираются те, кто хочет пройти Путь Сантьяго из Порту этой весной. Можно прочитать гайд и истории тех,
            кто уже ходил, посмотреть, кто идёт, и договориться между собой.
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <a
              href="#pohod"
              className="inline-flex items-center rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-corridor-900"
            >
              Маршрут и формат
            </a>
            <a
              href="#chat"
              className="inline-flex items-center rounded-full border border-white/45 px-4 py-2.5 text-sm font-semibold text-white"
            >
              Общий чат
            </a>
            <a
              href="#add-story"
              className="inline-flex items-center rounded-full border border-white/45 px-4 py-2.5 text-sm font-semibold text-white"
            >
              Добавить свою историю
            </a>
          </div>
        </HeroShell>

        <nav className="mt-5 flex flex-wrap gap-2" aria-label="Разделы страницы">
          {TOC.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm text-slate-700 hover:border-corridor-200 hover:text-corridor-800"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <section id="pohod" className="mt-6 scroll-mt-20 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <CaminoSectionHeading n={1}>Весенний поход 15–27 апреля 2027</CaminoSectionHeading>
          <p className="mt-3 text-[17px] leading-relaxed text-slate-700">
            Выход от собора Sé в Порту в четверг, 15 апреля 2027. Финиш на площади Обрадойро в Сантьяго 26 или 27 апреля.
            Маршрут идёт по берегу: Coastal (Senda Litoral), а после Понтеведры сворачивает на Variante Espiritual.
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { b: "15–27 апреля", s: "2027, старт в Порту" },
              { b: "12 дней", s: "по 16–27 км в день" },
              { b: "около 265 км", s: "пешком" },
              { b: "28 км", s: "на лодке Traslatio по реке Улья" },
            ].map((fact) => (
              <div key={fact.b} className="rounded-xl border border-corridor-200 bg-corridor-50 px-4 py-3">
                <b className="block text-lg font-semibold text-corridor-900">{fact.b}</b>
                <span className="mt-1 block text-xs text-slate-600">{fact.s}</span>
              </div>
            ))}
          </div>

          <h3 className="mt-7 text-lg font-semibold text-slate-950">Как идём</h3>
          <p className="mt-2 text-[17px] leading-relaxed text-slate-700">
            Никакой группы с гидом. Днём каждый идёт своим шагом, вечером можно поужинать вместе, ночлег каждый выбирает
            сам. Пройти можно весь путь или только часть.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <b className="block text-base text-slate-950">Весь путь</b>
              <p className="mt-1.5 text-[15px] text-slate-700">Из Порту 15 апреля, двенадцать дней до Сантьяго.</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <b className="block text-base text-slate-950">Часть пути</b>
              <p className="mt-1.5 text-[15px] text-slate-700">
                В гайде как удобный вариант назван Виго, 21 апреля: оттуда шесть дней и как раз последние сто километров,
                которых достаточно для Компостелы.
              </p>
            </div>
          </div>

          <h3 className="mt-7 text-lg font-semibold text-slate-950">Маршрут по дням</h3>
          <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[520px] border-collapse text-sm">
              <thead>
                <tr className="bg-slate-100 text-left">
                  <th className="px-3.5 py-2.5 font-semibold text-slate-900">День</th>
                  <th className="px-3.5 py-2.5 font-semibold text-slate-900">Дата</th>
                  <th className="px-3.5 py-2.5 font-semibold text-slate-900">Отрезок</th>
                  <th className="px-3.5 py-2.5 font-semibold text-slate-900">Км</th>
                </tr>
              </thead>
              <tbody>
                {CAMINO_SPRING_DAYS.map((row) => (
                  <tr key={row.day} className={row.highlightVigo ? "bg-amber-50" : undefined}>
                    <td className="border-t border-slate-100 px-3.5 py-2.5 font-semibold text-slate-900">{row.day}</td>
                    <td className="border-t border-slate-100 px-3.5 py-2.5 font-semibold text-slate-900 whitespace-nowrap">
                      {row.dateLabel}
                    </td>
                    <td className="border-t border-slate-100 px-3.5 py-2.5 text-slate-700">{row.segment}</td>
                    <td className="border-t border-slate-100 px-3.5 py-2.5 text-slate-700 whitespace-nowrap">{row.km}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2.5 text-sm text-slate-500">
            Дни, километры и ночлег по каждому дню есть в{" "}
            <Link href={guideHref} className="text-corridor-600 hover:underline">
              гайде
            </Link>
            . С Виго (выделен) начинаются последние сто километров.
          </p>
        </section>

        <section id="guide" className="mt-6 scroll-mt-20 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <CaminoSectionHeading n={2}>Гайд</CaminoSectionHeading>
          <div className="mt-5 rounded-2xl border border-corridor-200 bg-corridor-50 p-5 sm:p-6">
            <h3 className="text-xl font-semibold leading-snug text-slate-950">
              <Link href={guideHref} className="hover:text-corridor-800 hover:underline">
                {guideTitle}
              </Link>
            </h3>
            <p className="mt-2 text-base leading-relaxed text-slate-700">
              Подробный план по дням: что по пути, где спать, где ставить печати, где бронировать лодки и ночлег, что взять с
              собой, сколько это стоит и как получить Компостелу.
            </p>
            {guideModified ? (
              <p className="mt-2 text-sm text-slate-500">
                Обновлён {guideModified}
                {guideMinutes ? ` · около ${guideMinutes} минут чтения` : null}
              </p>
            ) : null}
            <div className="mt-4">
              <Link
                href={guideHref}
                className="inline-flex rounded-[10px] bg-corridor-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-corridor-700"
              >
                Открыть гайд
              </Link>
            </div>
          </div>
        </section>

        <section id="stories" className="mt-6 scroll-mt-20 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <CaminoSectionHeading n={3}>Истории Камино</CaminoSectionHeading>
          <p className="mt-3 text-[17px] leading-relaxed text-slate-700">Рассказы тех, кто уже прошёл этот путь.</p>

          {story ? (
            <article className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-900">
                  {STORY_GENRE_LABELS[story.genre]}
                </span>
                <span className="text-sm text-slate-500">Проверено Emigro</span>
              </div>
              <h3 className="mt-3 text-xl font-semibold text-slate-950">
                <Link href={storyPath(story.slug)} className="hover:text-corridor-800 hover:underline">
                  {story.title}
                </Link>
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate-700">{story.excerpt}</p>
              <p className="mt-2 text-sm text-slate-500">
                {story.author_display} · {story.country}
              </p>
              <div className="mt-4">
                <Link
                  href={storyPath(story.slug)}
                  className="inline-flex rounded-[10px] border border-corridor-200 bg-white px-4 py-2.5 text-sm font-semibold text-corridor-700 hover:bg-corridor-50"
                >
                  Читать историю
                </Link>
              </div>
            </article>
          ) : null}

          <div
            id="add-story"
            className="mt-6 scroll-mt-20 rounded-2xl border border-corridor-200 bg-corridor-50 p-5 sm:p-6"
          >
            <h3 className="text-xl font-semibold text-slate-950">Добавить свою историю</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-slate-700">
              Прошли Камино или идёте сейчас? Расскажите, как это было: какой маршрут, сколько дней, что запомнилось, что бы
              сделали иначе. Можно коротко.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Link
                href={submitHref}
                className="inline-flex rounded-[10px] bg-corridor-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-corridor-700"
              >
                Отправить историю
              </Link>
              <span className="text-sm text-slate-600">Перед публикацией итоговый вариант покажут автору.</span>
            </div>
          </div>
        </section>

        <section id="who" className="mt-6 scroll-mt-20 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <CaminoSectionHeading n={4}>Кто идёт</CaminoSectionHeading>
          <p className="mt-3 text-[17px] leading-relaxed text-slate-700">
            Собираетесь на весенний поход из Порту, 15–27 апреля 2027? Нажмите «Я иду». Вход через Telegram, как в календаре
            Порту. Другие увидят ваше имя и аватар.
          </p>
          <CaminoGoingSection />
        </section>

        <section id="chat" className="mt-6 scroll-mt-20 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <CaminoSectionHeading n={5}>Общий чат</CaminoSectionHeading>
          <p className="mt-3 text-[17px] leading-relaxed text-slate-700">
            Место, где участники сами договариваются: кто когда выходит, где ночевать, где встретиться вечером.
          </p>
          <div className="mt-4 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center">
            <div className="text-3xl" aria-hidden>
              💬
            </div>
            <p className="mt-2 text-lg font-semibold text-slate-900">Путь Камино из Порту · весна 2027</p>
            <p className="mx-auto mt-2 max-w-md text-[15px] text-slate-600">
              Приватная группа в Telegram. Сюда можно войти по ссылке-приглашению.
            </p>
            <div className="mt-5 flex justify-center">
              <a
                href={CAMINO_TELEGRAM_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex rounded-[10px] bg-corridor-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-corridor-700"
              >
                Войти в группу
              </a>
            </div>
          </div>
        </section>

        <nav className="mt-10 flex flex-wrap gap-4 border-t border-slate-200 pt-8 text-sm text-slate-600">
          <Link href="/ru/guides" className="hover:text-corridor-700">
            Гайды
          </Link>
          <Link href="/ru/stories" className="hover:text-corridor-700">
            Истории
          </Link>
          <Link href={guideHref} className="hover:text-corridor-700">
            Гайд по Камино из Порту
          </Link>
        </nav>
      </main>
      <SiteFooter />
    </>
  );
}