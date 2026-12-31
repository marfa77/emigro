import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CaminoGoingSection } from "@/components/camino/CaminoGoingSection";
import { CaminoRoute } from "@/components/camino/CaminoRoute";
import { SiteFooter, SiteHeader } from "@/components/SiteLayout";
import {
  CAMINO_GUIDE_SLUG,
  CAMINO_HUB_PATH,
  caminoHubAlternates,
  CAMINO_OG_IMAGE,
  CAMINO_TELEGRAM_GROUP_URL,
  CAMINO_IRINA_STORY_SLUG,
  CAMINO_VIKTORIA_STORY_SLUG,
} from "@/lib/camino/community";
import { CAMINO_BEFORE_YOU_DECIDE } from "@/lib/camino/hub-copy";
import { guidePath, loadGuide } from "@/lib/guides/load";
import { loadStory } from "@/lib/stories/load";
import { storyPath, storySubmitPath } from "@/lib/stories/paths";
import { buildBreadcrumbSchema } from "@/lib/seo/corridor-page-seo";
import { withAiMetadata } from "@/lib/seo/llm-meta";
import { calFontClass } from "@/lib/ui/calendar-fonts";
import { fitMetaDescription, fitSeoTitlePart, pageMetadata, pageUrl } from "@/lib/seo";

const HERO_PHOTO = "/images/community-notes/dest-vila-do-conde.webp";
const HERO_CREDIT_HREF = "https://commons.wikimedia.org/wiki/File:Aqueduto_de_Vila_do_Conde.jpg";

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
    ogImageAlt: "Камино из Порту: акведук в Вила-ду-Конде, финиш первого дня",
    alternates: caminoHubAlternates("ru"),
  }),
  { aiDescription, aiCategory: "relocation-practice", path: CAMINO_HUB_PATH }
);

export default function CaminoCommunityPage() {
  const guide = loadGuide(CAMINO_GUIDE_SLUG);
  const guideHref = guidePath(CAMINO_GUIDE_SLUG);
  const viktoriaStory = loadStory(CAMINO_VIKTORIA_STORY_SLUG);
  const irinaStory = loadStory(CAMINO_IRINA_STORY_SLUG);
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
        <section className="bg-azulejo-900 text-white md:grid md:min-h-[620px] md:grid-cols-2">
          <div className="flex flex-col justify-center px-4 py-10 md:py-16 md:pl-[max(1rem,calc(50vw-31rem))] md:pr-10">
            <h1 className="font-cal-display text-[32px] font-bold leading-[1.15] tracking-tight md:text-[34px] lg:text-[46px]">
              Пойдём Камино из Порту вместе
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed md:mt-5 lg:text-xl lg:leading-relaxed">
              Выходим 15 апреля 2027 года от собора в Порту. Двенадцать дней и около 265 километров: сначала вдоль океана,
              потом через Галисию до Сантьяго.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#who"
                className="inline-flex min-h-[52px] items-center rounded-full bg-eletrico-400 px-8 text-lg font-bold text-azulejo-900 hover:bg-eletrico-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Я иду
              </a>
              <a
                href="#pohod"
                className="inline-flex min-h-[52px] items-center rounded-full bg-white px-6 font-semibold text-azulejo-900 hover:bg-azulejo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Посмотреть маршрут
              </a>
            </div>
            <p className="mt-4 max-w-xl font-semibold">Участие бесплатное, каждый платит только за себя: ночлег, еду и дорогу.</p>
          </div>
          <figure className="relative aspect-[5/4] md:aspect-auto">
            <Image
              src={HERO_PHOTO}
              alt="Каменные арки акведука в Вила-ду-Конде уходят вдаль под синим небом"
              fill
              priority
              sizes="(min-width: 768px) 60vw, 100vw"
              className="object-cover object-right"
            />
            <figcaption className="absolute bottom-0 right-0 rounded-tl-lg bg-white/90 px-3 py-1.5 text-xs text-granite-700">
              Вила-ду-Конде, финиш первого дня. Фото:{" "}
              <a href={HERO_CREDIT_HREF} className="underline underline-offset-2">
                Nmmacedo, CC BY-SA 3.0
              </a>
            </figcaption>
          </figure>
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
              <CaminoGoingSection locale="ru" />
            </div>
          </div>
        </section>

        <section id="pohod" className="mx-auto max-w-5xl scroll-mt-4 px-4 py-14 sm:py-20">
          <h2 className="font-cal-display text-[26px] font-bold leading-tight sm:text-4xl">Двенадцать дней до Сантьяго</h2>
          <CaminoRoute locale="ru" />
        </section>

        <section className="bg-azulejo-50">
          <div className="mx-auto max-w-5xl px-4 py-14 sm:py-20">
            <h2 className="font-cal-display text-[26px] font-bold leading-tight sm:text-4xl">Прежде чем решиться</h2>
            <dl className="mt-8 grid gap-x-12 gap-y-9 md:grid-cols-2">
              {CAMINO_BEFORE_YOU_DECIDE.ru.map((item) => (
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
          <h2 className="font-cal-display text-[26px] font-bold leading-tight sm:text-4xl">Истории паломников</h2>
          <div className="mt-8 grid gap-10 md:grid-cols-2">
            {viktoriaStory ? (
              <article className="max-w-xl">
                <h3 className="text-xl font-bold leading-snug">Португальский путь из Порту</h3>
                <p className="mt-4 leading-relaxed text-granite-700">
                  В сентябре 2022 года Виктория Хлыстун прошла из Порту в Сантьяго одна, за девять дней. Шла другой дорогой,
                  центральной, через Понте-де-Лима. В дневнике есть каждый день, рюкзак и все расходы.
                </p>
                <Link
                  href={storyPath(viktoriaStory.slug)}
                  className="mt-5 inline-block text-lg font-bold text-azulejo-700 underline decoration-2 underline-offset-4 hover:no-underline"
                >
                  Читать дневник Виктории
                </Link>
              </article>
            ) : null}
            {irinaStory ? (
              <article className="max-w-xl">
                <h3 className="text-xl font-bold leading-snug">{irinaStory.title}</h3>
                <p className="mt-4 leading-relaxed text-granite-700">{irinaStory.excerpt ?? irinaStory.seo_description}</p>
                <Link
                  href={storyPath(irinaStory.slug)}
                  className="mt-5 inline-block text-lg font-bold text-azulejo-700 underline decoration-2 underline-offset-4 hover:no-underline"
                >
                  Читать историю Ирины
                </Link>
              </article>
            ) : null}
          </div>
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
