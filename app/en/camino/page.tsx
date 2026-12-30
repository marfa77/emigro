import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CaminoGoingSection } from "@/components/camino/CaminoGoingSection";
import { CaminoRoute } from "@/components/camino/CaminoRoute";
import { SiteFooter, SiteHeader } from "@/components/SiteLayout";
import {
  CAMINO_GUIDE_SLUG_EN,
  CAMINO_HUB_PATH_EN,
  caminoHubAlternates,
  CAMINO_OG_IMAGE,
  CAMINO_TELEGRAM_GROUP_URL,
  CAMINO_VIKTORIA_STORY_SLUG,
} from "@/lib/camino/community";
import { CAMINO_BEFORE_YOU_DECIDE } from "@/lib/camino/hub-copy";
import { enGuidePath } from "@/lib/guides/paths";
import { loadGuide } from "@/lib/guides/load";
import { loadStory } from "@/lib/stories/load";
import { storyPath, storySubmitPath } from "@/lib/stories/paths";
import { buildBreadcrumbSchema } from "@/lib/seo/corridor-page-seo";
import { withAiMetadata } from "@/lib/seo/llm-meta";
import { calFontClass } from "@/lib/ui/calendar-fonts";
import { fitMetaDescription, fitSeoTitlePart, pageMetadata, pageUrl } from "@/lib/seo";

const HERO_PHOTO = "/images/community-notes/dest-vila-do-conde.webp";
const HERO_CREDIT_HREF = "https://commons.wikimedia.org/wiki/File:Aqueduto_de_Vila_do_Conde.jpg";

function formatEnDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

const aiDescription =
  "Spring 2027 Camino Português from Porto community: 15-27 April, Coastal + Spiritual Variant, Emigro guide, pilgrim stories, Telegram going list and hike chat.";

export const metadata: Metadata = withAiMetadata(
  pageMetadata({
    title: fitSeoTitlePart("Camino from Porto spring 2027: community"),
    description: fitMetaDescription(
      "Camino Portugués from Porto, 15-27 April 2027: day-by-day route, Emigro guide, pilgrim stories, who is walking (Telegram) and the shared hike chat."
    ),
    path: CAMINO_HUB_PATH_EN,
    locale: "en",
    ogImage: CAMINO_OG_IMAGE,
    ogImageAlt: "Camino from Porto: Vila do Conde aqueduct, end of day one",
    alternates: caminoHubAlternates("en"),
  }),
  { aiDescription, aiCategory: "relocation-practice", path: CAMINO_HUB_PATH_EN }
);

export default function EnCaminoCommunityPage() {
  const guide = loadGuide(CAMINO_GUIDE_SLUG_EN, "en");
  const guideHref = enGuidePath(CAMINO_GUIDE_SLUG_EN);
  const story = loadStory(CAMINO_VIKTORIA_STORY_SLUG);
  const guideModified = guide?.date_modified ? formatEnDate(guide.date_modified) : null;

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Emigro", item: pageUrl("/en/guides") },
    { name: "Camino", item: pageUrl(CAMINO_HUB_PATH_EN) },
  ]);

  return (
    <>
      <SiteHeader locale="en" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <main className={`${calFontClass} bg-white text-[17px] text-granite-900`}>
        <section className="bg-azulejo-900 text-white md:grid md:min-h-[620px] md:grid-cols-2">
          <div className="flex flex-col justify-center px-4 py-10 md:py-16 md:pl-[max(1rem,calc(50vw-31rem))] md:pr-10">
            <h1 className="font-cal-display text-[32px] font-bold leading-[1.15] tracking-tight md:text-[34px] lg:text-[46px]">
              Walk the Camino from Porto with us
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed md:mt-5 lg:text-xl lg:leading-relaxed">
              We leave Porto cathedral on 15 April 2027. Twelve days and about 265 kilometres: first along the Atlantic, then
              through Galicia to Santiago.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#who"
                className="inline-flex min-h-[52px] items-center rounded-full bg-eletrico-400 px-8 text-lg font-bold text-azulejo-900 hover:bg-eletrico-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                I am going
              </a>
              <a
                href="#route"
                className="inline-flex min-h-[52px] items-center rounded-full bg-white px-6 font-semibold text-azulejo-900 hover:bg-azulejo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                See the route
              </a>
            </div>
            <p className="mt-4 max-w-xl font-semibold">Joining is free. Everyone pays only for their own bed, food and travel.</p>
          </div>
          <figure className="relative aspect-[5/4] md:aspect-auto">
            <Image
              src={HERO_PHOTO}
              alt="Stone arches of the Vila do Conde aqueduct under a blue sky"
              fill
              priority
              sizes="(min-width: 768px) 60vw, 100vw"
              className="object-cover object-right"
            />
            <figcaption className="absolute bottom-0 right-0 rounded-tl-lg bg-white/90 px-3 py-1.5 text-xs text-granite-700">
              Vila do Conde, end of day one. Photo:{" "}
              <a href={HERO_CREDIT_HREF} className="underline underline-offset-2">
                Nmmacedo, CC BY-SA 3.0
              </a>
            </figcaption>
          </figure>
        </section>

        <section id="who" className="scroll-mt-4 bg-eletrico-400">
          <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:py-16 md:grid-cols-2 md:gap-12">
            <div>
              <h2 className="font-cal-display text-[26px] font-bold leading-tight text-azulejo-900 sm:text-4xl">Who is going</h2>
              <p className="mt-4 text-lg leading-relaxed text-azulejo-900">
                Tap &quot;I am going&quot; even if you join for only part of the walk. Everyone sees the same list, in every
                language, so you know who you might meet on the trail or at dinner.
              </p>
              <p id="chat" className="mt-4 scroll-mt-4 text-lg leading-relaxed text-azulejo-900">
                Still deciding?{" "}
                <a
                  href={CAMINO_TELEGRAM_GROUP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold underline decoration-2 underline-offset-4 hover:no-underline"
                >
                  Join the hike chat on Telegram
                </a>{" "}
                and ask there.
              </p>
            </div>
            <div className="self-start rounded-2xl bg-white px-5 pb-6 sm:px-6">
              <CaminoGoingSection locale="en" />
            </div>
          </div>
        </section>

        <section id="route" className="mx-auto max-w-5xl scroll-mt-4 px-4 py-14 sm:py-20">
          <h2 className="font-cal-display text-[26px] font-bold leading-tight sm:text-4xl">Twelve days to Santiago</h2>
          <CaminoRoute locale="en" />
        </section>

        <section className="bg-azulejo-50">
          <div className="mx-auto max-w-5xl px-4 py-14 sm:py-20">
            <h2 className="font-cal-display text-[26px] font-bold leading-tight sm:text-4xl">Before you decide</h2>
            <dl className="mt-8 grid gap-x-12 gap-y-9 md:grid-cols-2">
              {CAMINO_BEFORE_YOU_DECIDE.en.map((item) => (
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
                Open the full Camino guide
              </Link>
              <p className="mt-3 text-[15px] text-granite-700">
                Beds and stamps for each day, boat contacts, packing list.
                {guideModified ? ` Updated ${guideModified}` : null}
              </p>
            </div>
          </div>
        </section>

        <section id="stories" className="mx-auto max-w-5xl scroll-mt-4 px-4 py-14 sm:py-20">
          {story ? (
            <article className="max-w-2xl">
              <h2 className="font-cal-display text-[26px] font-bold leading-tight sm:text-4xl">How it was for Viktoria</h2>
              <p className="mt-4 leading-relaxed text-granite-700">
                In September 2022 Viktoria Khlystun walked Porto to Santiago alone in nine days on the Central route via Ponte
                de Lima. Her diary covers every day, her pack and all costs (original text in Russian).
              </p>
              <Link
                href={storyPath(story.slug)}
                className="mt-5 inline-block text-lg font-bold text-azulejo-700 underline decoration-2 underline-offset-4 hover:no-underline"
              >
                Read Viktoria&apos;s diary (Russian)
              </Link>
            </article>
          ) : null}
          <p id="add-story" className="mt-12 scroll-mt-4 leading-relaxed text-granite-700">
            Already walked the Camino?{" "}
            <Link
              href={storySubmitPath({ guide: CAMINO_GUIDE_SLUG_EN, locale: "en" })}
              className="font-semibold text-azulejo-700 underline underline-offset-4 hover:no-underline"
            >
              Share your story
            </Link>
            . We will show you the final text before publication.
          </p>
        </section>
      </main>
      <SiteFooter locale="en" />
    </>
  );
}