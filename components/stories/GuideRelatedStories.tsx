import Link from "next/link";
import { PenLine } from "lucide-react";
import { StoryGenreBadge } from "@/components/stories/StoryGenreBadge";
import { STORY_ROLE_LABELS } from "@/lib/stories/genres";
import { isCaminoStoryGuideSlug, CAMINO_STORY_GUIDE_SLUG, CAMINO_STORY_GUIDE_SLUG_EN } from "@/lib/stories/submit-context";
import { storyPath, storySubmitPath, STORIES_INDEX_PATH } from "@/lib/stories/paths";
import type { StoryFrontmatter } from "@/lib/stories/types";

type Props = {
  stories: StoryFrontmatter[];
  totalCount: number;
  guideSlug: string;
  anecdotal?: boolean;
  className?: string;
  locale?: "ru" | "en";
};

const COPY = {
  ru: {
    caminoTitle: "Реальные истории паломников",
    readersTitle: "Реальные истории читателей",
    anecdotalTitle: "Опыт читателей",
    caminoLead:
      "Личный опыт рядом с этим гайдом — не замена официальным правилам.",
    anecdotalLead:
      "Отдельный личный опыт — не типичный результат и не источник права. Правила — в гайде и официальных источниках выше.",
    all: "Все",
    inRussian: "Текст на русском",
    submit: "Рассказать свою историю",
  },
  en: {
    caminoTitle: "Real pilgrim stories",
    readersTitle: "Reader stories",
    anecdotalTitle: "Reader experiences",
    caminoLead: "First-hand accounts beside this guide, not a substitute for official rules.",
    anecdotalLead: "Individual experience, not typical outcomes or legal sources. Rules stay in the guide and official sources above.",
    all: "All",
    inRussian: "In Russian",
    submit: "Share your story",
  },
} as const;

export function GuideRelatedStories({
  stories,
  totalCount,
  guideSlug,
  anecdotal = false,
  className = "",
  locale = "ru",
}: Props) {
  if (stories.length === 0) return null;

  const copy = COPY[locale];
  const isCaminoGuide = isCaminoStoryGuideSlug(guideSlug);

  const sectionTitle = isCaminoGuide
    ? copy.caminoTitle
    : anecdotal
      ? copy.anecdotalTitle
      : copy.readersTitle;

  const submitGuide =
    guideSlug === CAMINO_STORY_GUIDE_SLUG_EN ? CAMINO_STORY_GUIDE_SLUG_EN : guideSlug;

  return (
    <section className={`rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm ring-1 ring-slate-950/5 sm:p-8 ${className}`}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-950">{sectionTitle}</h2>
          <p className="mt-1 text-sm text-slate-600">
            {anecdotal ? copy.anecdotalLead : copy.caminoLead}
          </p>
        </div>
        {totalCount > stories.length ? (
          <Link
            href={`${STORIES_INDEX_PATH}?guide=${encodeURIComponent(guideSlug)}`}
            className="text-sm font-medium text-corridor-700 hover:underline"
          >
            {copy.all} {totalCount} →
          </Link>
        ) : null}
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {stories.map((story) => (
          <article key={story.slug} className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
            <StoryGenreBadge genre={story.genre} />
            {locale === "en" ? (
              <p className="mt-2 text-xs font-medium uppercase tracking-wide text-slate-500">{copy.inRussian}</p>
            ) : null}
            <h3 className="mt-3 font-semibold leading-snug text-slate-950">
              <Link href={storyPath(story.slug)} className="hover:text-corridor-700">
                {story.title}
              </Link>
            </h3>
            {story.excerpt ? (
              <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">{story.excerpt}</p>
            ) : null}
            <p className="mt-3 text-xs text-slate-500">
              {story.author_display}
              {story.country ? ` · ${story.country}` : ""}
              {` · ${STORY_ROLE_LABELS[story.role]}`}
            </p>
          </article>
        ))}
      </div>
      <p className="mt-6">
        <Link
          href={storySubmitPath({ guide: submitGuide, locale })}
          className="inline-flex items-center gap-2 rounded-full border border-corridor-200 bg-corridor-50 px-4 py-2.5 text-sm font-medium text-corridor-800 transition hover:border-corridor-300 hover:bg-corridor-100"
        >
          <PenLine className="h-4 w-4" aria-hidden />
          {copy.submit}
        </Link>
      </p>
    </section>
  );
}