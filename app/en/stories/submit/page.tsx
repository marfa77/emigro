import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteLayout";
import { StorySubmitForm } from "@/components/stories/StorySubmitForm";
import { EN_STORIES_SUBMIT_PATH } from "@/lib/stories/paths";
import {
  getStorySubmitVariant,
  STORY_SUBMIT_PAGE_COPY_EN,
} from "@/lib/stories/submit-context";
import { pageMetadata, pageUrl } from "@/lib/seo";
import { buildBreadcrumbSchema } from "@/lib/seo/corridor-page-seo";
import { caminoHubPath } from "@/lib/camino/community";

type SearchParams = { guide?: string; disagree?: string };

function resolveSubmitState(searchParams?: SearchParams) {
  const guide = searchParams?.guide?.trim() || "";
  const disagree = searchParams?.disagree === "1" || searchParams?.disagree === "true";
  const variant = disagree ? "relocation" : getStorySubmitVariant(guide);
  const copy = STORY_SUBMIT_PAGE_COPY_EN[variant];
  return { guide, disagree, variant, copy };
}

export function generateMetadata({ searchParams }: { searchParams?: SearchParams }): Metadata {
  const { copy } = resolveSubmitState(searchParams);
  return pageMetadata({
    title: copy.metadataTitle,
    description: copy.metadataDescription,
    path: EN_STORIES_SUBMIT_PATH,
    locale: "en",
    noIndex: true,
  });
}

export default function EnStorySubmitPage({ searchParams }: { searchParams?: SearchParams }) {
  const { guide, disagree, variant, copy } = resolveSubmitState(searchParams);

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Emigro", item: pageUrl("/en/guides") },
    { name: "Submit story", item: pageUrl(EN_STORIES_SUBMIT_PATH) },
  ]);

  return (
    <>
      <SiteHeader locale="en" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <main className="mx-auto max-w-2xl px-4 py-10">
        <nav className="text-sm text-slate-500">
          <Link href={caminoHubPath("en")} className="text-corridor-600 hover:underline">
            Camino community
          </Link>
          <span className="mx-2">/</span>
          <span>Submit</span>
        </nav>

        <h1 className="mt-6 text-3xl font-bold text-slate-950">
          {disagree ? "Disagree? Add your take" : copy.heading}
        </h1>
        <p className="mt-3 text-slate-600 leading-relaxed">{copy.intro}</p>

        <div className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
          <StorySubmitForm initialGuideSlug={guide} disagree={disagree} variant={variant} formLocale="en" />
        </div>
      </main>
      <SiteFooter locale="en" />
    </>
  );
}