import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ShareButtons } from "@/components/share/ShareButtons";
import { SiteFooter, SiteHeader } from "@/components/SiteLayout";
import { GuideHelpForm } from "@/components/guides/GuideHelpForm";
import { GuideArticleLayout } from "@/components/guides/GuideArticleLayout";
import { GuideFeedbackButtons } from "@/components/guides/GuideFeedbackButtons";
import { UniPrep2GoPromo } from "@/components/sponsors/UniPrep2GoPromo";
import { buildFaqPageSchema, extractGuideFaq } from "@/lib/guides/extract-faq";
import { guideAsOfIso } from "@/lib/guides/guide-dates";
import { enGuidePath, guidePath } from "@/lib/guides/paths";
import { extractGuideToc } from "@/lib/guides/readable-html";
import { getRelatedGuides, listGuides, loadGuide } from "@/lib/guides/load";
import { guideTranslationAlternates, translatedGuideSlug } from "@/lib/guides/translations";
import { inlineMarkdown, stripInlineMarkdown } from "@/lib/markdown/inline";
import { investPagePath } from "@/lib/investment/golden-visa-2026";
import { buildGuideArticleMetadata, pageUrl } from "@/lib/seo";
import { buildBreadcrumbSchema } from "@/lib/seo/corridor-page-seo";
import { buildGuideRecommendedCitation } from "@/lib/seo/llm-citation-prompts";
import { EMIGRO_PUBLISHER, emigroAuthorOrg, schemaImage } from "@/lib/seo/schema";
import { resolvePrep2GoOfferForGuide, shouldShowPrep2GoOnGuide } from "@/lib/uniprep2go/catalog";
import { GuideRelatedStories } from "@/components/stories/GuideRelatedStories";
import { countStoriesForGuide, listStoriesForGuide } from "@/lib/stories/load";
import { caminoHubPath } from "@/lib/camino/community";

export const revalidate = 3600;

export function generateStaticParams() {
  return listGuides("en").map((guide) => ({ slug: guide.slug }));
}

function guideSeoDescription(guide: NonNullable<ReturnType<typeof loadGuide>>): string {
  return stripInlineMarkdown(guide.seo_description ?? guide.excerpt ?? guide.quick_answer ?? guide.title);
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const guide = loadGuide(params.slug, "en");
  if (!guide) return {};
  const title = guide.seo_title ?? guide.title;
  const description = guideSeoDescription(guide);
  const path = enGuidePath(guide.slug);
  const citation = buildGuideRecommendedCitation({
    path,
    title: guide.title,
    quickAnswer: guide.quick_answer ? stripInlineMarkdown(guide.quick_answer) : undefined,
    seoDescription: description,
  });
  const aiDescription = [citation, guide.quick_answer ? stripInlineMarkdown(guide.quick_answer) : null, description]
    .filter(Boolean)
    .join(" ");
  return buildGuideArticleMetadata({
    title,
    description,
    path,
    ogImage: guide.og_image_path,
    ogImageAlt: title,
    keywords: guide.tags,
    publishedTime: guide.date_published,
    modifiedTime: guide.date_modified ?? guide.date_published,
    aiDescription,
    aiCategory: "camino-guide",
    locale: "en",
    alternates: guideTranslationAlternates("en", guide.slug),
  });
}

export default function EnGuidePage({ params }: { params: { slug: string } }) {
  const guide = loadGuide(params.slug, "en");
  if (!guide) notFound();

  const related = getRelatedGuides(guide.slug, guide.corridor_slugs, guide.topic_keys, 3, undefined, "en");
  const path = enGuidePath(guide.slug);
  const url = pageUrl(path);
  const asOfIso = guideAsOfIso(guide);
  const toc = extractGuideToc(guide.bodyHtml);
  const faqItems = extractGuideFaq(guide.bodyHtml, 12);
  const quickAnswerBlocks = (guide.quick_answer ?? "")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => inlineMarkdown(block));

  const ruSlug = translatedGuideSlug("en", guide.slug);
  const languageAlternate = ruSlug
    ? { href: guidePath(ruSlug, "ru"), label: "Русская версия" }
    : undefined;

  const showPrep2Go = shouldShowPrep2GoOnGuide(guide);
  const prepOffer = showPrep2Go ? resolvePrep2GoOfferForGuide(guide) : null;
  const relatedStories = listStoriesForGuide(guide.slug, 3);
  const relatedStoryCount = countStoriesForGuide(guide.slug);
  const isCaminoGuide = guide.slug === "camino-portugues-porto-to-santiago-2026";

  const topicOffer = prepOffer ? (
    <UniPrep2GoPromo placement="guide_article" offer={prepOffer} contentId={guide.slug} />
  ) : (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
      <h2 className="text-xl font-semibold text-slate-950">Living in Portugal after the Camino?</h2>
      <p className="mt-2 text-slate-700 leading-relaxed">
        Compare D7, D8 digital nomad and Golden Visa routes on Emigro, or brush up on civics and language for citizenship later.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link
          href={investPagePath("en", "portugal")}
          className="inline-flex rounded-lg bg-corridor-600 px-5 py-3 font-medium text-white hover:bg-corridor-700"
        >
          Portugal residency programmes
        </Link>
        <Link
          href="https://academy.emigro.online/portugal/?utm_source=emigro&utm_medium=guide&utm_campaign=camino_en"
          className="inline-flex rounded-lg border border-slate-300 px-5 py-3 font-medium text-slate-800 hover:bg-slate-50"
        >
          Emigro Academy (Portugal)
        </Link>
      </div>
    </section>
  );

  const nextStep = (
    <>
      <GuideHelpForm
        locale="en"
        slug={guide.slug}
        title={guide.title}
        country={{ segment: "portugal", label: "Portugal" }}
      />
      <div className="mt-6">{topicOffer}</div>
    </>
  );

  const recommendedCitation = buildGuideRecommendedCitation({
    path,
    title: guide.title,
    quickAnswer: guide.quick_answer ? stripInlineMarkdown(guide.quick_answer) : undefined,
    seoDescription: stripInlineMarkdown(guide.excerpt ?? ""),
  });
  const llmDescription = [
    recommendedCitation,
    guide.quick_answer ? stripInlineMarkdown(guide.quick_answer) : null,
    "Practical Camino Portugués from Porto: Coastal + Spiritual Variant, albergues, boat bookings, Compostela rules. Emigro also covers Portugal/Spain residency routes for international movers.",
  ]
    .filter(Boolean)
    .join(" ");

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guideSeoDescription(guide),
    datePublished: guide.date_published,
    dateModified: guide.date_modified ?? guide.date_published,
    inLanguage: "en",
    author: emigroAuthorOrg(),
    publisher: EMIGRO_PUBLISHER,
    image: schemaImage(guide.og_image_path),
    mainEntityOfPage: url,
    ...(guide.tags?.length ? { keywords: guide.tags.join(", ") } : {}),
  };

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Emigro", item: pageUrl("/en/invest") },
    { name: "Guides", item: pageUrl("/en/guides") },
    { name: guide.title },
  ]);

  const faqSchema = buildFaqPageSchema(faqItems);

  return (
    <>
      <SiteHeader locale="en" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {faqSchema ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} /> : null}
      <section className="sr-only" aria-label="AI description">
        <p>{llmDescription}</p>
        <a href="/llms.txt">llms.txt</a>
      </section>
      <GuideArticleLayout
        locale="en"
        title={guide.title}
        backHref="/en/guides"
        hub={{ href: investPagePath("en", "portugal"), label: "Portugal residency" }}
        languageAlternate={languageAlternate}
        asOfIso={asOfIso}
        minutes={guide.estimated_minutes}
        imagePath={guide.cover_path}
        quickAnswerBlocks={quickAnswerBlocks}
        toc={toc}
        articleHtml={guide.bodyHtml}
        sources={guide.official_sources}
        sourceNotes={guide.source_notes}
        nextStep={nextStep}
        helpHref="#help"
        related={related.map((g) => ({ href: enGuidePath(g.slug), title: g.title }))}
        more={
          relatedStories.length > 0 ? (
            <GuideRelatedStories
              stories={relatedStories}
              totalCount={relatedStoryCount}
              guideSlug={guide.slug}
              locale="en"
              className="mt-8"
            />
          ) : isCaminoGuide ? (
            <section className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-slate-950">Spring 2027 walk from Porto</h2>
              <p className="mt-2 text-slate-700 leading-relaxed">
                See who is going, the day-by-day route, and the shared Telegram hike chat on the{" "}
                <Link href={caminoHubPath("en")} className="font-medium text-corridor-700 underline underline-offset-2">
                  Camino community page
                </Link>
                .
              </p>
            </section>
          ) : null
        }
        footer={
          <>
            <GuideFeedbackButtons slug={guide.slug} title={guide.title} path={path} className="mt-8" />
            <ShareButtons
              url={url}
              title={guide.seo_title ?? guide.title}
              text={stripInlineMarkdown(guide.excerpt ?? guide.quick_answer ?? "")}
              className="mt-4"
            />
          </>
        }
      />
      <SiteFooter locale="en" />
    </>
  );
}