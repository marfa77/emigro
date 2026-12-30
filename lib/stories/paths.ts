export const STORIES_INDEX_PATH = "/ru/stories";
export const STORIES_SUBMIT_PATH = "/ru/stories/submit";
export const EN_STORIES_SUBMIT_PATH = "/en/stories/submit";

export function storyPath(slug: string): string {
  return `/ru/stories/${slug}`;
}

export function storySubmitPath(params?: { guide?: string; disagree?: boolean; locale?: "ru" | "en" }): string {
  const base = params?.locale === "en" ? EN_STORIES_SUBMIT_PATH : STORIES_SUBMIT_PATH;
  if (!params?.guide && !params?.disagree) return base;
  const q = new URLSearchParams();
  if (params.guide) q.set("guide", params.guide);
  if (params.disagree) q.set("disagree", "1");
  return `${base}?${q.toString()}`;
}
