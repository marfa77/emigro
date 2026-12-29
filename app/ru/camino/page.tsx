import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CaminoGoingSection } from "@/components/camino/CaminoGoingSection";
import { CaminoRoute } from "@/components/camino/CaminoRoute";
import { SiteFooter, SiteHeader } from "@/components/SiteLayout";
import {
  CAMINO_GUIDE_SLUG,
  CAMINO_HUB_PATH,
  CAMINO_OG_IMAGE,
  CAMINO_TELEGRAM_GROUP_URL,
  CAMINO_VIKTORIA_STORY_SLUG,
} from "@/lib/camino/community";
import { guidePath, loadGuide } from "@/lib/guides/load";
import { loadStory } from "@/lib/stories/load";
import { storyPath, storySubmitPath } from "@/lib/stories/paths";
import { buildBreadcrumbSchema } from "@/lib/seo/corridor-page-seo";
import { withAiMetadata } from "@/lib/seo/llm-meta";
import { calFontClass } from "@/lib/ui/calendar-fonts";
import { fitMetaDescription, fitSeoTitlePart, pageMetadata, pageUrl } from "@/lib/seo";

const HERO_PHOTO = "/images/stories/viktoria-khlystun-camino-porto/blog-5.jpg";
const STORY_PHOTO = "/images/stories/viktoria-khlystun-camino-porto/blog-14.jpg";

/** Answers a first-timer needs before deciding. Figures come from the Camino guide. */
const BEFORE_YOU_DECIDE = [
  {
    q: "Справлюсь, если никогда так не ходил?",
    a: "Автор гайда тоже идёт впервые. В день выходит 15–27 км, серьёзный подъём один, на десятый день. Идти можно в своём темпе: догонять никого не нужно.",
  },
  {
    q: "Сколько это стоит?",
    a: "Около €500–690 за двенадцать дней, если ночевать в альберге, и €1 140–1 610 с отдельными комнатами. Сюда входят ночлег, еда, обе лодки и автобус обратно в Порту.",
  },
  {
    q: "Это организованная группа?",
    a: "Нет. Гида нет, ночлег каждый бронирует сам. Днём идём кто как хочет, вечером можно поужинать вместе.",
  },
  {
    q: "Что забронировать заранее?",
    a: "К началу марта ночлег в Ойе или Моугаше и в Сантьяго. Лодку по Улье примерно за неделю, когда известно время прилива. Остальное за день-два.",
  },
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
    ogImageAlt: "Камино из Порту: маяк в устье Дору, первый день пути",
  }),
  { aiDescription, aiCategory: "relocation-practice", path: CAMINO_HUB_PATH }
);

export default function CaminoCommunityPage() {
  const guide = loadGuide(CAMINO_GUIDE_SLUG);
  const guideHref = guidePath(CAMINO_GUIDE_SLUG);
  const story = loadStory(CAMINO_VIKTORIA_STORY_SLUG);
  const guideModified = guide?.date_modified ? formatRuDate(guide.date_modified) : null;

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Emigro", item: pageUrl("/ru") },
    { name: "Камино", item: pageUrl(CAMINO_HUB_PATH) },
  ]);

  return (
    <>
      <SiteHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <main className={`${calFontClass} bg-white text-[17px] text-granite-900`}>
        <section className="relative isolate flex min-h-[max(660px,calc(100svh-73px))] flex-col overflow-hidden bg-[#a9adbd] md:min-h-[660px]">
          <Image
            src={HERO_PHOTO}
            alt="Маяк Фелгейраш и волны в устье Дору, Порту"
            fill
            priority
            sizes="(min-width: 1400px) 100vw, 1600px"
            className="-z-10 object-cover object-[27%_100%]"
          />
          <div className="mx-auto flex w-full max-w-5xl grow flex-col px-4 pb-5 pt-9 md:pb-16 md:pt-16">
            {/* The lighthouse stands left of centre: text goes to its right, on phones above it. */}
            <h1 className="max-w-xl font-cal-display text-[32px] font-bold leading-[1.15] tracking-tight text-azulejo-900 md:ml-[42%] md:text-[46px] lg:text-[52px]">
              Пойдём Камино из Порту вместе
            </h1>
            <p className="mt-4 max-w-xl text-lg font-medium leading-snug text-azulejo-900 md:ml-[42%] md:mt-5 md:text-xl md:leading-relaxed">
              Выходим 15 апреля 2027 года от собора в Порту. Двенадцать дней и около 265 километров: сначала вдоль океана,
              потом через Галисию до Сантьяго.
            </p>
            <div className="mt-auto flex flex-wrap items-center gap-3 md:ml-[42%] md:mt-7">
              <a
                href="#who"
                className="inline-flex min-h-[52px] items-center rounded-full bg-eletrico-400 px-8 text-lg font-bold text-azulejo-900 hover:bg-eletrico-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azulejo-900"
              >
                Я иду
              </a>
              <a
                href="#pohod"
                className="inline-flex min-h-[52px] items-center rounded-full bg-white px-6 font-semibold text-azulejo-900 hover:bg-azulejo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azulejo-900"
              >
                Посмотреть маршрут
              </a>
            </div>
          </div>
          <p className="self-end rounded-tl-lg bg-white/90 px-3 py-1.5 text-xs text-granite-700">
            Порту, первый день пути. Фото: Виктория Хлыстун
          </p>
        </section>

        <section id="who" className="scroll-mt-4 bg-eletrico-400">
          <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:py-16 md:grid-cols-2 md:gap-12">
            <div>
              <h2 className="font-cal-display text-[26px] font-bold leading-tight text-azulejo-900 sm:text-4xl">Кто идёт</h2>
              <p className="mt-4 text-lg leading-relaxed text-azulejo-900">
                Отметьтесь, даже если пойдёте не с первого дня. Так остальные увидят, с кем встретятся на тропе и за ужином.
              </p>
              <p id="chat" className="mt-4 scroll-mt-4 text-lg leading-relaxed text-azulejo-900">
                Ещё думаете?{" "}
                <a
                  href={CAMINO_TELEGRAM_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold underline decoration-2 underline-offset-4 hover:no-underline"
                >
                  Зайдите в чат похода в Telegram
                </a>{" "}
                и спросите там.
              </p>
            </div>
            <div className="self-start rounded-2xl bg-white px-5 pb-6 sm:px-6">
              <CaminoGoingSection />
            </div>
          </div>
        </section>

        <section id="pohod" className="mx-auto max-w-5xl scroll-mt-4 px-4 py-14 sm:py-20">
          <h2 className="font-cal-display text-[26px] font-bold leading-tight sm:text-4xl">Двенадцать дней до Сантьяго</h2>
          <CaminoRoute />
        </section>

        <section className="bg-azulejo-50">
          <div className="mx-auto max-w-5xl px-4 py-14 sm:py-20">
            <h2 className="font-cal-display text-[26px] font-bold leading-tight sm:text-4xl">Прежде чем решиться</h2>
            <dl className="mt-8 grid gap-x-12 gap-y-9 md:grid-cols-2">
              {BEFORE_YOU_DECIDE.map((item) => (
                <div key={item.q}>
                  <dt className="text-xl font-bold leading-snug">{item.q}</dt>
                  <dd className="mt-2 leading-relaxed text-granite-700">{item.a}</dd>
                </div>
              ))}
            </dl>
            <div id="guide" className="mt-10 scroll-mt-4">
              <Link
                href={guideHref}
                className="inline-flex min-h-[52px] items-center rounded-full bg-azulejo-600 px-7 text-center font-semibold text-white hover:bg-azulejo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-azulejo-900"
              >
                Открыть полный гайд по Камино
              </Link>
              <p className="mt-3 text-[15px] text-granite-700">
                Ночлег и печати на каждый день, контакты лодок, список вещей.
                {guideModified ? ` Обновлён ${guideModified}` : null}
              </p>
            </div>
          </div>
        </section>

        <section id="stories" className="mx-auto max-w-5xl scroll-mt-4 px-4 py-14 sm:py-20">
          {story ? (
            <article className="grid items-center gap-8 md:grid-cols-[2fr_3fr] md:gap-12">
              <Image
                src={STORY_PHOTO}
                alt="Виктория Хлыстун с рюкзаком у дорожного знака Камино"
                width={800}
                height={600}
                sizes="(min-width: 768px) 400px, 100vw"
                className="aspect-[4/3] w-full rounded-lg object-cover"
              />
              <div>
                <h2 className="font-cal-display text-[26px] font-bold leading-tight sm:text-4xl">Как это было у Виктории</h2>
                <p className="mt-4 leading-relaxed text-granite-700">
                  В сентябре 2022 года Виктория Хлыстун прошла из Порту в Сантьяго одна, за девять дней. Шла другой дорогой,
                  центральной, через Понте-де-Лима. В дневнике есть каждый день, рюкзак и все расходы.
                </p>
                <Link
                  href={storyPath(story.slug)}
                  className="mt-5 inline-block text-lg font-bold text-azulejo-700 underline decoration-2 underline-offset-4 hover:no-underline"
                >
                  Читать дневник Виктории
                </Link>
              </div>
            </article>
          ) : null}
          <p id="add-story" className="mt-12 scroll-mt-4 leading-relaxed text-granite-700">
            Уже прошли Камино?{" "}
            <Link
              href={storySubmitPath({ guide: CAMINO_GUIDE_SLUG })}
              className="font-semibold text-azulejo-700 underline underline-offset-4 hover:no-underline"
            >
              Расскажите свою историю
            </Link>
            . Перед публикацией покажем вам итоговый текст.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
