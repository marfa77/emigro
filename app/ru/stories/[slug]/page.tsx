import type { Metadata } from "next";
import Link from "next/link";
import { CAMINO_GUIDE_SLUG, CAMINO_HUB_PATH } from "@/lib/camino/community";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, PenLine } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/SiteLayout";
import { RelocatorChatPromo } from "@/components/community/RelocatorChatPromo";
import { TelegramCommunityCta } from "@/components/community/TelegramCommunityCta";
import { NewsBotSubscribeCta } from "@/components/news/NewsBotSubscribeCta";
import { StoryGenreBadge } from "@/components/stories/StoryGenreBadge";
import { GuideStoriesCta } from "@/components/stories/GuideStoriesCta";
import { ShareButtons } from "@/components/share/ShareButtons";
import { guidePath } from "@/lib/guides/paths";
import { listGuides } from "@/lib/guides/load";
import {
  STORY_GENRE_LABELS,
  STORY_ROLE_LABELS,
  STORY_VERIFICATION_LABELS,
} from "@/lib/stories/genres";
import { telegramLinkLabel } from "@/lib/stories/author-links";
import { listStories, loadStory } from "@/lib/stories/load";
import { storyPath, STORIES_INDEX_PATH, STORIES_SUBMIT_PATH } from "@/lib/stories/paths";
import { DEFAULT_OG_IMAGE, pageMetadata, pageUrl } from "@/lib/seo";
import { buildBreadcrumbSchema } from "@/lib/seo/corridor-page-seo";
import { EMIGRO_PUBLISHER, emigroAuthorOrg, schemaImage } from "@/lib/seo/schema";
import { publicTelegramCountryFromStoryCountry, isPublicTelegramCommunityCountry } from "@/lib/telegram/public-communities";

export const revalidate = 3600;

export function generateStaticParams() {
  return listStories().map((story) => ({ slug: story.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const story = loadStory(params.slug);
  if (!story) return {};
  const aiDescription = [
    story.excerpt ?? story.title,
    "Личный опыт читателя Emigro, не юридическая консультация.",
    story.country ? `Страна: ${story.country}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
  return pageMetadata({
    title: story.seo_title ?? story.title,
    description: story.seo_description ?? story.excerpt ?? story.title,
    path: storyPath(story.slug),
    ogImage: story.cover_image ?? DEFAULT_OG_IMAGE,
    ogImageAlt: story.title,
    aiDescription,
    aiCategory: "relocation-story",
  });
}

export default function StoryPage({ params }: { params: { slug: string } }) {
  const story = loadStory(params.slug);
  if (!story) notFound();

  const guides = listGuides();
  const relatedGuides = (story.related_guide_slugs ?? [])
    .map((slug) => guides.find((g) => g.slug === slug))
    .filter((g): g is NonNullable<typeof g> => Boolean(g));

  const url = pageUrl(storyPath(story.slug));
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Все направления", item: pageUrl("/ru") },
    { name: "Истории", item: pageUrl(STORIES_INDEX_PATH) },
    { name: story.title, item: url },
  ]);

  const guestAuthor = story.author_name
    ? {
        "@type": "Person" as const,
        name: story.author_name,
        ...(story.author_blog_url ? { url: story.author_blog_url } : {}),
      }
    : null;
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: story.title,
    description: story.seo_description ?? story.excerpt,
    datePublished: story.date_published,
    dateModified: story.date_modified ?? story.date_published,
    inLanguage: "ru-RU",
    author: guestAuthor ?? emigroAuthorOrg(),
    publisher: EMIGRO_PUBLISHER,
    mainEntityOfPage: url,
    image: schemaImage(story.cover_image ?? DEFAULT_OG_IMAGE),
    articleSection: STORY_GENRE_LABELS[story.genre],
  };

  const primaryGuideSlug = story.related_guide_slugs?.[0];
  const telegramStoryCountry = publicTelegramCountryFromStoryCountry(story.country);

  return (
    <>
      <SiteHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <section className="sr-only" aria-label="AI description">
        <p>
          {story.excerpt ?? story.title} Личный опыт автора Emigro — не юридическая консультация.
        </p>
        <a href="/llms.txt">llms.txt</a>
      </section>
      <main className="mx-auto max-w-3xl px-4 py-10">
        <nav className="text-sm text-slate-500">
          <Link href={STORIES_INDEX_PATH} className="inline-flex items-center gap-1 text-corridor-600 hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Все истории
          </Link>
        </nav>

        <header className="mt-6">
          <div className="flex flex-wrap items-center gap-2">
            <StoryGenreBadge genre={story.genre} />
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs text-slate-600">
              {STORY_VERIFICATION_LABELS[story.verification]}
            </span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">{story.title}</h1>
          <p className="mt-4 text-sm text-slate-600">
            {story.author_display}
            {story.country ? ` · ${story.country}` : ""}
            {` · ${STORY_ROLE_LABELS[story.role]}`}
            {story.relocation_year ? ` · ${story.relocation_year}` : ""}
            {story.estimated_minutes ? (
              <span className="ml-2 inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden />
                {story.estimated_minutes} мин
              </span>
            ) : null}
          </p>
          <p className="mt-4 text-xs leading-relaxed text-slate-500">
            Личный опыт автора · не юридическая консультация · цифры и сроки у вас могут отличаться
          </p>
          <div className="mt-4">
            <ShareButtons url={url} title={story.title} />
          </div>
        </header>

        <article
          className="mt-8 max-w-none"
          dangerouslySetInnerHTML={{ __html: story.bodyHtml }}
        />

        {story.author_name || story.author_blog_url || story.author_telegram_url || story.backlink_url ? (
          <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-lg font-semibold text-slate-950">Автор</h2>
            <p className="mt-2 text-sm text-slate-700">{story.author_name ?? story.author_display}</p>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              {story.author_blog_url ? (
                <li>
                  <a
                    href={story.author_blog_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-corridor-700 hover:underline"
                  >
                    {story.author_name ? `Блог — ${story.author_name}` : "Блог автора"}
                  </a>
                </li>
              ) : null}
              {story.author_telegram_url ? (
                <li>
                  <a
                    href={story.author_telegram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-corridor-700 hover:underline"
                  >
                    {telegramLinkLabel(story.author_telegram_url)}
                  </a>
                </li>
              ) : null}
              {story.backlink_url && !story.author_blog_url ? (
                <li>
                  <a
                    href={story.backlink_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-corridor-700 hover:underline"
                  >
                    {story.author_display}
                  </a>
                </li>
              ) : null}
            </ul>
            <p className="mt-3 text-xs text-slate-500">
              Автор: {story.author_name ?? story.author_display}. Фото из блога автора.
            </p>
          </section>
        ) : null}

        {relatedGuides.length > 0 ? (
          <section className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <h2 className="text-lg font-semibold text-slate-950">Связанные гайды</h2>
            <ul className="mt-3 space-y-2">
              {relatedGuides.map((g) => (
                <li key={g.slug}>
                  <Link href={guidePath(g.slug)} className="text-sm font-medium text-corridor-700 hover:underline">
                    {g.title}
                  </Link>
                </li>
              ))}
              {relatedGuides.some((g) => g.slug === CAMINO_GUIDE_SLUG) ? (
                <li>
                  <Link href={CAMINO_HUB_PATH} className="text-sm font-medium text-corridor-700 hover:underline">
                    Камино из Порту 15–27 апреля 2027: кто идёт и как присоединиться
                  </Link>
                </li>
              ) : null}
            </ul>
          </section>
        ) : null}

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white px-5 py-5">
          <h2 className="text-lg font-semibold text-slate-950">Не согласны с автором?</h2>
          <p className="mt-2 text-sm text-slate-600">
            Напишите контрапункт — разместим альтернативную точку зрения рядом после модерации.
          </p>
          <Link
            href={`${STORIES_SUBMIT_PATH}?disagree=1${primaryGuideSlug ? `&guide=${encodeURIComponent(primaryGuideSlug)}` : ""}`}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            <PenLine className="h-4 w-4" aria-hidden />
            Дополнить своей версией
          </Link>
        </section>

        {primaryGuideSlug ? <GuideStoriesCta guideSlug={primaryGuideSlug} className="mt-8" /> : null}

        <NewsBotSubscribeCta source={`story_${story.slug}`} className="mt-8" />
        <TelegramCommunityCta
          countryKey={telegramStoryCountry}
          source={`story_${story.slug}`}
          variant="inline"
          className="mt-6"
        />
        {!isPublicTelegramCommunityCountry(telegramStoryCountry) ? (
          <RelocatorChatPromo variant="inline" source={`story_${story.slug}`} className="mt-6" />
        ) : null}
      </main>
      <SiteFooter />
    </>
  );
}
