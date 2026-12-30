/** Guide slug that opens the Camino / pilgrimage story flow (not relocation role + country). */
export const CAMINO_STORY_GUIDE_SLUG = "put-santyago-porto-camino-portugues-2026";

export const CAMINO_STORY_GUIDE_SLUG_EN = "camino-portugues-porto-to-santiago-2026";

export type StorySubmitVariant = "relocation" | "camino";

export function isCaminoStoryGuideSlug(guideSlug: string): boolean {
  const slug = guideSlug.trim();
  return slug === CAMINO_STORY_GUIDE_SLUG || slug === CAMINO_STORY_GUIDE_SLUG_EN;
}

export function getStorySubmitVariant(guideSlug: string): StorySubmitVariant {
  if (isCaminoStoryGuideSlug(guideSlug)) return "camino";
  return "relocation";
}

export const CAMINO_ROUTE_OPTIONS = [
  "Camino Portugués (из Порту)",
  "Camino Portugués da Costa",
  "Camino Francés / другой маршрут",
  "Другой",
] as const;

export type CaminoRouteOption = (typeof CAMINO_ROUTE_OPTIONS)[number];

export const STORY_SUBMIT_PAGE_COPY: Record<
  StorySubmitVariant,
  { metadataTitle: string; metadataDescription: string; heading: string; intro: string }
> = {
  relocation: {
    metadataTitle: "Поделиться историей релокации",
    metadataDescription:
      "Отправьте личный кейс переезда: успех, провал, спорное мнение или лайфхак. Emigro опубликует после модерации с вашим именем и ссылкой.",
    heading: "Расскажите свою историю",
    intro:
      "Четыре жанра на выбор. Обязательное поле «что бы сделали иначе» — чтобы следующий читатель не повторил ваши ошибки. Публикация после модерации; контакт не публикуем.",
  },
  camino: {
    metadataTitle: "Поделиться историей Camino",
    metadataDescription:
      "Отправьте личный дневник или короткий отчёт о прохождении Пути Сантьяго (Camino de Santiago). Emigro опубликует после модерации рядом с гайдом по маршруту из Порту.",
    heading: "Расскажите о своём Camino",
    intro:
      "Дневник по дням, сборы, темп, расходы — что поможет следующему паломнику. Поле «что бы сделали иначе» обязательно. Роль и страна переезда здесь не нужны. Публикация после модерации; контакт не публикуем.",
  },
};

export const STORY_SUBMIT_PAGE_COPY_EN: Record<
  StorySubmitVariant,
  { metadataTitle: string; metadataDescription: string; heading: string; intro: string }
> = {
  relocation: {
    metadataTitle: "Share your relocation story",
    metadataDescription:
      "Send a personal move story: success, failure, hot take, or lifehack. Emigro publishes after review with your name and link.",
    heading: "Tell your story",
    intro:
      "Pick a genre. The required field \"what would you do differently\" helps the next reader avoid your mistakes. We publish after review; your contact stays private.",
  },
  camino: {
    metadataTitle: "Share your Camino story",
    metadataDescription:
      "Send a personal diary or short report from the Camino de Santiago. Emigro publishes after review next to the Porto route guide.",
    heading: "Tell us about your Camino",
    intro:
      "Day-by-day notes, packing, pace, costs: whatever helps the next pilgrim. \"What would you do differently\" is required. No relocation role or country fields here. We publish after review; your contact stays private.",
  },
};

export const CAMINO_ROUTE_OPTIONS_EN = [
  "Camino Portugués (from Porto)",
  "Camino Portugués da Costa",
  "Camino Francés / other route",
  "Other",
] as const;