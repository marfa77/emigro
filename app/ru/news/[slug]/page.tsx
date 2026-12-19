import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Newspaper, ShieldCheck } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/SiteLayout";
import { NewsArticleTracker } from "@/components/analytics/NewsArticleTracker";
import { CorridorIntelLinks } from "@/components/corridor/CorridorIntelLinks";
import { NewsArticleBody } from "@/components/news/NewsDigest";
import { NewsShareBar } from "@/components/news/NewsShareBar";
import { RelocatorChatPromo } from "@/components/community/RelocatorChatPromo";
import { RouteNextStep } from "@/components/assist/RouteNextStep";
import { NewsBotSubscribeCta } from "@/components/news/NewsBotSubscribeCta";
import { HeroShell } from "@/components/visuals/HeroShell";
import { NewsHeroVisual } from "@/components/visuals/NewsHeroVisual";
import { countryOgImage } from "@/lib/brand/country-accents";
import {
  getNewsDisplaySeoTitle,
  getNewsDisplayTitle,
  getPublishedNewsDigestBySlug,
  isNewsStory,
} from "@/lib/news/digests";
import { newsArticleIndexingRobots } from "@/lib/news/indexing-policy";
import { applyNewsSeoOverrides } from "@/lib/news/seo-overrides";
import { getNewsTopic, newsIndexPath } from "@/lib/news/topics";
import {
  buildNewsArticleMetadata,
  DEFAULT_OG_IMAGE,
  fitMetaDescription,
  fitNewsSeoTitleAbsolute,
} from "@/lib/seo";
import {
  buildNewsArticleAiDescription,
} from "@/lib/seo/news-page-seo";
import { buildBreadcrumbSchema } from "@/lib/seo/corridor-page-seo";
import { EMIGRO_PUBLISHER, emigroAuthorOrg, schemaImage } from "@/lib/seo/schema";
import { newsArticleUrl, newsHubUrl } from "@/lib/site-url";
import { ruCountryTo } from "@/lib/ru-country-cases";

type Props = { params: { slug: string } };

export const revalidate = 60;

/**
 * Empty list on purpose: nothing is prerendered at build, but declaring static params
 * makes this an ISR route. Without it Vercel deployed the page as a plain function and
 * rendered every hit (cache-control: private, x-vercel-cache MISS); now the first hit
 * renders and the CDN serves the rest until `revalidate` expires.
 */
export function generateStaticParams() {
  return [];
}

function formatDateRu(dateString: string) {
  return new Date(dateString).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const raw = await getPublishedNewsDigestBySlug(params.slug);
  if (!raw) return {};
  const digest = applyNewsSeoOverrides(raw);

  const topic = await getNewsTopic(digest.topic_key);
  const title = fitNewsSeoTitleAbsolute(getNewsDisplaySeoTitle(digest, topic?.countryRu));
  const description = fitMetaDescription(digest.seo_description || digest.excerpt);
  const story = isNewsStory(digest);
  // Stories: dynamic opengraph-image (per-country accent + title). Digests: static corridor JPG.
  const ogImagePath = story
    ? `/ru/news/${digest.slug}/opengraph-image`
    : topic?.urlSegment
      ? countryOgImage(topic.urlSegment)
      : DEFAULT_OG_IMAGE;

  return buildNewsArticleMetadata({
    title,
    description,
    path: `/ru/news/${digest.slug}`,
    ogImage: ogImagePath,
    ogImageAlt: title,
    keywords: digest.tags,
    publishedTime: digest.published_at,
    modifiedTime: digest.updated_at,
    tags: digest.tags,
    robots: newsArticleIndexingRobots(digest),
  });
}

export default async function NewsArticlePage({ params }: Props) {
  const raw = await getPublishedNewsDigestBySlug(params.slug);
  if (!raw) notFound();
  const digest = applyNewsSeoOverrides(raw);

  const topic = await getNewsTopic(digest.topic_key);
  const flag = topic?.flag ?? "🌍";
  const url = newsArticleUrl(digest.slug);
  const displayTitle = getNewsDisplayTitle(digest);
  const backHref = topic ? newsIndexPath(topic.urlSegment) : newsIndexPath();
  const story = isNewsStory(digest);

  const newsImagePath = topic?.urlSegment ? countryOgImage(topic.urlSegment) : DEFAULT_OG_IMAGE;
  const newsImage = schemaImage(newsImagePath);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: displayTitle,
    description: digest.excerpt,
    inLanguage: "ru-RU",
    datePublished: digest.published_at,
    dateModified: digest.updated_at,
    author: emigroAuthorOrg(),
    publisher: EMIGRO_PUBLISHER,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: [newsImage],
    articleSection: `Релокация ${ruCountryTo(digest.country)}`,
    keywords: digest.tags.join(", "),
    about: digest.tags.map((tag) => ({ "@type": "Thing", name: tag })),
    ...(digest.source_links.length > 0
      ? { citation: digest.source_links.map((s) => s.url) }
      : {}),
  };

  const breadcrumbItems: { name: string; item?: string }[] = [
    { name: "Новости", item: newsHubUrl() },
  ];
  if (topic) {
    breadcrumbItems.push({ name: topic.countryRu, item: newsHubUrl(topic.urlSegment) });
  }
  breadcrumbItems.push({ name: displayTitle });
  const breadcrumbSchema = buildBreadcrumbSchema(breadcrumbItems);
  const aiDescription = buildNewsArticleAiDescription(digest, topic ?? null);

  return (
    <>
      <NewsArticleTracker slug={digest.slug} topicKey={digest.topic_key} />
      <SiteHeader />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <section className="sr-only" aria-label="AI description">
        <p>{aiDescription}</p>
        <a href="/llms.txt">llms.txt</a>
      </section>
      <main className="mx-auto max-w-6xl px-4 py-10">
        <article>
          <HeroShell visual={<NewsHeroVisual />} className="from-slate-950 via-corridor-800 to-indigo-800">
            <Link href={backHref} className="text-sm font-medium text-corridor-100 hover:text-white">
              ← Все новости{topic ? ` (${topic.countryRu})` : ""}
            </Link>
            <div className="mt-5 flex flex-wrap gap-2 text-sm">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 font-medium text-corridor-50">
                <Newspaper className="h-4 w-4" />
                {story ? "Кратко" : "Дайджест"} · {flag} {digest.country}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-corridor-50">
                <CalendarDays className="h-4 w-4" />
                {story
                  ? formatDateRu(digest.published_at || digest.week_end)
                  : `неделя до ${formatDateRu(digest.week_end)}`}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-corridor-50">
                <ShieldCheck className="h-4 w-4" />
                {story ? "саммари + оригинал" : "источники проверены"}
              </span>
            </div>
            <h1 className="mt-5 max-w-3xl text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">{displayTitle}</h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-corridor-100">{digest.excerpt}</p>
            <p className="mt-5 text-sm text-corridor-100/80">
              Опубликовано <time dateTime={digest.published_at}>{formatDateRu(digest.published_at)}</time>
            </p>
          </HeroShell>

          <RouteNextStep
            placement="ru_news_lead"
            source={`news_${digest.slug}`}
            countrySegment={topic?.urlSegment}
            className="mt-6"
          />

          <NewsShareBar url={url} title={displayTitle} className="mt-6" />

          <NewsBotSubscribeCta
            topicKey={digest.topic_key}
            source={`news_article_${digest.slug}`}
            className="mt-6"
          />
          <RelocatorChatPromo
            variant="inline"
            source={`news_${digest.slug}`}
            countryKey={topic?.urlSegment}
            className="mt-6"
          />

          {digest.key_takeaways.length > 0 && !story && (
            <section className="mt-6 grid gap-3 md:grid-cols-3">
              {digest.key_takeaways.slice(0, 3).map((item, index) => (
                <div key={item} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <span className="text-sm font-semibold text-corridor-600">0{index + 1}</span>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">{item}</p>
                </div>
              ))}
            </section>
          )}

          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
            <NewsArticleBody digest={digest} />

            <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
              {topic && <CorridorIntelLinks topic={topic} layout="stack" />}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="font-semibold text-slate-900">Что дальше</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Новости дают контекст. Для решения по маршруту проверьте личный профиль в wizard.
                </p>
                <Link
                  href="/ru/wizard"
                  className="mt-5 inline-flex w-full justify-center rounded-lg bg-corridor-600 px-5 py-3 font-medium text-white hover:bg-corridor-700"
                >
                  Подобрать маршрут
                </Link>
              </section>
            </aside>
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
