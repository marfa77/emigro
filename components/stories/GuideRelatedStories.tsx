import Link from "next/link";
import { PenLine } from "lucide-react";
import { StoryGenreBadge } from "@/components/stories/StoryGenreBadge";
import { STORY_ROLE_LABELS } from "@/lib/stories/genres";
import { storyPath, storySubmitPath, STORIES_INDEX_PATH } from "@/lib/stories/paths";
import type { StoryFrontmatter } from "@/lib/stories/types";

type Props = {
  stories: StoryFrontmatter[];
  totalCount: number;
  guideSlug: string;
  anecdotal?: boolean;
  className?: string;
};

export function GuideRelatedStories({ stories, totalCount, guideSlug, anecdotal = false, className = "" }: Props) {
  if (stories.length === 0) return null;

  const sectionTitle =
    guideSlug === "put-santyago-porto-camino-portugues-2026"
      ? "Реальные истории паломников"
      : anecdotal
        ? "Опыт читателей"
        : "Реальные истории читателей";

  return (
    <section className={`rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm ring-1 ring-slate-950/5 sm:p-8 ${className}`}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-950">{sectionTitle}</h2>
          <p className="mt-1 text-sm text-slate-600">
            {anecdotal
              ? "Отдельный личный опыт — не типичный результат и не источник права. Правила — в гайде и официальных источниках выше."
              : "Личный опыт рядом с этим гайдом — не замена официальным правилам."}
          </p>
        </div>
        {totalCount > stories.length ? (
          <Link
            href={`${STORIES_INDEX_PATH}?guide=${encodeURIComponent(guideSlug)}`}
            className="text-sm font-medium text-corridor-700 hover:underline"
          >
            Все {totalCount} →
          </Link>
        ) : null}
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {stories.map((story) => (
          <article key={story.slug} className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
            <StoryGenreBadge genre={story.genre} />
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
          href={storySubmitPath({ guide: guideSlug })}
          className="inline-flex items-center gap-2 rounded-full border border-corridor-200 bg-corridor-50 px-4 py-2.5 text-sm font-medium text-corridor-800 transition hover:border-corridor-300 hover:bg-corridor-100"
        >
          <PenLine className="h-4 w-4" aria-hidden />
          Рассказать свою историю
        </Link>
      </p>
    </section>
  );
}
